---
title: "run · usb"
description: "Native emulation, console diagnostics and board profiles."
---

## arclet run

```text
arclet run [GAME | --installed ID] [--profile PROFILE | --port PORT]
           [--headless] [--test-build] [--sd-card IMAGE] [--battery PERCENT]
           [--mute] [--elf ELF]
arclet run --profiles
arclet run --devices
```

`--profiles` lists emulator profiles. `--devices` lists serial ports. For emulation, first [configure Espressif QEMU and a matching developer factory image](../studio/). `run` accepts a project (build then launch), an existing `.arc` (launch these bytes), or `--installed ID` for an existing library item. Without a game, it opens the emulated system. The default profile is `breadboard-mono`; the other IDs are `breadboard-color`, `h1`, `kodeck-v05` and `esp32`.

- `--test-build` accepts a project or `.arc` in the emulator only. It uses fresh offline flash and does not change the original file. It cannot attach an SD image. Only run trusted games.
- `--headless` disables the emulator's window. Kodeck-only options: `--sd-card IMAGE`, `--battery PERCENT` (0–100, default 80), `--mute`.
- Install the Studio Core USB extra (or `pyserial`) for `arclet run --devices` and `arclet run jumper --port PORT`. Use either `--port` or `--profile`, not both.
- With `--port`, `--install` keeps the game on a console in [developer mode](../developer-mode/), `--games` lists your games there and `--remove ID` erases one with its saves.

## arclet usb

```text
arclet usb --port PORT --env ENV [--boot] [--screenshot FILE.png | --profile on|off|live] [--elf ELF]
```

`PORT` is the serial device. `ENV` is the PlatformIO board name, e.g. `heltec-v3`, not the emulator profile.

`arclet usb --port PORT --env ENV --profile live` streams frame timings. `--profile on|off` toggles profiling; use `--screenshot FILE.png` instead of a profiling mode to capture a frame. `--boot` resets the board and requests developer mode. `--elf ELF` resolves allocation sites with the matching firmware ELF (`usb` live mode or `run`). USB diagnostics do not install firmware.

[Test guide](../cli-test/)
