# Strait Watch: flat map, 3D Vessels (design directions)

On 2026-11-28 Marcin asked to redesign Strait Watch "the old way, but with a bit of 3D for the ships only". As of `marcin-sieradzki/strait-watch@d5b5be5` the app draws a baked point-cloud terrain (ADR 0004) with Vessels on it. "The old way" was read as the flat, dark live-map look of the vessel tracker's proposal A ("Farvand", 2026-11-26), which he had picked before the point-cloud prototypes. That reading is a guess, not confirmed.

The proposals are a Design canvas artifact: https://claude.ai/artifact/NLhir4Y5NeQyE6JDbzHB52 (private to Marcin). Screenshots and the generator scripts are in the project's `strait-watch-flat-map/` folder.

## The three directions

| Direction | Map | Where the 3D is |
| --- | --- | --- |
| A · Top-down chart (recommended 2026-11-28) | Flat, dark, straight down, like proposal A of 2026-11-26 | Every Vessel is a small 3D model per Vessel Class, lit from the north-west, with a shadow and a wake |
| B · Tilted chart | The same flat map, camera pitched about 55° like today's Overview and Close-ups | Vessels stand up as 3D models seen from the side |
| C · 2D map, 3D on pick | The old 2D hull-glyph map, unchanged | Only the picked Vessel: it rises as a model and turns in the Vessel Card |

All three keep the domain words from the glossary (Overview, Strait, Close-up, Vessel Card, Stale, Vessel Class) and put the four Straits in the top bar instead of the "Fly into a Strait" select.

## What a build would change

Not decided; recorded so a later spec can start from it.

- A or B drops the point-cloud terrain (ADRs 0004 and 0010) for a flat land layer. The bake already reads the OSM land polygons, so it could write flat land shapes instead of points.
- The Vessels stay in React Three Fiber; only their glyphs become low-poly models per Vessel Class.
- C keeps a 2D map and needs a 3D canvas only for the picked Vessel.

## Prototype notes

- The Overview coast is Natural Earth 10 m land projected to UTM 32N (ADR 0011), 300 m per pixel. The Øresund coast is a mask rasterised from the land points in `web/public/terrain/closeup-oresund.bin`.
- Vessels are CSS 3D prisms drawn on a tilted plane; each artboard has a tilt tweak. They are drawn about 3× larger than life.
- All Vessel names, MMSIs and voyages on the canvas are made up.
