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

Virtual time is not a hardware FPS measurement. For interactive controls and audio install SDL2 and add `--window`. [Simulator options](../cli/#sim).

## Check game services in Local

This walkthrough uses the **Core 0.2.3 release candidate**, CLI 0.2.2, SDK Manager 0.2.1 and game SDK 0.2.1. CLI 0.2.1 does not include `arclet serve`. The Local checks run without an Arclet ID or a connected console.

In a fresh Python environment, place the verified candidate files in one directory and run the commands below there. You need a C++17 host compiler and zlib. For Runtime and profiling, also put Node.js, clang++ with wasm32 support and wasm-ld on PATH. The digest below belongs to the [SDK candidate](https://github.com/ostapyrih/Arclet-SDK/commit/80b1d231371db28794522c81f464c39d5a40f7cd).

```sh
python -m pip install arclet_sdk_manager-0.2.1-py3-none-any.whl arclet_cli-0.2.2-py3-none-any.whl arclet_studio_core-0.2.3-py3-none-any.whl
arclet sdk install 0.2.1 --archive arclet-sdk-0.2.1.zip --archive-sha256 0e5b30b1a7c55322be95c84aade1183a1de0d95b2edfd11202a25da26f9ce92a
python -m zipfile -e studio-service-checks-0.2.3.zip checks
python checks/services.py --via cli --service database
```

Look for `PASS database via cli`. Replace `database` with any selector below. Omit `--service database` to run the full suite. Use `--via core` to launch Core directly. The runner copies each example to a temporary directory.

| Selector | SDK project | Expected result |
| --- | --- | --- |
| `database` | `database-demo` | Both players read and write their documents. Stale revisions return 409 and a forbidden write returns 403. |
| `storage` | `files-demo` | Upload, verify and delete a binary file. The boundary test transfers 8 MiB. |
| `achievements` | `achievements` | Five offline taps unlock an award. Reconnecting and retrying preserve a single unlock. |
| `matchmaking` | `queue-demo` | Cancel a search, pair two players, exchange UDP packets and leave. |
| `runtime` | `runtime-demo` | Retry an RPC, keep the current seat after a denied transfer and then connect to the next instance. |
| `profile` | `profile-demo` | Identify the slow RPC on instance A. Only player 1 moves to B. Compare two runs. |

For a custom game, start `arclet serve --stdio` and send one JSON object per line. Open the project with `project.open`, start a game with `session.start` and inspect `inspector.list`. See the [request examples](https://github.com/ostapyrih/Arclet-Studio/blob/bc5c678d8e5f6bbb1e3d00055c8e198504dd1148/PROTOCOL.md). Development profiling requires the project owner and the exact uploaded build. A probe runs in its own WASM instance with empty state.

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
