---
title: "2D: maps, collisions and camera"
description: "Scroll a tilemap, stop at a wall and keep your HUD in place."
sidebar:
  label: "Maps and collisions"
---

Start a second project with `arclet new wall "Wall" --sdk %SDK%`. Use the same [button requirements and starter assets](../2d/) as before. This time the world is **256 × 64** pixels. The camera follows the character until it reaches a wall. The label stays still.

<img class="arclet-shot" src="/Arclet-Docs/graphics-wall.png" alt="Mono simulator, frame 90: the character stands beside the wall and the HUD reads WALL." />

## Make the map

Each map byte selects a frame in the tileset. Here tile 0 is solid and `ARC_NO_COLOR` is empty. Each 8 × 8 tile uses four bytes per row at 4 bpp. Only the first two rows have visible marks; collision still covers the whole tile. Replace `wall/main.cpp`:

```cpp
#include <arclet/arclet_2d.h>
#include "assets.h"

using namespace arc::d2;

extern "C" int game_main(const SystemApi *sys) {
  const bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16)) return 1;
  static constexpr uint8_t pixels[32] = {0x77, 0x77, 0x77, 0x77, 0x70, 0, 0, 7};
  const ArcSprite tiles{8, 8, 4, ARC_NO_COLOR, 1, pixels};
  uint8_t cells[32 * 8];
  for (auto &id : cells) id = ARC_NO_COLOR;
  for (int col = 0; col < 32; ++col) cells[7 * 32 + col] = 0;
  cells[6 * 32 + 22] = cells[5 * 32 + 22] = 0;
  const ArcTilemap world{32, 8, 8, 8, cells};  // 32 x 8 tiles of 8 x 8 pixels
  const int32_t tile_image = arc::image(tiles), hero_image = arc::image(hero);
  auto solid = [](uint8_t id) { return id == 0; };
  Rect body{8, 56 - hero.h, hero.w, hero.h};
  Motion motion;
  Animation walk{hero.frames, 120};
  arc::frameRate(30);
  while (arc::running()) {
    const auto dt = arc::nextFrame();
    const int dir = int(arc::held(ARC_BTN_RIGHT)) - int(arc::held(ARC_BTN_LEFT));
    const auto step = motion.stepContacts(world, body, dir * 90, 0, dt, solid);
    if (motion.active()) walk.advance(dt);
    else walk.reset();

    arc::clear(mono ? 0 : 1);
    follow(world, body, arc::width(), arc::height()).apply();
    arc::tilemap(tile_image, world, 0, 0);
    arc::draw(hero_image, walk.frame, body.x, body.y);
    arc::camera(0, 0);
    arc::text(step.touching & ContactRight ? "WALL" : "GO RIGHT", 4, 4, 7);
    arc::endFrame();
  }
  return 0;
}
```

## Verify the stop

```sh
printf '1 RIGHT\n81 -\n' > replay.txt
arclet sim wall --display color --frames 90 --input replay.txt --snap 30,90 --out wall-color
arclet sim wall --display mono --buttons core --frames 90 --input replay.txt --snap 30,90 --out wall-mono
arclet build wall
```

- Column 22 starts at `22 × 8 = 176`. A 12-pixel-wide body stops at `x = 164` because the right edge is exclusive. Check for **WALL** after the button is released.
- `hit` records a blocked attempt this step. `touching` reflects the final position, even when idle. Use `step.grounded()` for support, not just a floor hit. With zero vertical velocity this example does not model gravity.
- Keep one `Motion` per body. It carries fractions between frames, sweeps X before Y and clears carry on a blocked axis. Reset it on teleport. The map boundary is solid; pickups and actor interactions are your rules.

## Draw the world and the HUD

`follow` clamps to the map. A 64-pixel-high level leaves space below it on Color; this is intentional. The camera translates maps and sprites, **not** ordinary drawing primitives. To outline a world rectangle with `arc::rect`, subtract the camera position first. Reset the camera before HUD sprites.

For several actors, build an `ActorSprite` array with foot Y as the `depth` field. `drawActors` sorts it in place, smallest first. Equal values retain submission order. Keep a separate array if game logic depends on the original order.

Try a full game with `arclet sim "${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk/examples/firefly-hollow" --display mono --buttons core --frames 90`. With SDL2, replace `--frames 90` with `--window` and hold B to dash.

[Motion and camera API](../sdk-ref-2d/) · [Sprites and maps](../sdk-ref-graphics/) · [UI overlays](../ui/)
