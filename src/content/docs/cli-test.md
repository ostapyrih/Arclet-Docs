---
title: "Replay a test"
description: "Capture the same input on Mono and Color, then check the package."
---

These commands require [Studio Core](../studio/). Pick `sim` for gameplay, `run` to load the actual native package in firmware, and `usb` for diagnostics on a connected board.

## Replay the same jump

Start next to the [Jumper folder](../cli-build/). The script holds A and Right at frame 6 and releases both at 21. Use a fresh save directory for each run to avoid carrying game progress into the comparison.

```sh
printf '6 A+RIGHT\n21 -\n' > replay.txt
for screen in mono color; do
  arclet sim jumper --display "$screen" --buttons core --frames 45 \
    --input replay.txt --snap 10,45 --out "shots-$screen" --saves "saves-$screen"
done
```

Compare `frame_00010.png` and `frame_00045.png` across `shots-mono` and `shots-color`. Check jump timing, readable text and clipped edges, not identical pixels. This tests the source, not the native file.

## Verify the actual package

After [setting up QEMU](../studio/), start the trusted package in fresh offline flash. Verify the first frame and exit. Confirm timing and controls on a board before claiming hardware performance.

```sh
arclet run --profiles
arclet run jumper/build/jumper.arc --profile h1 --test-build
```

[Simulator flags](../cli-ref-sim/) · [QEMU and USB](../cli-ref-run/) · [Private upload](../cli-ship/)
