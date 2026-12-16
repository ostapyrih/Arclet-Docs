---
title: "CLI reference"
description: "Choose an install method and match each command to the right package."
---

Use the [online guide](../start/) for normal installs. The CLI works in the VS Code terminal without a firmware checkout.

## Install offline

On a connected machine download these four assets. Verify each against its release’s `SHA256SUMS`. Transfer a clean `wheelhouse/` directory with them. Install Python and [compilers](../start/) separately.

- [SDK](https://github.com/ostapyrih/Arclet-SDK/releases/tag/v0.1.1): `arclet_sdk_manager-0.1.1-py3-none-any.whl` + `arclet-sdk-0.1.0.zip`
- [CLI](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v0.1.1): `arclet_cli-0.1.1-py3-none-any.whl`
- [Studio Core](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v0.1.1): `arclet_studio_core-0.1.1-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-cli==0.1.1 arclet-studio-core==0.1.1
arclet sdk install 0.1.0 --archive wheelhouse/arclet-sdk-0.1.0.zip --archive-sha256 2a36b2de56c4d5afdd4973f1810704afd3597f33889a7ef0422f9949851b9cbb
arclet sdk list
```

For build-only machines omit the Studio wheel and `arclet-studio-core==0.1.1`. The archive digest above checks ZIP bytes. The separate `--sha256` flag checks normalized SDK content.

## From matching source tags

Alternative in a fresh folder and virtual environment. Pin the source: the default branch can declare a newer SDK.

```sh
for repo in Arclet-SDK Arclet-CLI Arclet-Studio; do
  git clone --depth 1 --branch v0.1.1 "https://github.com/ostapyrih/$repo.git"
done
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install 0.1.0 --from ./Arclet-SDK
```

## Commands by task

| Command | Effect |
|---|---|
| `arclet sdk install` | Read the exact `game.json` pin here. `sdk list` shows installed SDKs. |
| `arclet new jumper --sdk 0.1.0` | Scaffold a game. Use `--sessions` or `--world` for a network template. |
| `arclet build jumper --out dist` | Build and sign locally. No upload. |
| `arclet sim jumper` / `arclet run --profiles` | Host simulation / firmware profiles. Requires Studio Core. |
| `arclet usb --help` / `arclet online --help` | Studio serial tooling / match options. |
| `arclet login` / `arclet logout` | Authorize in a browser / revoke the session. |
| `arclet upload jumper` | Rebuild and upload privately. Pass an existing `.arc` instead to send those exact bytes. |
| `arclet services --help` | Inspect sync options. Sync can update local files or remote settings and draft listings. |
