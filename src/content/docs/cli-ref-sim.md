---
title: "sim · Host simulator"
description: "Display, input, memory limits and replay format."
---

```text
arclet sim PROJECT [OPTIONS...]
```

Requires Studio Core. Recompiles the source directory for the host. Pass flags **after** the directory. `arclet sim --help` describes the wrapper; `arclet sim jumper --help` builds the simulator and prints its own usage.

## Options

| Options | Use |
| --- | --- |
| `--display mono\|color`, `--buttons full\|core`, `--lang uk\|en` | Test the display, controller profile and UI language. |
| `--frames N`, `--snap N[,N...]`, `--out DIR` | Stop after a given number of frames and save selected frames to a directory. |
| `--input FILE`, `--record FILE` | Replay frame-numbered button changes or record input for a replay. |
| `--window`, `--realtime`, `--scale N` | Interactive SDL2 window, real-time pacing and display scale. |
| `--wav FILE`, `--saves DIR` | Write audio or use a chosen save directory. |
| `--heap-kib N`, `--psram-kib N`, `--hang-timeout SECONDS` | Test memory budgets and limit time waiting for a stalled game. |

## Defaults

Color, full controls, English, scale 3 (doubled on Mono). Headless: 600 frames, 10-second watchdog. Window mode disables the watchdog by default. Heap: 160 KiB, PSRAM: 0 KiB. Snapshots go to `.`, saves to `sim_saves`, unless overridden.

## Input file

```text
6 A+RIGHT
21 -
```

Each line replaces the button state from that frame onward. Join held buttons with `+`; `-` releases all buttons.

[Replay and capture guide](../cli-test/)
