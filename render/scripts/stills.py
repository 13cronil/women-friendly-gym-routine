"""Render four preview stills per clip and a contact sheet in render/out/.

    python scripts/stills.py goblet-squat db-rdl
"""
import base64
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright
from _serve import serve
from render import ORDER, GL_ARGS, launch_browser

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"


def main(names):
    OUT.mkdir(exist_ok=True)
    httpd, base = serve(ROOT)
    rows = []
    errors = []
    try:
        with sync_playwright() as p:
            browser = launch_browser(p, GL_ARGS)
            page = browser.new_page(viewport={"width": 1280, "height": 800})
            page.on("pageerror", lambda error: errors.append(str(error)))
            for name in names:
                page.goto(f"{base}/index.html?ex={name}")
                page.wait_for_function("window.READY===true", timeout=60000)
                total = page.evaluate("meta.total")
                images = []
                for k in range(4):
                    page.evaluate(f"renderAt({total * (k + 0.5) / 4})")
                    path = OUT / f"{name}_{k}.png"
                    data = page.evaluate('grab("image/png")').split(",", 1)[1]
                    path.write_bytes(base64.b64decode(data))
                    with Image.open(path) as image:
                        images.append(image.convert("RGB").resize((640, 400)))
                row = Image.new("RGB", (2560, 400))
                for i, image in enumerate(images):
                    row.paste(image, (640 * i, 0))
                rows.append(row)
                warning_list = page.evaluate("[...new Set(window.warnings)].slice(0,5)")
                if warning_list:
                    print(name, "IK warnings:", warning_list)
            browser.close()
    finally:
        httpd.shutdown()
    sheet = Image.new("RGB", (2560, 400 * len(rows)))
    for i, row in enumerate(rows):
        sheet.paste(row, (0, 400 * i))
    sheet.save(OUT / "sheet.png")
    print("wrote", OUT / "sheet.png")
    if errors:
        raise RuntimeError(f"Browser errors: {errors}")


if __name__ == "__main__":
    main(sys.argv[1:] or ORDER)
