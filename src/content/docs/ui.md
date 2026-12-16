---
title: "Game UI"
description: "Build a HUD and a portrait dialogue for Mono and Color."
sidebar:
  label: "HUD and dialogue"
---

Draw a hull meter over a space station, then open a dialogue without sending the opening press to the new screen. The **0.1.2 game SDK** ships `<arclet/ui.h>` and the `image` converter. Neither adds firmware ABI slots nor changes the Arclet launcher. The 0.1.1 payload was an unreleased preview; ordinary PNG sprites already worked in 0.1.0. See [version compatibility](../versions/).

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-hud-color.png" alt="Hull indicator over the station" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-hud-mono.png" alt="Hull indicator over the station" /><figcaption>Mono</figcaption></figure></div>

## Set up the example

[Install the CLI and SDK](../cli-install/). Copy the bundled project to a writable directory so you don't change the SDK cache:

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
cp -R "$SDK/examples/ui-kit" dock
```

Keep `dock/assets.json` and `dock/art/`. Replace `dock/game.json`:

```json
{
  "sdk": "0.1.2",
  "id": "dock",
  "name": {
    "en": "Dock",
    "uk": "Док"
  },
  "version": "0.1.0",
  "type": "native",
  "author": "Arclet",
  "license": "MIT",
  "genre": "demo",
  "display": [
    "mono",
    "color"
  ],
  "requires": {
    "buttons": [
      "a",
      "b"
    ]
  }
}
```

Replace `dock/main.cpp`:

```cpp
#include <arclet/arclet.h>
#include <arclet/ui.h>
#include "assets.h"

using namespace arc::ui;

extern "C" int game_main(const SystemApi *sys) {
  const bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16)) return 1;
  sys->gfx_palette(0, courier_palette_count, courier_palette);
  static constexpr uint8_t levels[256] = {0, 0, 0, 4, 7, 8, 9, 16, 9, 10, 16, 13, 13, 8, 11, 0};
  if (mono) sys->gfx_mono_map(levels);
  const Theme theme = mono ? Theme{} : Theme{1, 4, 7, 6, 10, 10, 0, 2};
  const int w = arc::width(), h = arc::height();
  InputGate gate;
  bool talking = false;
  uint16_t hull = 75;
  arc::frameRate(30);
  while (arc::running()) {
    arc::nextFrame();
    const Input raw = Input::read(*sys);
    const Input in = gate.update(raw);
    if (talking && (in.press(ARC_BTN_A) || in.press(ARC_BTN_B))) {
      talking = false;
      gate.enter(raw);
    } else if (!talking && in.press(ARC_BTN_A)) {
      talking = true;
      gate.enter(raw);
    } else if (!talking && in.press(ARC_BTN_B)) {
      hull = hull >= 25 ? hull - 25 : 100;
    }

    arc::clear(mono ? 0 : 1);
    {
      Painter ui(*sys, theme);
      ui.image({4, h / 3, w - 8, mono ? 16 : 25}, station_strip);
      ui.icon({4, 4, 9, 9}, Icon::Heart);
      ui.meter({16, 6, (w - 24) / 2, 6}, hull, 100);
      ui.label({w - 48, 5, 42, 8}, "HULL", Text::Body, ARC_ALIGN_RIGHT);
      const Rect keys{4, h - 10, w - 8, 8};
      if (talking) {
        const Rect box{4, mono ? 16 : 34, w - 8, mono ? 34 : 65};
        ui.panel(box);
        const int portrait = mono ? 31 : 48;
        ui.image({box.x + 2, box.y + 2, portrait, box.h - 4}, pilot);
        const int x = box.x + portrait + 5;
        ui.label({x, box.y + 4, w - x - 8, 11}, "MIRA", Text::Title);
        ui.label({x, box.y + 17, w - x - 8, 15}, "Gate 09 is open.");
        ui.softkeys(keys, "A Close", "B Back");
      } else {
        ui.softkeys(keys, "A Talk", "B Hit");
      }
    }
    arc::endFrame();
  }
  return 0;
}
```

## Check both displays

Save this as `dock-input.txt` in the directory next to `dock/`. Numbers are frames; `-` releases the buttons.

```text
1 B
2 -
10 A
30 -
40 A
41 -
```

```sh
arclet sim dock --display color --frames 90 --input dock-input.txt --snap 3,20,45 --out dock-color
arclet sim dock --display mono --buttons core --frames 90 --input dock-input.txt --snap 3,20,45 --out dock-mono
arclet build dock
```

B reduces hull before the dialogue opens. Frame 20 shows Mira while A is still held. Frame 45 shows the HUD again with the same hull as frame 3. For hand testing with SDL2, run `arclet sim dock --display color --window`: B damages the hull outside the dialogue and goes back inside it.

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-dialogue-color.png" alt="Mira with a color portrait and dialogue" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-dialogue-mono.png" alt="Mira with hand-drawn Mono art and dialogue" /><figcaption>Mono</figcaption></figure></div>

## Draw the overlay last

- Update input once with `arc::nextFrame()`. Keep the screen state and `InputGate` outside the frame loop. On transition, pass the raw snapshot to `gate.enter()`, and let only the active screen handle filtered input.
- Draw the world before `Painter`, draw HUD then dialogue, and submit once with `arc::endFrame()`. For [3D](../3d/) draw the UI after `blit()` and set theme indices for its active palette; don't upload the palette from this demo.
- `Painter` draws directly on the canvas. It sets camera zero, full clip and small font. Its destructor applies the `Restore` you supply, not an automatically captured state. When drawing more world content afterward, pass the correct offset, clip and font.

## One image, two layouts

The portrait entry in `dock/assets.json`:

```json
{"type": "image", "name": "pilot", "file": "art/pilot.png",
 "size": [44, 46], "mono_file": "art/pilot-mono.png",
 "mono_size": [29, 28], "mono_colors": [0, 7]}
```

| Field | What it changes |
| --- | --- |
| `size`, `mono_size` | Output in pixels, 1–256 per axis. Mono defaults to the same dimensions. |
| `fit`, `mono_fit` | `contain` pads, `cover` crops, `stretch` changes proportions. Mono inherits `fit` by default. |
| `mono_file` | Optional separate PNG inside the project. Omit to derive Mono from the Color art. |
| `mono_threshold`, `mono_colors` | Brightness cutoff (default 128) and dark/light indices (default `[0, 7]`). |
| `mono_dither` | Ordered dither for derived Mono art; don't combine with `mono_file`. |
| `bpp` | Color: 4 by default or 8. Mono: always 4. Use the same palette when converting and drawing. |

Conversion emits two indexed sprites. Alpha below 128 is transparent; index 15 (4 bpp) or 255 (8 bpp) is reserved for transparency. This portrait uses **1,432 pixel bytes**: 22 × 46 plus 15 × 28, excluding metadata. Both variants are packaged. `Painter::image` centers and clips the prepared image without resizing or decoding PNG. If a label overflows, allow more space or insert a line break; it clips rather than wrapping automatically.

<span id="a-complete-list-panel"></span>

**Next:** [Settings and focus](../ui-settings/) · [UI API](../sdk-ref-ui/) · [Other assets](../sdk-assets/) · [Draw a 2D world](../2d/)
