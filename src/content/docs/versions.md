---
title: "Versions & compatibility"
description: "Know what to update and what to pin."
---

| Component | Baseline | Where to check |
|---|---|---|
| CLI | %CLI% | `arclet --version` |
| SDK Manager | %SDK_MANAGER% | `python -m pip list` |
| Game SDK for new builds | %SDK% (uploads accept 0.1.6–0.1.12) | `game.json` → `sdk`; `arclet sdk list` |
| Studio Core (optional) | %STUDIO% | `python -m pip list` |
| First release of Game UI and the `image` converter | [SDK 0.1.2](../ui/) | 0.1.1 payload was not published |
| Native ABI | 0.3 (SDK 0.1.11 and 0.1.12) | `SystemApi` contract |
| Arclet OS | [%OS%](https://github.com/ostapyrih/Arclet/releases/tag/v%OS%) | Device firmware; `system_version()` |
| Game release | Your choice | `game.json` → `version`; increase for each release |

## Who owns the code?

The [SDK](https://github.com/ostapyrih/Arclet-SDK) supplies headers, build tools and game-side helpers. [Arclet OS](https://github.com/ostapyrih/Arclet/tree/v%OS%) implements system calls and loads the package. Updating the CLI does not upgrade the game SDK, console or an already built game. Rebuild to ship changes to game-side code.

Target **ABI 0.3** (game SDK %SDK%) for OS %OS%. Until 1.0 the [loader](https://github.com/ostapyrih/Arclet/blob/v%OS%/os/kernel/native_abi.h) runs only packages built for its exact ABI: Arclet OS 0.1.54 and newer run ABI 0.3 (SDK 0.1.11 and 0.1.12), so games built with an older SDK must be rebuilt; OS 0.1.52–0.1.53 runs ABI 0.2 (SDK 0.1.10) and OS 0.1.36–0.1.51 ABI 0.1 (SDK 0.1.6–0.1.9). Build 3D games with SDK 0.1.12: SDK 0.1.11 refuses to pack them. Check the target and display separately. The SDK calculates the OS floor from the package:

| The game uses | Lowest Arclet OS | Lowest game SDK |
|---|---|---|
| Basic native starter | 0.1.36 | 0.1.6 |
| [Frame API](../sdk-ref-graphics/#images) (every SDK 0.1.10 game) | 0.1.52 | 0.1.10 |
| ABI 0.3 (every SDK 0.1.11 or newer game) | 0.1.54 | 0.1.11 |
| [3D](../3d/), with a 3D driver installed | 0.1.54 | 0.1.12 |
| [Cloud Database](../cloud-database/) | 0.1.43 | 0.1.6 |
| [Cloud Files](../cloud-files/) | 0.1.48 | 0.1.7 |
| [Matchmaking](../matchmaking/) | 0.1.50 | 0.1.8 |
| [Runtime instances](../matchmaking/#runtime-instances) | 0.1.50; works on consoles from 0.1.51 | 0.1.8 |

The optional `min_system` in `game.json` may raise that requirement, not lower it. This is separate from the ABI. Existing projects keep their SDK pins until you change them. For a new Store upload, [use SDK %SDK% and rebuild](../publish/).

[Arclet Network](https://github.com/ostapyrih/Arclet-Network) manages identity, projects, private builds, reviews and online services. The [Store](https://github.com/ostapyrih/Arclet-Store) distributes the published catalog. Neither is required to iterate locally. Board designs live in [Arclet Hardware](https://github.com/ostapyrih/Arclet-Hardware), work in progress, open under CC BY-SA 4.0.

Test online services on the current OS release. The package metadata floor does not imply older firmware contains later fixes.
