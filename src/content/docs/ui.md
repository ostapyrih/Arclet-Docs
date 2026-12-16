---
title: "Build a game UI"
description: "Game widgets and PNG assets for Mono and Color."
---

[Game UI API](../sdk-ref-ui/) · [Symbol index](../sdk-symbols/)

The `<arclet/ui.h>` widgets and `image` asset converter ship in SDK 0.1.2. The 0.1.1 SDK payload was source preview only, not a public release. Ordinary PNG sprites already worked in 0.1.0.

After [setup](../start/), run the demo from the installed SDK. Copy the sample outside the cache before editing it.

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
arclet build "$SDK/examples/ui-kit" --out ui-demo
arclet sim "$SDK/examples/ui-kit" --display mono --frames 90
arclet sim "$SDK/examples/ui-kit" --display color --frames 90
```

Try `--window` instead of `--frames 90`. A opens dialogue; B opens Pause. Inventory uses a details panel on Color and a separate view on Mono. Keep menu state between frames and pass the previous camera, clip and font to the painter when resuming world drawing.

## One image, two layouts

```json
{"type":"image","name":"pilot","file":"art/pilot.png",
 "size":[44,46],"fit":"contain","mono_file":"art/pilot-mono.png",
 "mono_size":[29,28],"mono_colors":[0,7]}
```

Add this entry to `assets.json` with your own files. `contain` pads, `cover` crops and `stretch` changes proportions. Conversion happens at build time. The widget centers and clips the prepared sprite; it does not resize it while drawing.

## A complete list panel

Use the [starter](../start/) as a project shell and replace `main.cpp` with the snippet below. Input and menu state belong to the game. Keep them outside the frame loop; select the right event based on focus, not on the first enabled entry.

```cpp
#include <arclet/arclet.h>
#include <arclet/ui.h>

extern "C" int game_main(const SystemApi *sys) {
  using namespace arc::ui;
  const bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16) < 0) return 1;
  constexpr Entry rows[] = {{"Play"}, {"Locked", false}, {"Exit"}};
  ListState menu;
  bool played = false;
  while (arc::running()) {
    arc::nextFrame();
    const auto event = menu.update(rows, 3, 3, Input::read(*sys));
    if (event.action == Action::Cancel ||
        (event.action == Action::Activate && event.index == 2)) break;
    if (event.action == Action::Activate && event.index == 0) played = true;
    arc::clear(0);
    {
      const int width = arc::width();
      Painter ui(*sys);
      ui.panel({4,4,width-8,56});
      menu.draw(ui, {8,9,width-16,30}, rows, 3, 10);
      ui.softkeys({8,45,width-16,10}, played ? "Played" : "A Select", "B Exit");
    }
    arc::endFrame();
  }
  return 0;
}
```

A selects; B exits; Up/Down skip disabled rows. For nested panels, use `InputGate` when switching views so the press that opened a panel cannot immediately activate a control. `Confirm` starts on Cancel; reset its state before opening again. Rendering a panel does not submit a frame. Scope `Painter` so it restores the caller's camera/clip/font state (supply it explicitly if defaults are wrong).

For an image entry named `pilot`, include `assets.h` and call `ui.image({8, 8, 40, 32}, pilot)` with the painter. The image is centered and clipped. Add Mono artwork with `mono_file` when the high-contrast shapes matter. Otherwise adjust `mono_threshold` or use ordered `mono_dither` for textures. 4-bpp art takes roughly `ceil(width / 2) * height` bytes per variant plus metadata; both variants are in the package. Mono is always 4 bpp. UI reserves index 15 (4 bpp) or 255 (8 bpp) for image transparency. No PNG decoder runs on the console.

Use [assets](../sdk-assets/) for other files and [2D](../2d/) or [3D](../3d/) to draw the world beneath the UI.
