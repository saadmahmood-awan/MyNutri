"""Builds the single-file prototype from src/.

Usage: python3 build.py      (no packages needed)
Writes index.html, which opens in any browser and needs no server.
"""
import base64
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
FOODS = ["wrap", "yogurt", "salmon", "granola", "eggs", "apple", "beef", "soup"]
USERS = ["new", "existing", "returning"]


def text(path):
    return (SRC / path).read_text(encoding="utf-8")


def image(path):
    return "data:image/webp;base64," + base64.b64encode((SRC / path).read_bytes()).decode()


parts = {
    "@@DAYS@@": ",".join(f"{u}{i}:'{image(f'images/day/{u}{i}.webp')}'" for u in USERS for i in range(4)),
    "@@ENGINE@@": text("engine.js"),
    "@@META@@": text("body/body.json"),
    "@@B64@@": text("body/body.b64"),
    "@@FOOD@@": ",".join(f"{f}:'{image(f'images/food/{f}.webp')}'" for f in FOODS),
}

page = text("app.html")
for key, value in parts.items():
    page = page.replace(key, value)
(ROOT / "index.html").write_text(page, encoding="utf-8")
print(f"index.html written, {len(page):,} characters")
