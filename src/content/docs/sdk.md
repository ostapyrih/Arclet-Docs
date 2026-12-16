---
title: "Game API & assets"
description: "Edit the manifest, frame loop, inputs and assets."
---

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

[SystemApi](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/engine/include/arclet/system_api.h) · [API](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/en/api.md) · [Assets](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/en/assets.md)
