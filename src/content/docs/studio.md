---
title: "Studio Core"
description: "Choose between simulation, QEMU and a USB session."
---

Studio Core is the optional command-line runtime, not a released graphical IDE. Install it [alongside CLI](../start/). You can keep editing in VS Code.

## Host simulator: test gameplay

The host compiler builds from source. Use deterministic inputs for regressions. This presses A and Right at frame 30, releases both at 45, then captures the result.

```sh
printf '30 A+RIGHT\n45 -\n' > run.txt
arclet sim jumper --display color --frames 90 --input run.txt --snap 30,90 --out replay
```

Virtual time is not a hardware FPS measurement. For interactive controls and audio install SDL2 and add `--window`. [Simulator options](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.1/sdk/docs/en/simulator.md).

## QEMU: load the actual package

Provide Espressif’s `qemu-system-xtensa` and a matching **developer emulator** factory image separately. The wheel contains neither. For H1, the selected directory must contain `studio-h1/firmware.factory.bin`. An OTA update is not a developer image. Replace both example paths.

```sh
export ARCLET_QEMU=/path/to/qemu-system-xtensa
export ARCLET_STUDIO_FIRMWARE=/path/to/studio-build
arclet run --profiles
arclet run jumper/build/jumper.arc --profile h1 --test-build --headless
```

Expect a launcher message for `jumper` and live profile samples. Stop with Ctrl+C. `--test-build` uses temporary isolated state; normal emulator flash persists. For firmware development, use the [OS harness](https://github.com/ostapyrih/Arclet/blob/v0.1.37/os/sim/README.md), not a second SDK checkout.

## USB: measure the device

For a trusted developer board, install serial support and identify the correct port. Replace `PORT` and the PlatformIO environment `ENV`. Run one session at a time.

```sh
python -m pip install 'pyserial>=3.5,<4'
arclet run --devices
arclet run jumper --port PORT
```

```sh
arclet usb --port PORT --env ENV --profile live
```

Compare frame times, free heap and stack headroom. Add `--elf` with the matching firmware ELF to resolve allocation sites. USB and physical performance were not verified in this walkthrough.
