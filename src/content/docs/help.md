---
title: "Troubleshooting"
description: "Locate common installation, rendering and submission problems."
---

## The CLI or SDK is missing

```sh
. .venv/bin/activate
command -v arclet
python -m pip list
arclet sdk list
```

Check the active environment and `ARCLET_HOME`. If the project pin is absent, run `arclet sdk install` inside the game directory. A missing Studio command needs the Core wheel in the same environment.

## A digest or version conflicts

Stop and verify the archive and tag. Do not disable the checksum or replace an installed version in place. Try a fresh `ARCLET_HOME` for experimental source builds; switching also changes which signing keys are used.

## Simulation works but the package fails

Host compilation does not check the two target compilers. Verify all four [compiler commands](../start/) and that `ARCLET_TOOLCHAIN` points to `bin`. If QEMU fails before launch, check `"$ARCLET_QEMU" --version`, shared libraries and the [developer image](../studio/). For a blank Mono screen check `display`, `gfx_begin` and text contrast.

## Submission is unavailable

Verify ownership, the project ID, open review status, published version, category and screenshots. For a listing edit, compare saved content with the published listing before trying a new build.

[Publish your game](/Arclet-Docs/publish/)
