#!/usr/bin/env python3
"""Nyxie paint farm — CPU text-to-image on a GitHub runner.

No safety checker is instantiated: this job renders our own fictional adult character
(Nyxie / Yumi Kalen, 23, consensual, in-game). Every setting comes from workflow inputs
so a run is reproducible from `gh run view` alone.
"""
import json
import os
import pathlib
import random
import time

import torch
from diffusers import AutoPipelineForText2Image

MODEL = os.environ["MODEL"]
LORA = os.environ.get("LORA", "").strip()
PROMPT = os.environ["PROMPT"]
NEGATIVE = os.environ.get("NEGATIVE", "")
STEPS = int(os.environ.get("STEPS", "24"))
GUIDANCE = float(os.environ.get("GUIDANCE", "6.5"))
WIDTH = int(os.environ.get("WIDTH", "640"))
HEIGHT = int(os.environ.get("HEIGHT", "960"))
SEED = int(os.environ.get("SEED", "0"))
COUNT = int(os.environ.get("COUNT", "1"))
OUTDIR = pathlib.Path(os.environ.get("OUTDIR", "out"))


def load_pipe():
    kwargs = dict(torch_dtype=torch.float32, use_safetensors=True)
    try:
        pipe = AutoPipelineForText2Image.from_pretrained(
            MODEL, safety_checker=None, requires_safety_checker=False, **kwargs
        )
    except (TypeError, ValueError) as exc:  # SDXL has no safety_checker argument
        print(f"[paint] no-safety-checker path unavailable ({exc}); plain load")
        pipe = AutoPipelineForText2Image.from_pretrained(MODEL, **kwargs)
    pipe.set_progress_bar_config(disable=False)
    pipe.enable_attention_slicing()
    if hasattr(pipe, "enable_vae_slicing"):
        pipe.enable_vae_slicing()
    if hasattr(pipe, "enable_vae_tiling"):
        pipe.enable_vae_tiling()
    if LORA:
        pipe.load_lora_weights(LORA)
        pipe.fuse_lora()
        print(f"[paint] fused LoRA {LORA}")
    return pipe


def main():
    OUTDIR.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    print(f"[paint] {MODEL} {WIDTH}x{HEIGHT} steps={STEPS} cfg={GUIDANCE} count={COUNT}")
    pipe = load_pipe()
    print(f"[paint] loaded in {time.time() - t0:.1f}s")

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
        "base_seed": base,
        "frames": [],
    }

    for i in range(COUNT):
        seed = base + i
        gen = torch.Generator(device="cpu").manual_seed(seed)
        t1 = time.time()
        image = pipe(
            prompt=PROMPT,
            negative_prompt=NEGATIVE or None,
            num_inference_steps=STEPS,
            guidance_scale=GUIDANCE,
            width=WIDTH,
            height=HEIGHT,
            generator=gen,
        ).images[0]
        name = f"frame_{i:02d}_seed{seed}.png"
        image.save(OUTDIR / name)
        took = time.time() - t1
        manifest["frames"].append({"file": name, "seed": seed, "seconds": round(took, 1)})
        print(f"[paint] {name} in {took:.1f}s")

    (OUTDIR / "paint.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(f"[paint] done in {time.time() - t0:.1f}s")


if __name__ == "__main__":
    main()
