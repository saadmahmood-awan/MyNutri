"""Clicks through every guided story, feature link and time of day.

Setup: pip install playwright && playwright install chromium
Run:   python3 build.py && python3 tests/test_stories.py
Set CHROME_PATH to use a browser that is already installed.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

PAGE = (Path(__file__).parent.parent / "index.html").resolve().as_uri()
ARGS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
if os.environ.get("NO_SANDBOX"):
    ARGS.append("--no-sandbox")

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME_PATH"), args=ARGS)
    page = browser.new_page(viewport={"width": 1440, "height": 1024})
    problems = []
    page.on("pageerror", lambda e: problems.append(f"script error: {e}"))
    page.goto(PAGE, wait_until="domcontentloaded")
    page.wait_for_function("window.go", timeout=60000)
    page.evaluate("Fig.anim.res = .25")

    stories = page.evaluate("__t.ST.length")
    for i in range(stories):
        page.evaluate(f"__t.rv = 'steps'; __t.start({i}); __t.render()")
        for step in range(page.evaluate(f"__t.ST[{i}].k.length")):
            page.wait_for_function("!['read','making'].includes(__t.S.scr)")
            if not page.evaluate("!!__t.tgt()"):
                problems.append(f"story {i}, step {step}: nothing to tap")
            page.click("#right [data-a=next]")
            if page.evaluate("__t.step") != step + 1:
                problems.append(f"story {i}, step {step}: did not move on")

    links = 0
    for group in "abd":
        for i in range(page.evaluate(f"__t.FE.{group}.length")):
            page.click("#t-feat")
            page.click(f'[data-a="feat:{group},{i}"]')
            links += 1
            if page.evaluate("__t.phase()") != group:
                problems.append(f"feature {group}{i}: opens a screen from another phase")

    page.evaluate("__t.A.rv('day'); __t.render()")
    for user in ["new", "existing", "returning"]:
        page.click(f'[data-a="who:{user}"]')
        for i in range(4):
            page.click(f'[data-a="day:{i}"]')
            if page.evaluate("[__t.S.w, __t.S.day].join()") != f"{user},{i}":
                problems.append(f"{user}, time of day {i}: did not open")
    browser.close()

print(f"{stories} stories, {links} feature links, 12 times of day")
print("\n".join(problems) or "No problems found")
raise SystemExit(bool(problems))
