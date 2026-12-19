---
title: "Write a game loop"
description: "Handle input and persist a counter in a native game."
---

[Runtime API](../sdk-ref-runtime/) · [Symbol index](../sdk-symbols/)

## What the OS calls

Implement `extern "C" int game_main(const ArcSys *sys)`. The SDK supplies the loader entry, queries the host's versioned interfaces and sets `arc_sys` before calling your game. Call the platform only inside or after `game_main`, not in global constructors. Required tables are present at launch; check optional tables such as `sys->saves` or `sys->audio` before use.

Initialize once. `arc::nextFrame()` waits for a frame, refreshes input and returns elapsed milliseconds; do not call `sys->input->update()` a second time. Return promptly on HOME. If you need pause/resume notifications, use `sys->core->poll_event()`.

## A complete example

Replace `main.cpp` in a copy of the [starter](../start/). Press A to extend the bar, play a short tone where supported and persist its count.

```cpp
#include <arclet/arclet.h>

extern "C" int game_main(const ArcSys *sys) {
  const bool save = sys->saves != nullptr;
  if (arc::openCanvas() < 0) return 1;
  uint32_t count = 0;
  if (save && !arc::saveRead("bounces", count)) count = 0;
  arc::frameRate(30);
  while (arc::running()) {
    arc::nextFrame();
    if (arc::pressed(ARC_BTN_A)) {
      ++count;
      if (sys->audio && sys->core->caps()->audio) arc::note(0, ARC_WAVE_SQUARE, 440, 8, 80);
      if (save && !arc::saveWrite("bounces", count)) sys->core->log("save failed");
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
| Time | `arc::frameRate(fps)` sets the target, not a measured FPS. `sys->core->millis()` and `sys->core->micros()` measure elapsed time. |
| Input | `held` is continuous; `pressed` and `released` are edges. For menu repeat configure `sys->input->set_repeat`, then use `arc::repeat`. Use `ArcInputInfo.buttons` and `axes` via `sys->input->info(&info)` before relying on optional controls. `sys->input->stick` returns signed axis values. |
| Drawing | Check `arc::openCanvas()` for failure. Use `arc::width()` and `arc::height()` instead of panel resolution; call `arc::endFrame()` once. See [2D](../2d/) or [3D](../3d/). |
| Text | `arc::font(ARC_FONT_MAIN)` sets a built-in font. `arc::text` draws UTF-8; `sys->text->width` measures it; `sys->text->box` wraps to a width. `arc::tr` reads a generated string with English fallback. |
| Sound | `arc::note(channel, wave, hz, volume, ms)` uses volume 0–15. Channel 0 works on a one-voice piezo; test the actual mixer capability before layering voices. |
| Saves | Check `sys->saves`. Small records use `saveRead`/`saveWrite`. For larger saves, declare total bytes with `sys->saves->begin`, append chunks, and finish with 1 to commit or 0 to abort. Keep a versioned save layout of fixed-width data, not raw pointers. |
| Memory | With `sys->memory` use `sys->memory->alloc`/`sys->memory->resize`/`sys->memory->free` only on the game task. A PSRAM preference is not a guarantee. Never free those pointers with another allocator. |
| Resources | With `sys->resources`, read with `sys->resources->read` or use the read-only `sys->resources->map` if available. Handle null mappings and short reads. [Packaging](../sdk-assets/). |
| Diagnostics | Use `sys->core->log` for serial output. Battery percent of −1 means unknown. |

## Online and local boundaries

An HTTPS GET requires declared `net` capability, a `net.hosts` allowlist and player permission. Use `sys->net->status()` for Wi-Fi/permission state; `arc::networkStatus()` additionally reports if Arclet Network is unavailable. Requests are synchronous; show a loading frame first and handle denial, offline, timeout, non-success HTTP status and insufficient buffer. Keep credentials and secrets out of the game.

Nearby multiplayer, achievements, matchmaking and session policies are separate from HTTPS. They need the relevant capabilities and test environments. A host-simulator success does not establish that Arclet Network or a physical console behaves the same way. Use [Studio](../studio/) to test before [publishing](../publish/).

| Feature | Start with the installed SDK example | Contract |
|---|---|---|
| Achievements | `examples/achievements` | Declare stable IDs and goals in `game.json`, include generated `achievements.h` and report absolute progress through the generated entries. |
| Nearby multiplayer | `examples/tap-race` | Declare `local` and check its capability. Use `ArcLocal` and poll through `arc::local::poll(state)`; games and protocol versions must match. |
| HTTPS and downloaded content | `examples/online-clock` | Allowlist hosts in `net.hosts`. Download into a bounded buffer; `sys->net->content_save` / `sys->net->content_load` / `sys->net->content_size` / `sys->net->content_erase` manage a separate game-owned cache under a 256 KiB quota. |
| Matchmaking and server logic | `examples/online-race` | Matchmaking and an optional WASM module are not arbitrary sockets. A manifest's `server` names the server source; the game and server must agree on protocol. |
| Sessions | `examples/session-lab` | Declare the applicable policy in the manifest, not by adding capabilities arbitrarily. Test against a matching Development service and handle unavailable sessions. |

These sample paths are relative to `${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk`.
