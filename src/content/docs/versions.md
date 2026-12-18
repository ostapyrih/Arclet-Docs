---
title: "Versions & compatibility"
description: "Know what to update and what to pin."
---

| Component | Baseline | Where to check |
|---|---|---|
| CLI | 0.1.5 | `arclet --version` |
| SDK Manager | 0.1.6 | `python -m pip list` |
| Game SDK for new builds | 0.1.6 | `game.json` → `sdk`; `arclet sdk list` |
| Studio Core (optional) | 0.1.3 | `python -m pip list` |
| First release of Game UI and the `image` converter | [SDK 0.1.2](../ui/) | 0.1.1 payload was not published |
| Native ABI | 0.1 | `SystemApi` contract |
| Arclet OS | [0.1.44](https://github.com/ostapyrih/Arclet/releases/tag/v0.1.44) | Device firmware; `system_version()` |
| Game release | Your choice | `game.json` → `version`; increase for each release |

## Who owns the code?

The [SDK](https://github.com/ostapyrih/Arclet-SDK) supplies headers, build tools and game-side helpers. [Arclet OS](https://github.com/ostapyrih/Arclet/tree/v0.1.44) implements system calls and loads the package. Updating the CLI does not upgrade the game SDK, console or an already built game. Rebuild to ship changes to game-side code.

Target **ABI 0.1** for OS 0.1.44. The [loader policy](https://github.com/ostapyrih/Arclet/blob/v0.1.44/os/kernel/native_abi.h) starts at minor 1, excludes experimental 0.0 and rejects newer minors than the runtime supports. Check the target and display separately. SDK 0.1.6 calculates the OS floor from the package: **0.1.36** for the basic native starter and **0.1.43** for a game using Cloud Database. The optional `min_system` in `game.json` may raise that requirement, not lower it. This is separate from the ABI. Existing projects keep their SDK pins until you change them. For a new Store upload, [use SDK 0.1.6 and rebuild](../publish/).

[Arclet Network](https://github.com/ostapyrih/Arclet-Network) manages identity, projects, private builds, reviews and online services. The [Store](https://github.com/ostapyrih/Arclet-Store) distributes the published catalog. Neither is required to iterate locally. Board designs live in [Arclet Hardware](https://github.com/ostapyrih/Arclet-Hardware), work in progress, open under CC BY-SA 4.0.

[Use OS 0.1.44 to test Cloud Database with SDK 0.1.6](../cloud-database/). The package metadata floor does not imply older firmware contains the read/write fixes.
