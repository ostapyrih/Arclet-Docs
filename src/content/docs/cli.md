---
title: "CLI reference"
description: "Install and pin the SDK, build and inspect games, test them and work with Developer Console."
---

Reference for **Arclet CLI 0.1.2** with **SDK Manager 0.1.3**, **game SDK 0.1.2** and optional **Studio Core 0.1.2**. [Start with your first game](../start/) if you still need Python or the compilers. You can use the CLI in the VS Code terminal without a firmware checkout.

## Build and check a game

Run this from a new working folder after installing the tools. The build and inspection do not upload anything.

```sh
arclet --version
arclet sdk install
arclet new jumper "Jumper"
arclet build jumper
arclet inspect jumper/build/jumper.arc --require
```

Outside a project, `sdk install` and `new` both default to SDK **0.1.2**. Inside a folder with a `game.json`, `sdk install` without a version reads that file's exact SDK pin. An explicit version installs that SDK beside the others; it does not change the local project's pin. `arclet build` uses the existing pin and never downloads the SDK on your behalf.

| Command | What to pass |
| --- | --- |
| `arclet sdk list` | Lists installed payload versions and paths. |
| `arclet new DIR [TITLE]` | `DIR` must not exist. Its final component becomes the game ID: use 1–27 lowercase letters, digits, underscores or hyphens, starting with a letter or digit. `--sdk VERSION` chooses a different installed SDK. Choose at most one of `--sessions` or `--world` for a multiplayer starter. |
| `arclet build [DIR]` | Defaults to the current directory. Output is `DIR/build/ID.arc`; use `--out DIR` for another directory. Compiles and signs both native targets; it does not submit, publish or flash. |
| `arclet inspect FILE.arc` | Reads SDK, minimum OS, ABI, architecture, display and declared capabilities from the file itself. `--json` prints just the report. `--require` fails if the compatibility data or signing envelope is missing or invalid. |

For an older package, normal inspection reports compatibility as unknown (`null` in JSON). `--require` checks the upload metadata and signing envelope, not the signer's production trust or whether the game runs on a particular board. See [what the OS and ABI versions mean](../versions/).

## Install a specific SDK

Use `arclet sdk install VERSION` to download that exact version from the manager's published catalog with checksum verification. If it is not in the catalog, use a newer manager or one trusted source:

| Source | Command |
| --- | --- |
| Local checkout | `arclet sdk install VERSION --from SDK_DIR` |
| Exact Git commit | `arclet sdk install VERSION --commit FULL_SHA`. Requires Git and working SSH access to `ostapyrih/Arclet-SDK`; use the full 40-character commit ID, not a branch or tag. |
| Offline ZIP | `arclet sdk install VERSION --archive SDK_ZIP --archive-sha256 ZIP_HASH`. Use the digest from a trusted source. |

The source options are mutually exclusive. `--archive-sha256` hashes the ZIP bytes; `--sha256` checks the normalized SDK payload. Different content cannot replace an already installed SDK of the same version. Use a separate `ARCLET_HOME` for experiments.

### Install offline

On a connected machine download the matching files and verify each against its release's `SHA256SUMS`. Transfer them in a `wheelhouse/` directory; install Python and the [native compilers](../start/) separately.

