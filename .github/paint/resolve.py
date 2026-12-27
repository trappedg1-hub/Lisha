#!/usr/bin/env python3
"""Resolve which paint request this run should render, and expose it as step outputs.

Order of preference:
  1. a paint/queue/*.json file added by the push that triggered this run
  2. the newest paint/queue/*.json present (manual re-run)
  3. the workflow_dispatch inputs, written to a temp json
"""
import json
import os
import pathlib
import subprocess
import tempfile


def added_request():
    try:
        out = subprocess.run(
            ["git", "diff", "--name-only", "--diff-filter=A", "HEAD~1", "HEAD", "--", "paint/queue"],
            capture_output=True,
            text=True,
            check=True,
        ).stdout
    except subprocess.CalledProcessError:
        return None
    files = [f.strip() for f in out.splitlines() if f.strip().endswith(".json")]
    return sorted(files)[-1] if files else None


def newest_request():
    files = sorted(pathlib.Path("paint/queue").glob("*.json"))
    return str(files[-1]) if files else None


def from_inputs():
    req = {
        key: os.environ.get(f"INPUT_{key.upper()}", "")
        for key in (
            "model",
            "lora",
            "prompt",
            "negative",
            "steps",
            "guidance",
            "width",
            "height",
            "seed",
            "count",
            "out",
        )
    }
    path = pathlib.Path(tempfile.gettempdir()) / "paint_request.json"
    path.write_text(json.dumps(req))
    return str(path)


def main():
    if os.environ.get("GITHUB_EVENT_NAME") == "workflow_dispatch":
        path = from_inputs()
    else:
        path = added_request() or newest_request() or from_inputs()

    data = json.loads(pathlib.Path(path).read_text())
    out = data.get("out") or pathlib.Path(path).stem
    outputs = {
        "request": path,
        "out": out,
        "model": str(data.get("model", "")).replace("/", "_"),
        "lora": str(data.get("lora", "")).replace("/", "_") or "none",
    }
    print(f"[resolve] {path} -> artifact {out}")
    with open(os.environ["GITHUB_OUTPUT"], "a") as fh:
        for k, v in outputs.items():
            fh.write(f"{k}={v}\n")


if __name__ == "__main__":
    main()
