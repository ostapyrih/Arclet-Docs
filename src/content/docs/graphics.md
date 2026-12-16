---
title: "Draw in 2D and Jet"
description: "Draw sprites and try the optional Jet rasterizer."
---

[2D API](../sdk-ref-2d/) · [Jet API](../sdk-ref-jet/) · [Symbol index](../sdk-symbols/)

## 2D on both screens

Use `<arclet/arclet_2d.h>` for `arc::d2` motion, animation and camera helpers. Keep collision decisions and layer order in the game. Size the layout with `arc::width()` and `arc::height()`. Color16 and Color256 use a 160×120 logical canvas. On 128×64 Mono, use 0 and 7 for contrasting text instead of dithered midtones.

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
arclet sim "$SDK/examples/firefly-hollow" --display mono --buttons core --frames 90
```

For interactive play use `--window` instead of `--frames 90` with SDL2. Hold B to dash.

## Opt into Jet

Add `"jet": true` to a native game, include `<arclet/jet.h>` and declare `"display": ["color"]` unless you implement a separate Mono renderer. Keep one local `arc::jet::View` in `game_main`. Call `begin()` once and check for failure. Inside the frame, draw to the view, call `blit()`, draw the HUD and present once with `arc::endFrame()`.

```sh
arclet sim "$SDK/examples/jet-lab" --display color --frames 120 --snap 28
```

In the interactive Crystal Lab demo, A changes filtering and B toggles shadows. Compare the same camera pose on a real device before choosing a quality setting.

Jet remains opt-in game code, not a new firmware ABI. SDK 0.1.2 also includes [Game UI](../ui/); neither feature requires adding a new OS interface.

## A 2D frame, in order

1. Read input once and update world positions. `arc::d2::Motion::step` takes speed in pixels/second and elapsed milliseconds. Keep one motion state per moving body; reset it after teleporting. Its solid-tile predicate is your own rule. It sweeps X and then Y, not a simultaneous diagonal ray.
2. Advance `arc::d2::Animation` only if you want its frames to change. Restore an idle frame on stop. Actor collisions and pickups remain game logic.
3. Clear, apply the camera, draw tilemap and actors in world coordinates, then reset camera with `arc::camera(0, 0)` before HUD sprites. `drawActors` orders entries by foot Y; an actor's top and foot are not the same coordinate.
4. Present once. Color16 and Mono require less canvas memory than Color256. The build's static allocation report is not a measurement of runtime memory.

## A minimal Jet scene

Copy the [starter](../start/) to `triangle`. Add `"jet": true` to its `game.json` and set `"display": ["color"]`. Replace `main.cpp` with the code below. Build with `arclet build triangle` or simulate with `arclet sim triangle --display color --frames 60 --snap 60`.

```cpp
#include <arclet/arclet.h>
#include <arclet/jet.h>

extern "C" int game_main(const SystemApi *) {
  arc::jet::View view;
  if (!view.begin()) return 2;
  while (arc::running()) {
    arc::nextFrame();
    view.clear(0x0000);
    view.triangle({-24,-16,96}, {24,-16,96}, {0,20,96}, 0xf800);
    view.blit();
    arc::text("Jet", 4, 4, 7);
    arc::endFrame();
  }
  return 0;
}
```

Jet uses a camera-space +X right, +Y up, +Z forward convention. Immediate triangles draw in camera coordinates; `View::render` draws indexed world scenes. Draw the HUD after `blit()`, which resets camera/clip; `view.begin()` configures the Color256 canvas and palette. Keep a single View on the game task. Color and depth buffers cost memory; profile on the real device and handle allocation failure. Jet has no Mono renderer; games that advertise Mono need a separate fallback. For shipped usage patterns, run the installed demos `jet-lab` and `jet-track`.
