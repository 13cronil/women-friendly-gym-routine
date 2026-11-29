"""Smoke-test every clip at phone width in light and dark themes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from _serve import serve
from render import ORDER, launch_browser

DOCS = Path(__file__).resolve().parents[2] / "docs"
VERSION = (DOCS.parent / "VERSION").read_text().strip()
OUT = Path(__file__).resolve().parents[1] / "out"


def main():
    OUT.mkdir(exist_ok=True)
    httpd, base = serve(DOCS)
    failures = []
    try:
        with sync_playwright() as p:
            browser = launch_browser(p, ["--autoplay-policy=no-user-gesture-required"])
            for theme in ("light", "dark"):
                page = browser.new_page(viewport={"width": 390, "height": 900}, device_scale_factor=2, color_scheme=theme)
                errors = []
                missing = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("response", lambda response: missing.append(f"{response.status} {response.url}") if response.status >= 400 else None)
                page.goto(f"{base}/index.html")
                page.wait_for_timeout(500)
                assert page.evaluate("document.querySelectorAll('.open').length") == 0, "A panel starts expanded"
                slugs = page.eval_on_selector_all("video.clip", "videos => videos.map(v => v.dataset.clip)")
                assert slugs == ORDER, f"Page clips differ from renderer: {slugs}"
                badge = page.evaluate("(() => { const a = document.getElementById('site-version'); return a && [a.dataset.version, a.textContent, a.getBoundingClientRect().height > 0]; })()")
                assert badge and badge[0] == VERSION and badge[1].startswith(f"v{VERSION}") and badge[2], f"Footer version badge wrong: {badge}"
                overflow = page.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth")
                assert overflow == 0, f"Horizontal overflow: {overflow}px"
                for slug in slugs:
                    video = page.locator(f"video[data-clip='{slug}']")
                    video.evaluate("v => v.closest('.ex').querySelector(':scope > .ex-head').click()")
                    video.scroll_into_view_if_needed()
                    page.wait_for_timeout(600)
                    state = video.evaluate("v => ({paused:v.paused, ready:v.readyState, error:v.error && v.error.message})")
                    if state["paused"] or state["ready"] < 2 or state["error"]:
                        failures.append(f"{theme}/{slug}: {state}")
                    video.evaluate("v => v.closest('.ex').querySelector(':scope > .ex-head').click()")
                page.screenshot(path=str(OUT / f"page_{theme}.png"), full_page=True)
                print(theme, f"version={badge[1]}", f"clips={len(slugs)}", f"overflow={overflow}px", f"errors={errors}", f"missing={missing}")
                failures.extend(f"{theme}: {item}" for item in errors + missing)
                page.close()
            reduced = browser.new_page(viewport={"width": 390, "height": 900}, reduced_motion="reduce")
            reduced.goto(f"{base}/index.html")
            controls = reduced.eval_on_selector_all("video.clip", "videos => videos.every(v => v.controls && v.paused)")
            assert controls, "Reduced motion must show controls and disable autoplay"
            reduced.close()
            browser.close()
    finally:
        httpd.shutdown()
    if failures:
        raise RuntimeError("Page smoke test failures:\n" + "\n".join(failures))


if __name__ == "__main__":
    main()
