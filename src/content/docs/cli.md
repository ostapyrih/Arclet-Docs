---
title: "Arclet CLI"
description: "Guides by task and reference by command."
---

These pages cover **Arclet CLI %CLI%** with **SDK Manager %SDK_MANAGER%**, **game SDK %SDK%** and optional **Studio Core %STUDIO%**. [Start with your first game](../start/) if you still need Python or the compilers. You can use the CLI in the VS Code terminal without a firmware checkout.

## Guides

- <span id="install-offline"></span><span id="install-from-source-tags"></span>[Install the toolchain](../cli-install/) · Releases, offline ZIP or source tags
- <span id="build-and-check-a-game"></span>[Build your first package](../cli-build/) · Create a game and check the .arc
- <span id="simulate-emulate-or-use-usb"></span>[Replay a test](../cli-test/) · Capture Mono and Color, then test firmware
- [Upload a private build](../cli-ship/) · Check what you send to Developer Console

## Command reference

- <span id="install-a-specific-sdk"></span>[`sdk install` · `sdk list`](../cli-ref-sdk/) · SDK sources and checksums
- [`new` · `build` · `inspect`](../cli-ref-project/) · Project and package options
- [`serve --stdio`](../studio/) · Studio Core inspector, profiler and scene commands with CLI 0.2.2 or later
- <span id="sim"></span><span id="host-simulator-arclet-sim-project"></span>[`sim`](../cli-ref-sim/) · Simulator flags and replay format
- <span id="native-firmware-arclet-run-and-arclet-usb"></span>[`run` · `usb`](../cli-ref-run/) · Board profiles and diagnostics
- <span id="developer-console"></span>[`login` · `logout` · `upload` · `services`](../cli-ref-console/) · Accounts, uploads and sync
- <span id="multiplayer-and-cloud-tests-arclet-online-project---nick-nick"></span>[`online`](../cli-ref-online/) · Multiplayer and cloud saves
- [`cloud-data` · `rules` · `runtime`](../cli-ref-services/) · Cloud Data access, collection rules and Runtime instances
- <span id="environment-and-common-errors"></span>[Environment and errors](../cli-ref-environment/) · Paths, overrides and troubleshooting

Use `arclet --version` for the CLI version, `arclet --help` to list commands and `arclet COMMAND --help` for syntax. In the reference, `[ ]` means optional. Do not type the brackets.
