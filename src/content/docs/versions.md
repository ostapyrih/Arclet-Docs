---
title: "Versions & compatibility"
description: "Know what to update and what to pin."
---

| Component | Baseline | Where to check |
|---|---|---|
| CLI | %CLI% | `arclet --version` |
| SDK Manager | %SDK_MANAGER% | `python -m pip list` |
| Game SDK for new builds | %SDK% (uploads accept only 0.2.0) | `game.json` → `sdk`; `arclet sdk list` |
| Studio Core (optional) | %STUDIO% | `python -m pip list` |
| First release of Game UI and the `image` converter | [SDK 0.1.2](../ui/) | 0.1.1 payload was not published |
| Arclet ABI | 1.0 (SDK 0.2.0) | interface tables, package format 1 |
| Arclet OS | [%OS%](https://github.com/ostapyrih/Arclet/releases/tag/v%OS%) | Device firmware; `system_version()` |
| Game release | Your choice | `game.json` → `version`; increase for each release |

## Who owns the code?

The [SDK](https://github.com/ostapyrih/Arclet-SDK) supplies headers, build tools and game-side helpers. [Arclet OS](https://github.com/ostapyrih/Arclet/tree/v%OS%) implements system calls and loads the package. Updating the CLI does not upgrade the game SDK, console or an already built game. Rebuild to ship changes to game-side code.

Target **ABI 1.0** (game SDK %SDK%) for OS %OS%. ABI 1.x only appends: a game built for 1.0 runs on every later 1.x OS, and the [admission rule](https://github.com/ostapyrih/Arclet/blob/v%OS%/os/abi-1.0.md) refuses with a named reason a package whose requirements the console cannot meet. Packages from SDK 0.1.x were pre-release (ABI 0.x) and do not start on OS 0.2.0: rebuild them. The SDK calculates the OS floor from the package:

| The game uses | Lowest Arclet OS | Lowest game SDK |
|---|---|---|
| ABI 1.0 (every SDK 0.2.0 game) | 0.2.0 | 0.2.0 |
| [3D](../3d/), with a 3D driver installed | 0.2.0 | 0.2.0 |
| [Cloud Database](../cloud-database/) | 0.2.0 | 0.2.0 |
| [Cloud Files](../cloud-files/) | 0.2.0 | 0.2.0 |
| [Matchmaking](../matchmaking/) | 0.2.0 | 0.2.0 |
| [Runtime instances](../matchmaking/#runtime-instances) | 0.2.0 | 0.2.0 |

The optional `min_system` in `game.json` may raise that requirement, not lower it. This is separate from the ABI. Existing projects keep their SDK pins until you change them. For a new Store upload, [use SDK %SDK% and rebuild](../publish/).

[Arclet Network](https://github.com/ostapyrih/Arclet-Network) manages identity, projects, private builds, reviews and online services. The [Store](https://github.com/ostapyrih/Arclet-Store) distributes the published catalog. Neither is required to iterate locally. Board designs live in [Arclet Hardware](https://github.com/ostapyrih/Arclet-Hardware), work in progress, open under CC BY-SA 4.0.

Test online services on the current OS release. The package metadata floor does not imply older firmware contains later fixes.
