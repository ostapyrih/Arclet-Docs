---
title: "Write a game loop"
description: "Handle input and persist a counter in a native game."
---

[Runtime API](../sdk-ref-runtime/) · [Symbol index](../sdk-symbols/)

## What the OS calls

A native C++ game exports a single `extern "C" int game_main(const SystemApi *sys)`. There are no separate setup, update or draw exports. `<arclet/arclet.h>` gives C++ wrappers for the system table in `<arclet/system_api.h>`. The SDK initializes `arc_sys` before the entry point; do not make platform calls in global constructors.

Initialize resources once in `game_main`, then update input and draw once per frame. `arc::nextFrame()` waits for the scheduled frame, refreshes the input snapshot and returns elapsed milliseconds. Do not call `input_update()` a second time in the same frame. Use `poll_event()` for Pause, Resume and Exit events if your game needs them. On HOME or after `exit_to_launcher()`, finish promptly and return. A game-managed pause screen still needs to poll input and handle HOME.

## A complete example

Replace `main.cpp` in a copy of the [starter](../start/). Press A to extend the bar, play a short tone where supported and persist its count.

```cpp
#include <arclet/arclet.h>

extern "C" int game_main(const SystemApi *sys) {
  const ArcCaps *caps = sys->caps();
  const bool mono = caps->display_class == ARC_DISPLAY_MONO;
  const bool save = (caps->flags & ARC_CAP_NAMED_SAVES) != 0;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16) < 0) return 1;
  uint32_t count = 0;
  if (save && !arc::saveRead("bounces", count)) count = 0;
  arc::frameRate(30);
  while (arc::running()) {
    arc::nextFrame();
    if (arc::pressed(ARC_BTN_A)) {
      ++count;
      if (caps->audio) arc::note(0, ARC_WAVE_SQUARE, 440, 8, 80);
      if (save && !arc::saveWrite("bounces", count)) sys->log("save failed");
    }
    arc::clear(0);
    arc::fillRect(8, 12, 8 + int(count % 40), 8, 7);
    arc::endFrame();
  }
  return 0;
}
```

From its parent directory (name the copy `counter`):

```sh
arclet build counter
arclet sim counter --display mono --buttons core --frames 60
```

## Common calls

| Task | API and details |
|---|---|
| Time | `arc::frameRate(fps)` sets the target, not a measured FPS. `millis()` and `micros()` measure elapsed time. |
| Input | `held` is continuous; `pressed` and `released` are edges. For menu repeat configure `set_repeat`, then use `arc::repeat`. Use `caps()->buttons` and `caps()->axes` before relying on optional controls. `stick` returns signed axis values. |
| Drawing | Check `gfx_begin` for failure. Use `arc::width()` and `arc::height()` instead of panel resolution; call `arc::endFrame()` once. See [2D](../2d/) or [3D](../3d/). |
| Text | `arc::font(ARC_FONT_MAIN)` sets a built-in font. `arc::text` draws UTF-8; `text_width` measures it; `text_box` wraps to a width. `arc::tr` reads a generated string with English fallback. |
| Sound | `arc::note(channel, wave, hz, volume, ms)` uses volume 0–15. Channel 0 works on a one-voice piezo; test the actual mixer capability before layering voices. |
| Saves | Check `ARC_CAP_NAMED_SAVES`. Small records use `saveRead`/`saveWrite`. For larger saves, declare total bytes with `named_save_begin`, append chunks, and finish with 1 to commit or 0 to abort. Keep a versioned save layout of fixed-width data, not raw pointers. |
| Memory | With `ARC_CAP_GAME_MEMORY` use `memory_alloc`/`memory_resize`/`memory_free` only on the game task. A PSRAM preference is not a guarantee. Never free those pointers with another allocator. |
| Resources | With `ARC_CAP_PACKAGE_RESOURCES`, read with `resource_read` or use the read-only `resource_map` if available. Handle null mappings and short reads. [Packaging](../sdk-assets/). |
| Diagnostics | Use `log` for serial output. Battery percent of −1 means unknown. Do not use privileged `system_app()`, which returns null to ordinary games. |

## Online and local boundaries

An HTTPS GET requires declared `net` capability, a `net.hosts` allowlist and player permission. Use `net_status()` for Wi-Fi/permission state; `arc::networkStatus()` additionally reports if Arclet Network is unavailable. Requests are synchronous; show a loading frame first and handle denial, offline, timeout, non-success HTTP status and insufficient buffer. Keep credentials and secrets out of the game.

Nearby multiplayer, achievements, matchmaking and session policies are separate from HTTPS. They need the relevant capabilities and test environments. A host-simulator success does not establish that Arclet Network or a physical console behaves the same way. Use [Studio](../studio/) to test before [publishing](../publish/).

| Feature | Start with the installed SDK example | Contract |
|---|---|---|
| Achievements | `examples/achievements` | Declare stable IDs and goals in `game.json`, include generated `achievements.h` and report absolute progress through the generated entries. |
| Nearby multiplayer | `examples/tap-race` | Declare `local` and check its capability. Use `ArcLocal` and poll through `arc::local()`; games and protocol versions must match. |
| HTTPS and downloaded content | `examples/online-clock` | Allowlist hosts in `net.hosts`. Download into a bounded buffer; `content_save/load/size/erase` manage a separate game-owned cache under a 256 KiB quota. |
| Matchmaking and server logic | `examples/online-race` | Matchmaking and an optional WASM module are not arbitrary sockets. A manifest's `server` names the server source; the game and server must agree on protocol. |
| Sessions and worlds | `examples/session-lab`, `examples/pixel-yard` | Declare the applicable policy in the manifest, not by adding capabilities arbitrarily. Test against a matching Development service and handle unavailable sessions. |

These sample paths are relative to `${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk`.
