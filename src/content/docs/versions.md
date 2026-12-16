---
title: "Versions & compatibility"
description: "Know what to update and what to pin."
---

| Component | Baseline | Where to check |
|---|---|---|
| CLI, SDK manager, Studio Core | 0.1.1 | `arclet --version` and `python -m pip list` |
| Released game SDK | 0.1.0 | `game.json` → `sdk`; `arclet sdk list` |
| Game UI preview | 0.1.1 payload | [Pinned source](../ui/), not the manager wheel |
| Native ABI | 0.1 | `SystemApi` contract |
| Arclet OS | [0.1.37](https://github.com/ostapyrih/Arclet/releases/tag/v0.1.37) | Device firmware; `system_version()` |
| Game release | Your choice | `game.json` → `version`; increase for each release |

## Who owns the code?

The [SDK](https://github.com/ostapyrih/Arclet-SDK) supplies headers, build tools and game-side helpers. [Arclet OS](https://github.com/ostapyrih/Arclet/tree/v0.1.37) implements system calls and loads the package. Updating the CLI does not upgrade the game SDK, console or an already built game. Rebuild to ship changes to game-side code.

Target **ABI 0.1** for OS 0.1.37. The [loader policy](https://github.com/ostapyrih/Arclet/blob/v0.1.37/os/kernel/native_abi.h) starts at minor 1, excludes experimental 0.0 and rejects newer minors than the runtime supports. Check the target and display separately. Declare the minimum OS in `game.json` (`min_system`); a missing value in an older listing does not prove compatibility. A wheel version is not a firmware requirement.

[Arclet Network](https://github.com/ostapyrih/Arclet-Network) manages identity, projects, private builds, reviews and online services. The [Store](https://github.com/ostapyrih/Arclet-Store) distributes the published catalog. Neither is required to iterate locally.
