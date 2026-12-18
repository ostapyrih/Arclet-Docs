---
title: "3D: models and rendering passes"
description: "Convert an OBJ at build time, rotate an instance and choose the correct render order."
sidebar:
  label: "Models and passes"
---

Use the crystal bundled with SDK %SDK%. Unlike the [first scene](../3d/), this example stores geometry once and changes an instance pose instead of submitting vertices by hand.

<img class="arclet-shot" src="/Arclet-Docs/graphics-gem.png" alt="Color simulator, frame 30: a blue faceted crystal under the CRYSTAL label." />

## Convert geometry offline

```sh
arclet new gem "Gem" --sdk %SDK%
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk"
ART="$SDK/examples/jet-lab/assets"
python3 "$SDK/tools/jet_obj.py" "$ART/crystal.obj" gem/crystal.h \
  --materials "$ART/crystal.json" --namespace gem --scale 20
```

Set `"display": ["color"]`, `"jet": true` and `"ram": 118784` in `gem/game.json` as in the [first scene](../3d/). The converter emits `gem::mesh` in `crystal.h`. Run it again when the source art changes. No OBJ reader runs on the console.

- Triangulate before exporting. Use `usemtl` names matching the JSON keys. Here `shell` selects a P3 PPM texture relative to the JSON file and Phong shading.
- Scale **before** integer conversion. Without `--scale 20` the model is only a few pixels high at Z = 96. Check that scaled positions fit signed 16-bit coordinates.
- One texture repeat spans 0…1024 on each axis, with the origin at top left. The converter flips the OBJ V coordinate. Do not flip twice.

## Rotate an instance

Replace `gem/main.cpp`:

```cpp
#include <arclet/arclet.h>
#include <arclet/jet.h>
#include "crystal.h"

using namespace arc::jet;

extern "C" int game_main(const SystemApi *) {
  View view;
  if (!view.begin()) return 2;
  Instance object{&gem::mesh};
  object.pose.position = {0, 0, 96};
  Scene scene{&object, 1};
  unsigned tick = 0;
  while (arc::running()) {
    arc::nextFrame();
    object.pose.yaw = (tick++ % 120) * 3;
    view.clear(0x0864);
    if (!view.render(scene)) return 3;
    view.blit();
    arc::text("CRYSTAL", 4, 4, 254);
    arc::endFrame();
  }
  return 0;
}
```

```sh
arclet sim gem --display color --frames 90 --snap 30,90 --out gem-color
arclet build gem
```

The crystal turns 3 degrees per frame. The camera stays at the origin. Change the frame count or angle to inspect a face. `Scene` borrows the instance array; keep meshes, materials and texture pixels valid during rendering. A failed `render` may leave a partially drawn scene. Clear before retrying.

## Choose a pass order

**Opaque model:** the default `render(scene)` draws opaque geometry followed by unsorted translucent faces. This is enough for the crystal.

**Shadows or overlapping glass:** replace the default call, do not add another pass on top of it.

1. Draw `view.render(scene, Pass::Opaque)`. Add a plane shadow or a directional shadow map while opaque depth is available.
2. For sorted transparency use `view.translucent(scene, workspace)`. Reserve one `TranslucentFace` per eligible face, not per mesh. Sorting uses camera-space face centers, not per-pixel ordering. Intersecting surfaces can still look wrong.
3. Check each result. Apply effects before `blit()` and draw the HUD afterward. Start with an in-place effect such as `Scanlines` before allocating another full image.

Explore `arclet sim "$SDK/examples/jet-lab" --display color --frames 120 --snap 28`. With SDL2, replace the frame and snapshot options with `--window`. A changes filtering; B toggles shadows. Compare one option at a time at the same camera pose.

[Mesh and material API](../sdk-ref-jet/) · [Keyframes, shadows and effects](../sdk-ref-jet-effects/) · [Replay and snapshots](../cli-test/)
