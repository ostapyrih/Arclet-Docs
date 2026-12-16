---
title: "Game UI · Preview"
description: "Test game widgets and paired PNGs with a pinned SDK preview."
---

:::caution[Source preview]
`<arclet/ui.h>` and the `image` converter below are **not** in the released 0.1.0 payload. The v0.1.1 SDK manager alone does not provide them. Ordinary PNG sprites already work in [stable](../sdk/).
:::

After [setup](../start/), run this in a subshell so the preview cache and test signing key stay separate.

```sh
git clone https://github.com/ostapyrih/Arclet-SDK.git sdk-preview
git -C sdk-preview checkout --detach 9aab77bf5a95c309a93ba224847630bb379a7743
(
  set -e
  export ARCLET_HOME="$HOME/.arclet-ui-preview"
  arclet sdk install 0.1.1 --from ./sdk-preview
  arclet build sdk-preview/sdk/examples/ui-kit
  arclet sim sdk-preview/sdk/examples/ui-kit --display mono --frames 90
  arclet sim sdk-preview/sdk/examples/ui-kit --display color --frames 90
)
```

Try `--window` instead of `--frames 90`. A opens dialogue; B opens Pause. Inventory uses a details panel on Color and a separate view on Mono. Keep menu state between frames and pass the previous camera, clip and font to the painter when resuming world drawing.

## One image, two layouts

```json
{"type":"image","name":"pilot","file":"art/pilot.png",
 "size":[44,46],"fit":"contain","mono_file":"art/pilot-mono.png",
 "mono_size":[29,28],"mono_colors":[0,7]}
```

Add this entry to `assets.json` with your own files. `contain` pads, `cover` crops and `stretch` changes proportions. Conversion happens at build time. The widget centers and clips the prepared sprite; it does not resize it while drawing.

[Game UI · SDK](https://github.com/ostapyrih/Arclet-SDK/blob/9aab77bf5a95c309a93ba224847630bb379a7743/sdk/docs/en/game-ui.md)
