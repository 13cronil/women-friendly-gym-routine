"""Stamp the version from VERSION into docs/index.html and optionally tag it.

    python scripts/release.py          # update the footer badge and media cache-busters
    python scripts/release.py --tag    # also create annotated git tag vX.Y.Z (tree must be clean)
    python scripts/release.py --check  # exit non-zero if the page is not stamped with VERSION
"""
import datetime
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "docs" / "index.html"
REPO = "https://github.com/13cronil/women-friendly-gym-routine"
SEMVER = re.compile(r"^\d+\.\d+\.\d+$")
BADGE = re.compile(r'<a id="site-version"[^>]*>.*?</a>', re.S)
MEDIA = re.compile(r'(v/[\w-]+\.(?:jpg|mp4|webm))(?:\?v=[\w.]+)?"')


def version():
    value = (ROOT / "VERSION").read_text().strip()
    if not SEMVER.match(value):
        sys.exit(f"VERSION must be MAJOR.MINOR.PATCH, got {value!r}")
    return value


def git(*args, check=True):
    return subprocess.run(["git", *args], cwd=ROOT, check=check, capture_output=True, text=True).stdout.strip()


def badge(value, date):
    return (f'<a id="site-version" href="{REPO}/releases/tag/v{value}" '
            f'data-version="{value}">v{value} · {date}</a>')


def stamp(value):
    html = PAGE.read_text()
    if not BADGE.search(html):
        sys.exit("docs/index.html has no #site-version badge")
    html = BADGE.sub(badge(value, datetime.date.today().isoformat()), html, count=1)
    html = MEDIA.sub(lambda m: f'{m.group(1)}?v={value}"', html)
    PAGE.write_text(html)
    print(f"stamped docs/index.html with v{value}")


def check(value):
    html = PAGE.read_text()
    found = re.search(r'data-version="([^"]+)"', html)
    stale = [m.group(0) for m in MEDIA.finditer(html) if f"?v={value}" not in m.group(0)]
    if not found or found.group(1) != value or stale:
        sys.exit(f"page not stamped with {value}: badge={found and found.group(1)}, stale media={len(stale)}")
    print(f"page stamped with v{value}")


def tag(value):
    name = f"v{value}"
    if git("status", "--porcelain"):
        sys.exit("working tree is not clean; commit before tagging")
    if git("tag", "--list", name):
        sys.exit(f"tag {name} already exists; bump VERSION first")
    check(value)
    git("tag", "-a", name, "-m", f"Release {name}")
    print(f"created tag {name} — push with: git push origin main --follow-tags")


if __name__ == "__main__":
    v = version()
    if "--check" in sys.argv:
        check(v)
    elif "--tag" in sys.argv:
        tag(v)
    else:
        stamp(v)
