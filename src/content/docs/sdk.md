---
title: "SDK overview and manifest"
description: "Edit the manifest, frame loop, inputs and assets."
---

[SDK API reference](../sdk-reference/) · [Symbol index](../sdk-symbols/)

## Read game.json

Keep the generated fields from [Jumper](../start/). This excerpt shows what to adapt for your own project. Use a unique `id` matching Developer Console. Keep it stable across updates.

```json
{
  "sdk": "0.1.2",
  "id": "jumper",
  "type": "native",
  "version": "0.1.0",
  "display": ["color", "mono"],
  "name": { "en": "Jumper", "uk": "Стрибунець" }
}
```

## Own the frame loop

To isolate a rendering issue, replace `main.cpp` in a **copy** of the starter with this test. Hold Right to move the square. HOME ends the loop.

```cpp
#include <arclet/arclet.h>
extern "C" int game_main(const SystemApi *sys) {
  bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16)) return -1;
  arc::frameRate(30);
  int x = 0;
  while (arc::running()) {
    arc::nextFrame();
    if (arc::held(ARC_BTN_RIGHT)) x = (x + 1) % (arc::width() - 7);
    arc::clear(0);
    arc::fillRect(x, 12, 8, 8, 7);
    arc::endFrame();
  }
  return 0;
}
```

Use `pressed` for a single action and `held` for continuous movement. Read `caps()` before relying on optional controls. Save important changes as they happen, not only on exit. The starter shows `saveRead`, `saveWrite`, `note`, `music` and `tr`.

## Convert and sign

The starter’s `assets.json` describes a PNG sprite sheet, localized strings and a song. Build and simulation convert these to `assets.h`. Edit the sources, not the generated header. One entry looks like this:

```json
{"type":"sprite","name":"hero","file":"hero.png","frame":[12,12],"bpp":4}
```

The first build creates a developer key in `$ARCLET_HOME/keys` (default `~/.arclet/keys`). Keep a private backup. Set `ARCLET_SIGN_KEY` to a trusted existing key if needed. Never commit keys or build output. A developer signature does not authorize public distribution.

## Manifest and compatibility

| Field | What to set |
|---|---|
| `id`, `version`, `name` | Keep the ID unchanged across releases; increment version when uploading a new build. Give the name in English and optionally Ukrainian. |
| `type`, `sdk`, `display` | Use `native` for this tutorial, pin SDK `0.1.2` explicitly and declare only the displays you test. |
| `requires`, `uses` | Both take `buttons`, `features`, and a count of analog `axes`. Put necessities in `requires` and offer fallbacks for `uses`. |
| `ram`, `ram_wanted` | Minimum and preferred game heap in bytes. Preferred must not be smaller. Task stack, code/data and system overhead are separate. |
| `min_system` | Optional higher OS requirement. The builder derives a conservative floor of 0.1.36 for the current SDK. This field cannot lower it or change the ABI. |
| `jet` | Set to `true` to link the [3D renderer](../3d/) into a native game, not into the OS. |

For a game that needs D-pad/A/B but can run silently, add these fields to the starter manifest:

```json
"requires": {"buttons": ["dpad", "a", "b"]},
"uses": {"features": ["audio"]}
```

`dpad` expands to four directions. The starter already uses these controls. Read actual hardware via `caps()` at runtime and keep the game playable with optional features absent. Do not copy Store media or descriptions into compatibility fields. [Build metadata and Store review](../publish/).

**Next:** [Native lifecycle and API](../sdk-api/) · [Asset pipeline](../sdk-assets/) · [2D](../2d/) · [3D](../3d/) · [Game UI](../ui/)
