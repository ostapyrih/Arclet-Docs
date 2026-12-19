---
title: "3D: models and rendering passes"
description: "Convert an OBJ at build time, register it once and turn it with a pose."
sidebar:
  label: "Models and passes"
---

Use the crystal bundled with SDK %SDK%. Unlike the [first scene](../3d/), this example registers the geometry once and draws it by handle with a new pose every frame.

<img class="arclet-shot" src="/Arclet-Docs/graphics-gem.png" alt="Color simulator, frame 30: a blue faceted crystal under the CRYSTAL label." />

## Convert geometry offline

```sh
arclet new gem "Gem" --sdk %SDK%
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk"
ART="$SDK/examples/crystal-lab/assets"
python3 "$SDK/tools/obj3d.py" "$ART/crystal.obj" gem/crystal.h \
  --materials "$ART/crystal.json" --namespace gem --scale 20
```

Set `"display": ["color"]`, `"requires": {"features": ["3d"]}` and `"ram": 118784` in `gem/game.json` as in the [first scene](../3d/). The converter writes `crystal.h` with the texture, materials, vertices and faces, and `gem::load()`, which registers them and returns the mesh handle. Run it again when the source art changes. No OBJ reader runs on the console.

- Triangulate before exporting. Use `usemtl` names matching the JSON keys. Here `shell` selects a P3 PPM texture relative to the JSON file and Phong shading.
- Scale **before** integer conversion. Without `--scale 20` the model is only a few pixels high at Z = 96. Check that scaled positions fit signed 16-bit coordinates.
- One texture repeat spans 0…1024 on each axis, with the origin at top left. The converter flips the OBJ V coordinate. Do not flip twice.

## Turn it with a pose

Replace `gem/main.cpp`:

```cpp
#include <arclet/arclet.h>
#include <arclet/r3d.h>
#include "crystal.h"

using namespace arc;

extern "C" int game_main(const SystemApi *) {
  if (!r3d::available() || !r3d::canvas()) return 2;
  const int32_t crystal = gem::load();
  if (crystal < 0) return 3;
  r3d::View view;
  view.clear = 0x0864;
  unsigned tick = 0;
  while (running()) {
    nextFrame();
    const auto yaw = int16_t(tick++ % 120 * 3);
    if (!r3d::begin(view) || !r3d::draw(crystal, r3d::Pose{{0, 0, 96}, yaw, 0, 0}, 1) || !r3d::end()) return 4;
    text("CRYSTAL", 4, 4, 254);
    endFrame();
  }
  return 0;
}
```

```sh
arclet sim gem --display color --frames 90 --snap 30,90 --out gem-color
arclet build gem
```

The crystal turns 3 degrees per frame; the camera stays at the origin. The driver reads the arrays in `crystal.h` while the handle lives, so keep them where they are; after changing vertices call `r3d::touch`. The last argument of `draw` is a tag: after `end`, `r3d::pick(80, 60)` returns 1 while the crystal covers the centre.

## Shadows, glass and effects

Everything below goes between `begin` and `end` of one frame; the driver orders the work itself.

1. **Shadows:** `r3d::shadow(r3d::Shadow{})` casts the drawn meshes' shadows with a 64 × 64 shadow map over a bounded volume; `kind = ARC_SHADOW3_PLANE` projects shapes onto a floor instead. Mark a mesh that should not cast one with `ARC_DRAW3_NO_SHADOW`.
2. **Glass:** give a material `alpha` below 255 or `ARC_BLEND_ADD`. Translucent faces are sorted by their centres in camera space, not per pixel, so intersecting glass can still look wrong.
3. **Effects:** `r3d::effect(ARC_FX3_BLOOM, 128)` asks for an effect by name, applied at `end` in the order asked. `r3d::hasEffect` says which ones this driver has; start with cel shading, which needs no extra image.

Explore `arclet sim "$SDK/examples/crystal-lab" --display color --frames 120 --snap 28`. With SDL2, replace the frame and snapshot options with `--window`. A toggles bilinear filtering; B switches between the shadow map and the floor shadow. Compare one option at a time at the same camera pose.

[Rendering API](../sdk-ref-3d/) · [Keyframes and skinning](../sdk-ref-3d-animation/) · [Replay and snapshots](../cli-test/)
