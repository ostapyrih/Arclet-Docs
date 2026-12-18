---
title: "Create and build a game"
description: "From an empty directory to a checked native package."
---

[Install the CLI and compilers first.](../cli-install/)

## Create a starter

From an empty workspace, run the following. If you already built Jumper in the quickstart, skip this command. Open `jumper/main.cpp` in your editor and keep the terminal in its parent workspace.

```sh
arclet new jumper "Jumper" --sdk 0.1.8
```

## Build both targets

```sh
arclet build jumper
arclet inspect jumper/build/jumper.arc --require --json
```

Look for `sdk: "0.1.8"`, `min_system: "0.1.36"`, `os_floor: "0.1.36"`, `abi: "0.1"` and both `esp32` and `esp32s3` in `arch`. If a board is missing, verify your toolchain. Check `requires` against the actual buttons and features your game needs. This report does not inspect your gameplay logic.

Rebuild after editing code, assets or [game.json](../sdk/). Keep signing keys private. You now have a local file, not a Store submission.

[Project commands](../cli-ref-project/) · [Test the game](../cli-test/)
