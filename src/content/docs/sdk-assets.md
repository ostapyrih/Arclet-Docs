---
title: "Assets and package resources"
description: "Configure the converter, explain indexing and load binary resources."
---

[Resources & memory](../sdk-ref-storage/) · [Symbol index](../sdk-symbols/)

## Convert the starter's assets

Store media and game data are different: `assets.json` is a list of files relative to the project folder. On build and simulation the converter turns that list into `assets.h`. Include it from source; never modify the generated file. This is the manifest from the unmodified starter:

```json
[
  {"type":"sprite","name":"hero","file":"hero.png","frame":[12,12],"bpp":4},
  {"type":"strings","name":"text","file":"strings.json"},
  {"type":"song","name":"jingle","file":"jingle.song"}
]
```

`arc::draw(arc::image(hero), 0, x, y)` registers the sprite and draws frame 0, `arc::tr(text, TEXT_TITLE)` reads a localized string, and `arc::music(jingle)` plays the song. Try replacing the English text in `strings.json` and [simulating the starter](../start/) again to check that the new text fits Mono.

| Type | Input and use |
|---|---|
| `palette` | An image supplies RGB565 entries in raster order. Put it before the sprites that use it, and install the generated palette with `gfx_palette`. With no custom palette, artwork uses the built-in one. |
| `sprite` | PNG sheet. `frame: [width,height]` cuts it left to right, then top to bottom. `bpp: 4` addresses up to 16 palette indices; `8` up to 256. By default, alpha below 128 maps to transparent index 0. Check converter warnings if visible colors collapse onto transparency. |
| `tilemap` | CSV of tile numbers, −1 means empty. Declare the sprite sheet earlier and refer to it in `tiles`. Use the same tile numbers for drawing and the game’s collision rules. |
| `font` | BDF or Arclet text font. Load the generated name via `arc::font(name)`. Include the glyphs your game uses. |
| `sample` | 8- or 16-bit PCM WAV. Only the first channel is encoded; the default rate cap is 11,025 Hz. |
| `song` | Text tracker with tempo in ms per row, number of channels and note rows separated by `\|`. Change the starter’s `jingle.song` to audition edits. |
| `strings` | Language objects keyed by stable text IDs. Supply English as fallback; Ukrainian is optional. `start` becomes `TEXT_START` when the asset is named `text`. |
| `image` | UI PNG with build-time Color and Mono variants. See [Game UI](../ui/) for sizing, palettes and optional authored Mono art. |

## Read large data in blocks

For a project-owned binary such as `maps.bin`, add `"resources": "maps.bin"` and optionally `"flash_xip": false` to `game.json`. The signed `.arc` stores a read-only byte range. You design its format. When omitted, XIP defaults to enabled with a resource file. Requesting XIP is not a guarantee of flash mapping. Check the capability, inspect `resource_size()` and handle partial `resource_read` calls; use `resource_map` only if it returns a pointer. Do not retain a mapping beyond game exit.

Keep mutable state in [named saves](../sdk-ref-storage/), not resources. Use [Studio](../studio/) to test the package, not just the host rendering.
