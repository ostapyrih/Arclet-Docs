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
curl -fL "$org/Arclet-SDK/releases/download/v0.1.6/arclet_sdk_manager-0.1.6-py3-none-any.whl" -o wheelhouse/arclet_sdk_manager-0.1.6-py3-none-any.whl
curl -fL "$org/Arclet-CLI/releases/download/v0.1.5/arclet_cli-0.1.5-py3-none-any.whl" -o wheelhouse/arclet_cli-0.1.5-py3-none-any.whl
curl -fL "$org/Arclet-Studio/releases/download/v0.1.3/arclet_studio_core-0.1.3-py3-none-any.whl" -o wheelhouse/arclet_studio_core-0.1.3-py3-none-any.whl
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==0.1.6 arclet-cli==0.1.5 arclet-studio-core==0.1.3
arclet --version
```

```sh
arclet sdk install 0.1.6
arclet sdk list
```

Look for game SDK `0.1.6`. The SDK manager is a separate Python package, version `0.1.6`. The manager checks the release ZIP before installation.

## Install offline

On a connected machine download the matching files and verify each against its release's `SHA256SUMS`. Transfer them in a `wheelhouse/` directory; install Python and the [native compilers](../start/) separately.

- [SDK Manager v0.1.6](https://github.com/ostapyrih/Arclet-SDK/releases/tag/v0.1.6): `arclet_sdk_manager-0.1.6-py3-none-any.whl` and `arclet-sdk-0.1.6.zip`
- [CLI v0.1.5](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v0.1.5): `arclet_cli-0.1.5-py3-none-any.whl`
- [Studio Core v0.1.3](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v0.1.3), optional: `arclet_studio_core-0.1.3-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==0.1.6 arclet-cli==0.1.5 arclet-studio-core==0.1.3
arclet sdk install 0.1.6 --archive wheelhouse/arclet-sdk-0.1.6.zip --archive-sha256 8c12d0d3e6f7f4555db8433bff4d1e799c58032edb7dc73d94dc6412eb72d4ad
arclet sdk list
```

Leave out `arclet-studio-core==0.1.3` and its wheel on build-only machines.

## Install from source tags

In a fresh folder and activated virtual environment, clone the matching tags. Do not assume a checkout of `main` contains the same payload as the release.

```sh
git clone --depth 1 --branch v0.1.6 https://github.com/ostapyrih/Arclet-SDK.git
git clone --depth 1 --branch v0.1.5 https://github.com/ostapyrih/Arclet-CLI.git
git clone --depth 1 --branch v0.1.3 https://github.com/ostapyrih/Arclet-Studio.git
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install 0.1.6 --from ./Arclet-SDK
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
