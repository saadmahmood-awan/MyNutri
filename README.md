# MyNutri prototype

Guided, clickable prototype of the MyNutri iPhone app (iPhone 16 Pro Max). Current version: **v6**.

## Open it

Download `index.html` and open it in a browser. It is one file and needs no server. Only the font loads from the internet.

## What is inside

- **Prototype tab:** 18 guided stories for three sample users: Maya (new), Omar (existing) and Samir (returning).
- **Day timeline:** what the app shows in the early morning, afternoon, evening and at night.
- **Features tab:** every feature by phase, with its user story and complexity. Feature names open the matching screen.
- **Page color:** grey for a Phase 1 screen, light blue for a Phase 2 screen.

People, foods, readings, brands and codes are samples. The camera view, AI plan and purchases are simulated.

## Folders

| Path | What it holds |
|---|---|
| `index.html` | The current version, built from `src/` |
| `src/app.html` | Screens, stories, features and styles |
| `src/engine.js` | The 3D figure (WebGL, no libraries) |
| `src/body/` | Body shape data for the 3D figure |
| `src/images/` | Food pictures and day timeline figures |
| `versions/` | Earlier versions and the current one, v2 to v6 |
| `tests/` | Clicks through every story, feature link and time of day |

## Change it

1. Edit `src/app.html`. Do not edit `index.html`, because the build replaces it.
2. Run `python3 build.py`.
3. Run the test (setup is at the top of `tests/test_stories.py`).
4. For a new version, change the version number in `src/app.html` and copy `index.html` to `versions/`.

## Versions

| Version | Main change |
|---|---|
| v1 | First guided prototype (not in this repository) |
| v2 | 3D figure on the home screen, new look, three user types |
| v3 | More detailed and accurate 3D body |
| v4 | Points and levels, activity log, food breakdown, daily plan, camera coach, shop |
| v5 | Phase colors, Prototype and Features tabs |
| v6 | Day timeline |

## Credits

3D body based on the MakeHuman base mesh and shapes (CC0). Font: Host Grotesk, from Google Fonts.
