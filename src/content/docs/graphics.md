---
title: "2D & Jet"
description: "Draw sprites and try the optional Jet rasterizer."
---

## 2D on both screens

Use `<arclet/arclet_2d.h>` for `arc::d2` motion, animation and camera helpers. Keep collision decisions and layer order in the game. Size the layout with `arc::width()` and `arc::height()`. Color16 and Color256 use a 160×120 logical canvas. On 128×64 Mono, use 0 and 7 for contrasting text instead of dithered midtones.

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
arclet sim "$SDK/examples/firefly-hollow" --display mono --buttons core --frames 90
```

For interactive play use `--window` instead of `--frames 90` with SDL2. Hold B to dash. See the [2D guide](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/en/2d.md).

## Opt into Jet

Add `"jet": true` to a native game, include `<arclet/jet.h>` and declare `"display": ["color"]` unless you implement a separate Mono renderer. Keep one local `arc::jet::View` in `game_main`. Call `begin()` once and check for failure. Inside the frame, draw to the view, call `blit()`, draw the HUD and present once with `arc::endFrame()`.

```sh
arclet sim "$SDK/examples/jet-lab" --display color --frames 120 --snap 28
```

In the interactive Crystal Lab demo, A changes filtering and B toggles shadows. Compare the same camera pose on a real device before choosing a quality setting. [Jet integration](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/jet/README.md).

Jet remains opt-in game code, not a new firmware ABI. SDK 0.1.2 also includes [Game UI](../ui/); neither feature requires adding a new OS interface.
