---
title: "Game UI"
description: "Game widgets and PNG assets for Mono and Color."
---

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

[Game UI · SDK](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/en/game-ui.md)
