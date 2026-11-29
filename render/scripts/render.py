"""Render exercise clips to docs/v/<name>.mp4, .webm and .jpg.

Usage from render/:
    python scripts/render.py                 # every clip
    python scripts/render.py goblet-squat    # selected clips

Set FFMPEG to override the encoder. Otherwise this uses ffmpeg on PATH, then
imageio-ffmpeg's bundled binary from the repo-local Python environment.
"""
import base64
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

from playwright.sync_api import sync_playwright
from _serve import serve

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / "docs" / "v"
ORDER = [
    "bodyweight-squat", "glute-bridge",
    "goblet-squat", "db-bench-press", "single-arm-row", "db-rdl",
    "lateral-raise", "dead-bug",
    "hip-thrust", "seated-overhead-press", "reverse-lunge",
    "chest-supported-row", "bicep-curl", "overhead-tricep-extension", "side-plank",
]
GL_ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]


def find_ffmpeg():
    configured = os.environ.get("FFMPEG")
    if configured:
        return configured
    executable = shutil.which("ffmpeg")
    if executable:
        return executable
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except (ImportError, RuntimeError) as exc:
        raise RuntimeError("ffmpeg not found; install requirements.txt or set FFMPEG") from exc


def run(command, **kwargs):
    result = subprocess.run(command, **kwargs)
    if result.returncode:
        raise RuntimeError(f"Command failed ({result.returncode}): {' '.join(map(str, command))}")


def launch_browser(playwright, args):
    # The full Chromium build is reliable with SwiftShader on this machine;
    # Playwright's separate headless-shell build may not be.
    return playwright.chromium.launch(executable_path=playwright.chromium.executable_path, args=args)


def main(names):
    ffmpeg = find_ffmpeg()
    OUT.mkdir(parents=True, exist_ok=True)
    httpd, base = serve(ROOT)
    errors = []
    try:
        with sync_playwright() as p:
            browser = launch_browser(p, GL_ARGS)
            page = browser.new_page(viewport={"width": 1280, "height": 800})
            page.on("pageerror", lambda error: errors.append(str(error)))
            for name in names:
                started = time.time()
                page.goto(f"{base}/index.html?ex={name}")
                page.wait_for_function("window.READY===true", timeout=60000)
                meta = page.evaluate("meta")
                frames, fps = meta["frames"], meta["fps"]
                mp4 = OUT / f"{name}.mp4"
                process = subprocess.Popen([
                    ffmpeg, "-y", "-loglevel", "error", "-f", "image2pipe",
                    "-framerate", str(fps), "-c:v", "mjpeg", "-i", "-",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "21",
                    "-tune", "animation", "-pix_fmt", "yuv420p", "-g", str(fps * 2),
                    "-movflags", "+faststart", str(mp4),
                ], stdin=subprocess.PIPE)
                try:
                    for i in range(frames):
                        page.evaluate(f"renderAt({i / fps})")
                        data = page.evaluate('grab("image/jpeg",0.96)').split(",", 1)[1]
                        process.stdin.write(base64.b64decode(data))
                finally:
                    process.stdin.close()
                if process.wait():
                    raise RuntimeError(f"H.264 encoding failed for {name}")

                page.evaluate(f'renderAt({meta["total"] * 0.3})')
                poster = page.evaluate('grab("image/jpeg",0.9)').split(",", 1)[1]
                (OUT / f"{name}.jpg").write_bytes(base64.b64decode(poster))
                run([
                    ffmpeg, "-y", "-loglevel", "error", "-i", str(mp4),
                    "-c:v", "libvpx-vp9", "-crf", "35", "-b:v", "0",
                    "-row-mt", "1", "-cpu-used", "4", "-deadline", "good", "-an",
                    str(OUT / f"{name}.webm"),
                ])
                warning_list = page.evaluate("[...new Set(window.warnings)].slice(0,5)")
                suffix = f"  IK warnings: {warning_list}" if warning_list else ""
                print(f"{name}: {frames} frames, {time.time() - started:.0f}s{suffix}", flush=True)
            browser.close()
    finally:
        httpd.shutdown()
    if errors:
        raise RuntimeError(f"Browser errors: {errors}")


if __name__ == "__main__":
    main(sys.argv[1:] or ORDER)
