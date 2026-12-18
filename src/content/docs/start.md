---
title: "Your first game"
description: "Build and simulate Jumper, a native Arclet game."
---

Use a new folder on Linux or macOS with Python 3.10+, curl, a host C++17 compiler and zlib development headers. No board, account or graphical editor required.

## 1. Install the CLI

Download the official wheels for the CLI, SDK manager and Studio Core. The last one adds simulation. For an air-gapped machine, use the [offline guide](../cli-install/).

```sh
python3 -m venv .venv
. .venv/bin/activate
mkdir -p wheelhouse
org=https://github.com/ostapyrih
curl -fL "$org/Arclet-SDK/releases/download/%SDK_TAG%/arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl" -o wheelhouse/arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl
curl -fL "$org/Arclet-CLI/releases/download/v%CLI%/arclet_cli-%CLI%-py3-none-any.whl" -o wheelhouse/arclet_cli-%CLI%-py3-none-any.whl
curl -fL "$org/Arclet-Studio/releases/download/v%STUDIO%/arclet_studio_core-%STUDIO%-py3-none-any.whl" -o wheelhouse/arclet_studio_core-%STUDIO%-py3-none-any.whl
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==%SDK_MANAGER% arclet-cli==%CLI% arclet-studio-core==%STUDIO%
arclet --version
```

## 2. Install the SDK and compiler

```sh
arclet sdk install %SDK%
arclet sdk list
```

Look for game SDK `%SDK%`. The SDK manager is a separate Python package, version `%SDK_MANAGER%`. The manager checks the release ZIP before installation.

Separately, extract the **unified Xtensa** toolchain for your host from [Espressif releases](https://github.com/espressif/crosstool-NG/releases) (tested: 15.2.0+20251204). Choose the Xtensa ESP ELF archive, not RISC-V. If PlatformIO already installed it, use the default path below; otherwise change it to the absolute path of the extracted `bin` folder.

```sh
export ARCLET_TOOLCHAIN="${PLATFORMIO_CORE_DIR:-$HOME/.platformio}/packages/toolchain-xtensa-esp-elf/bin"
for chip in esp32 esp32s3; do
  for cc in gcc g++; do
    "$ARCLET_TOOLCHAIN/xtensa-$chip-elf-$cc" --version
  done
done
```

## 3. Build a native package

```sh
arclet new jumper "Jumper" --sdk %SDK%
arclet build jumper
```

Expect `jumper/build/jumper.arc`. The build report lists **Arclet OS ≥ 0.1.36 · SDK %SDK% · ABI 0.1**. Open `jumper/main.cpp` in your editor. Keep running commands from the parent folder.

## 4. Check both screens

```sh
arclet sim jumper --display mono --buttons core --frames 90 --snap 90 --out shots
arclet sim jumper --display color --frames 90 --snap 90 --out color
```

The host simulator recompiles source, not the package. Compare `frame_00090.png` in each folder with these captures from the unmodified starter on Linux. macOS is supported but was not tested for these captures.

<img class="arclet-shot" src="/Arclet-Docs/mono.png" alt="Jumper · Mono" />

<img class="arclet-shot" src="/Arclet-Docs/color.png" alt="Jumper · Color" />

With SDL2 installed, run `arclet sim jumper --window`. Move with arrows and jump with Z. Try changing `vy = -7` to `vy = -5` and jump again. Rebuild before testing the new package.

[Test the .arc in QEMU](/Arclet-Docs/studio/) · [Publish your game](/Arclet-Docs/publish/)
