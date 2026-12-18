---
title: "Install the toolchain"
description: "Install the CLI and a pinned SDK with or without a network connection."
---

Use a new folder on Linux or macOS with Python 3.10+, curl, a host C++17 compiler and zlib development headers. No board, account or graphical editor required.

## From releases

Choose **one** installation method. For a connected development machine, use these matching packages. Studio Core is optional unless you need simulation, QEMU, USB or online tests.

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

```sh
arclet sdk install %SDK%
arclet sdk list
```

Look for game SDK `%SDK%`. The SDK manager is a separate Python package, version `%SDK_MANAGER%`. The manager checks the release ZIP before installation.

## Install offline

On a connected machine download the matching files and verify each against its release's `SHA256SUMS`. Transfer them in a `wheelhouse/` directory; install Python and the [native compilers](../start/) separately.

- [SDK Manager %SDK_TAG%](https://github.com/ostapyrih/Arclet-SDK/releases/tag/%SDK_TAG%): `arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl` and `arclet-sdk-%SDK%.zip`
- [CLI v%CLI%](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v%CLI%): `arclet_cli-%CLI%-py3-none-any.whl`
- [Studio Core v%STUDIO%](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v%STUDIO%), optional: `arclet_studio_core-%STUDIO%-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==%SDK_MANAGER% arclet-cli==%CLI% arclet-studio-core==%STUDIO%
arclet sdk install %SDK% --archive wheelhouse/arclet-sdk-%SDK%.zip --archive-sha256 %SDK_ZIP_SHA256%
arclet sdk list
```

Leave out `arclet-studio-core==%STUDIO%` and its wheel on build-only machines.

## Install from source tags

In a fresh folder and activated virtual environment, clone the matching tags. Do not assume a checkout of `main` contains the same payload as the release.

```sh
git clone --depth 1 --branch %SDK_TAG% https://github.com/ostapyrih/Arclet-SDK.git
git clone --depth 1 --branch v%CLI% https://github.com/ostapyrih/Arclet-CLI.git
git clone --depth 1 --branch v%STUDIO% https://github.com/ostapyrih/Arclet-Studio.git
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install %SDK% --from ./Arclet-SDK
```

## Check both compiler targets

Separately, extract the **unified Xtensa** toolchain for your host from [Espressif releases](https://github.com/espressif/crosstool-NG/releases) (tested: 15.2.0+20251204). Choose the Xtensa ESP ELF archive, not RISC-V. If PlatformIO already installed it, use the default path below; otherwise change it to the absolute path of the extracted `bin` folder.

```sh
export ARCLET_TOOLCHAIN="${PLATFORMIO_CORE_DIR:-$HOME/.platformio}/packages/toolchain-xtensa-esp-elf/bin"
for chip in esp32 esp32s3; do
  for cc in gcc g++; do
    "$ARCLET_TOOLCHAIN/xtensa-$chip-elf-$cc" --version
  done
done
```

[SDK options](../cli-ref-sdk/) · [Create and build](../cli-build/)
