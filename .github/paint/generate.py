#!/usr/bin/env python3
"""Nyxie paint farm — CPU text-to-image on a GitHub runner.

Reads a request json (see paint/queue/*.json) or workflow_dispatch env, renders with an open
checkpoint, and writes PNGs + a manifest for the artifact upload.

No safety checker is instantiated. This job renders our own fictional adult character
(Nyxie / Yumi Kalen, 23, consenting, in-game) — there is no third-party content policy in the
model path; whatever the checkpoint can draw, it draws.
"""
import json
import os
import pathlib
import random
import time

import torch
from diffusers import AutoPipelineForImage2Image, AutoPipelineForText2Image

REQUEST = os.environ.get("REQUEST", "")
CFG = json.loads(pathlib.Path(REQUEST).read_text()) if REQUEST and pathlib.Path(REQUEST).exists() else {}


def cfg(key, fallback=""):
    value = CFG.get(key)
    if value in (None, ""):
        value = os.environ.get(key.upper(), fallback)
    return value


MODEL = str(cfg("model", "stablediffusionapi/anything-v5"))
LORA = str(cfg("lora", "")).strip()
PROMPT = str(cfg("prompt"))
NEGATIVE = str(cfg("negative", ""))
STEPS = int(cfg("steps", 24))
GUIDANCE = float(cfg("guidance", 6.5))
WIDTH = int(cfg("width", 640))
HEIGHT = int(cfg("height", 960))
SEED = int(cfg("seed", 0))
COUNT = int(cfg("count", 1))
INIT = str(cfg("init", "")).strip()
STRENGTH = float(cfg("strength", 0.55))
MASK_BOX = str(cfg("mask_box", "")).strip()  # "x0,y0,x1,y1" as fractions of the frame
FEATHER = int(cfg("feather", 26))  # blur radius of the patch edge, in pixels
PROTECT = str(cfg("protect", "")).strip()  # "x0,y0,x1,y1;x0,y0,x1,y1" — boxes forced back to the plate
OUTDIR = pathlib.Path(os.environ.get("OUTDIR", "out"))


def load_pipe():
    factory = AutoPipelineForImage2Image if INIT else AutoPipelineForText2Image
    kwargs = dict(torch_dtype=torch.float32)
    try:
        pipe = factory.from_pretrained(
            MODEL, safety_checker=None, requires_safety_checker=False, **kwargs
        )
    except (TypeError, ValueError) as exc:  # SDXL and friends take no safety_checker argument
        print(f"[paint] plain load ({exc})")
        pipe = factory.from_pretrained(MODEL, **kwargs)
    pipe.set_progress_bar_config(disable=False)
    pipe.enable_attention_slicing()
    for method in ("enable_vae_slicing", "enable_vae_tiling"):
        if hasattr(pipe, method):
            getattr(pipe, method)()
    target = getattr(pipe, "unet", None) or getattr(pipe, "transformer", None)
    if target is not None:
        target.eval()
    if LORA:
        pipe.load_lora_weights(LORA)
        pipe.fuse_lora()
        print(f"[paint] fused LoRA {LORA}")
    return pipe


def main():
    OUTDIR.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    print(f"[paint] {MODEL} {WIDTH}x{HEIGHT} steps={STEPS} cfg={GUIDANCE} count={COUNT}")
    print(f"[paint] prompt: {PROMPT}")
    pipe = load_pipe()
    print(f"[paint] loaded in {time.time() - t0:.1f}s")

    from PIL import Image

    init_image = None
    orig_image = None
    if INIT:
        init_path = pathlib.Path(INIT)
        if not init_path.exists():
            raise SystemExit(f"[paint] init image not found: {init_path}")
        orig_image = Image.open(init_path).convert("RGB").resize((WIDTH, HEIGHT))
        init_image = orig_image
        print(f"[paint] img2img from {init_path} @ strength {STRENGTH}")
        patch_box = None
        if MASK_BOX:
            from PIL import ImageDraw, ImageFilter

            x0, y0, x1, y1 = [float(v) for v in MASK_BOX.split(",")]
            patch_box = (
                max(0, int(x0 * WIDTH)),
                max(0, int(y0 * HEIGHT)),
                min(WIDTH, int(x1 * WIDTH)),
                min(HEIGHT, int(y1 * HEIGHT)),
            )
            mask_image = Image.new("L", (WIDTH, HEIGHT), 0)
            ImageDraw.Draw(mask_image).rounded_rectangle(
                [patch_box[0], patch_box[1], patch_box[2], patch_box[3]],
                radius=int(0.01 * WIDTH),
                fill=255,
            )
            mask_soft = mask_image.filter(ImageFilter.GaussianBlur(FEATHER))
            print(f"[paint] edit box {MASK_BOX} -> {patch_box} feather={FEATHER}: crop-and-patch, the plate is pasted back verbatim")

    base = SEED if SEED else random.randint(1, 2**31 - 1)
    manifest = {
        "model": MODEL,
        "lora": LORA or None,
        "prompt": PROMPT,
        "negative": NEGATIVE or None,
        "steps": STEPS,
        "guidance": GUIDANCE,
        "width": WIDTH,
        "height": HEIGHT,
        "init": INIT or None,
        "mask_box": MASK_BOX or None,
        "strength": STRENGTH if INIT else None,
        "base_seed": base,
        "frames": [],
    }

    for i in range(COUNT):
        seed = base + i
        gen = torch.Generator(device="cpu").manual_seed(seed)
        t1 = time.time()
        call = dict(
            prompt=PROMPT,
            negative_prompt=NEGATIVE or None,
            num_inference_steps=STEPS,
            guidance_scale=GUIDANCE,
            generator=gen,
        )
        if init_image is not None and MASK_BOX:
            # render only the crop, then paste it back: the room, chair, desk and camera cannot drift
            cw = patch_box[2] - patch_box[0]
            ch = patch_box[3] - patch_box[1]
            call.update(
                image=orig_image.crop(patch_box).resize((cw - cw % 8, ch - ch % 8), Image.LANCZOS),
                strength=STRENGTH,
                width=cw - cw % 8,
                height=ch - ch % 8,
            )
            piece = pipe(**call).images[0].resize((cw, ch), Image.LANCZOS)
            image = orig_image.copy()
            image.paste(piece, patch_box[:2], mask_soft.crop(patch_box))
        elif init_image is not None:
            call.update(image=init_image, strength=STRENGTH)
            image = pipe(**call).images[0]
        else:
            call.update(width=WIDTH, height=HEIGHT)
            image = pipe(**call).images[0]
        if PROTECT and orig_image is not None:
            for box in [b for b in PROTECT.split(";") if b.strip()]:
                px0, py0, px1, py1 = [float(v) for v in box.split(",")]
                rect = (
                    max(0, int(px0 * WIDTH)),
                    max(0, int(py0 * HEIGHT)),
                    min(WIDTH, int(px1 * WIDTH)),
                    min(HEIGHT, int(py1 * HEIGHT)),
                )
                image.paste(orig_image.crop(rect), rect)
            print(f"[paint] protected {PROTECT} — those regions are the plate verbatim")
        name = f"frame_{i:02d}_seed{seed}.png"
        image.save(OUTDIR / name)
        took = time.time() - t1
        manifest["frames"].append({"file": name, "seed": seed, "seconds": round(took, 1)})
        print(f"[paint] {name} in {took:.1f}s")

    (OUTDIR / "paint.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"[paint] done in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