- [SDK v0.1.3](https://github.com/ostapyrih/Arclet-SDK/releases/tag/v0.1.3): `arclet_sdk_manager-0.1.3-py3-none-any.whl` and `arclet-sdk-0.1.2.zip`
- [CLI v0.1.2](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v0.1.2): `arclet_cli-0.1.2-py3-none-any.whl`
- [Studio Core v0.1.2](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v0.1.2), optional: `arclet_studio_core-0.1.2-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==0.1.3 arclet-cli==0.1.2 arclet-studio-core==0.1.2
arclet sdk install 0.1.2 --archive wheelhouse/arclet-sdk-0.1.2.zip --archive-sha256 c5e2218dfdc47319675020da40d8d702ddaa1140bc636c7def8be24db6e645f6
arclet sdk list
```

Leave out `arclet-studio-core==0.1.2` and its wheel on build-only machines.

### Install from source tags

In a fresh folder and activated virtual environment, clone the matching tags. Do not assume a checkout of `main` contains the same payload as the release.

```sh
git clone --depth 1 --branch v0.1.3 https://github.com/ostapyrih/Arclet-SDK.git
for repo in Arclet-CLI Arclet-Studio; do
  git clone --depth 1 --branch v0.1.2 "https://github.com/ostapyrih/$repo.git"
done
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install 0.1.2 --from ./Arclet-SDK
```

## Simulate, emulate or use USB

These commands require [Studio Core](../studio/). Pick `sim` for gameplay, `run` to load the actual native package in firmware, and `usb` for diagnostics on a connected board.

<span id="sim"></span>

### Host simulator: `arclet sim PROJECT`

Rebuilds the **source** for your computer; it does not load a native `.arc`. Put simulator options **after** the project directory. For example, hold A and Right from frame 6, release them at 21, then save two screenshots:

```sh
printf '6 A+RIGHT\n21 -\n' > replay.txt
arclet sim jumper --display mono --buttons core --frames 45 --input replay.txt --snap 21,45 --out shots
```

| Options | Use |
| --- | --- |
| `--display mono\|color`, `--buttons full\|core`, `--lang uk\|en` | Test the display, controller profile and UI language. |
| `--frames N`, `--snap N[,N...]`, `--out DIR` | Stop after a given number of frames and save selected frames to a directory. |
| `--input FILE`, `--record FILE` | Replay frame-numbered button changes or record input for a replay. |
| `--window`, `--realtime`, `--scale N` | Interactive SDL2 window, real-time pacing and display scale. |
| `--wav FILE`, `--saves DIR` | Write audio or use a chosen save directory. |
| `--heap-kib N`, `--psram-kib N`, `--hang-timeout SECONDS` | Test memory budgets and limit time waiting for a stalled game. |

After installing the host compiler and zlib, `arclet sim jumper --help` shows these simulator options. Host simulation is not a physical performance measurement.

### Native firmware: `arclet run` and `arclet usb`

```sh
arclet run --profiles
arclet run jumper/build/jumper.arc --profile h1 --test-build --headless
```

First [configure Espressif QEMU and a matching developer factory image](../studio/). `run` accepts a project (build then launch), an existing `.arc` (launch these bytes), or `--installed ID` for an existing library item. Without a game, it opens the emulated system. The default profile is `breadboard-mono`; the other IDs are `breadboard-color`, `h1`, `kodeck-v05` and `esp32`.

- `--test-build` accepts a project or `.arc` in the emulator only. It uses fresh offline flash and does not change the original file. It cannot attach an SD image. Only run trusted games.
- `--headless` disables the emulator's window. Kodeck-only options: `--sd-card IMAGE`, `--battery PERCENT` (0–100, default 80), `--mute`.
- Install the Studio Core USB extra (or `pyserial`) for `arclet run --devices` and `arclet run jumper --port PORT`. Use either `--port` or `--profile`, not both.
- `arclet usb --port PORT --env ENV --profile live` streams frame timings. `--profile on\|off` toggles profiling; use `--screenshot FILE.png` instead of a profiling mode to capture a frame. `--boot` resets the board and requests developer mode. `--elf ELF` resolves allocation sites with the matching firmware ELF (`usb` live mode or `run`). USB diagnostics do not install firmware.

## Developer Console

Create a Developer Console project with the **same game ID** as `game.json`. Sign in on macOS or Linux using the device code printed by the CLI. The session is stored per server in macOS Keychain or Linux Secret Service (needs `secret-tool` and a running keyring). Never share a sign-in code, password or signing key.

```sh
arclet login
arclet inspect jumper/build/jumper.arc --require
arclet upload jumper/build/jumper.arc
arclet logout
```

- `arclet upload PROJECT` rebuilds from source; `arclet upload FILE.arc` sends those exact bytes. The build is **private**. Submission and publication are separate [steps in Developer Console](../publish/).
- `upload --nick NICK` prompts for the account password for a one-off upload instead of using the saved CLI session. It does not replace `login` for project sync.
- `arclet services PROJECT` is **two-way**: it may update `game.json`, local Store media, the remote draft and remote service settings. It does not send source code or publish a listing. Preserve uncommitted edits before syncing. `--watch` repeats the sync; stop with Ctrl+C. Pick `--prefer local` or `--prefer remote` only after reviewing a conflict. The choice applies to the initial sync, not later conflicts in watch mode.
- `login`, `logout`, `upload` and `services` accept `--network URL` for a different server. Use the same origin for sign-in and following commands: an HTTPS origin or HTTP on loopback, not a page path or URL with credentials.

### Multiplayer and cloud tests: `arclet online PROJECT --nick NICK`

The command prompts for your Arclet ID password and launches Studio's host simulator. Use a separate development server for tests; `--development` selects the existing local Compose service at `http://127.0.0.1:8787` rather than starting it. Without that flag it uses production, unless you choose a test server with `--network URL`. With multiple client windows, repeat `--nick` with distinct test accounts.

- `--in-game` lets a game with sessions handle its own rooms. `--host`, `--join CODE`, `--resume` and `--players 2\|3\|4` are for compatible lobbies. Persistent-world games use `--servers`, `--server ID` or `--create-server NAME`.
- `--lag MS`, `--loss PERCENT`, `--cut SECONDS` simulate network conditions; `--stats` reports link stats. `--cloud` syncs saves, even for offline games, and may upload changed saves after a successful run. Use test accounts and saves.

## Environment and common errors

| Setting | Effect |
| --- | --- |
| `ARCLET_HOME` | SDK cache, developer signing keys and persistent QEMU flash. Defaults to `~/.arclet`. Does not move system-keyring credentials. |
| `ARCLET_TOOLCHAIN`, `PLATFORMIO_CORE_DIR` | Explicit Xtensa compiler `bin` directory, or base directory for PlatformIO's installed packages. |
| `ARCLET_SIGN_KEY`, `ARCLET_SIGN_CERT` | Optional local signing key and matching certificate. Otherwise the build uses a local developer key; don't commit it. |
| `ARCLET_QEMU`, `ARCLET_STUDIO_FIRMWARE` | QEMU executable and directory containing the developer images for Studio's board profiles. |
| `ARCLET_NETWORK` | Default server for `arclet services` only; pass `--network` explicitly for other commands. |

| If you see… | Do this |
| --- | --- |
| SDK missing, pin mismatch or SDK not in the catalog | Run `arclet sdk list`. Install the exact `sdk` value from `game.json` with a manager that knows the release, or use the verified archive. Set a missing pin explicitly. |
| SDK archive SHA-256 mismatch, or different content already installed | Re-download from the official tag and verify the digest; don't bypass it. Use a separate `ARCLET_HOME` for a modified SDK. |
| `Missing esp32 compiler` / `Missing esp32s3 compiler` | Point `ARCLET_TOOLCHAIN` at the unified **Xtensa** `bin` directory containing both targets, not the RISC-V toolchain. |
| `Install arclet-studio-core` / missing developer emulator image | Install compatible Studio Core; for QEMU, provide the separately installed executable and correct `studio-<profile>/firmware.factory.bin`. |
| Missing build compatibility, or `min_system` below the verified floor | Rebuild the project with game SDK 0.1.2. Remove a stale lower `min_system` or raise it to the floor reported by the SDK; rerun strict inspection before upload. |
| Upload says to create the project, or sign-in expired | Check the server and the exact Game ID in Developer Console; sign in again on that server if needed. |
| Sync conflict | Compare the local file with the remote draft before choosing a side. Start without `--watch` if you just want to resolve one conflict. |
