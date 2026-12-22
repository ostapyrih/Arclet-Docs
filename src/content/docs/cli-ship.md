---
title: "Upload a game"
description: "Send the sources and follow the build for every console."
---

Sign in using the device code printed by the CLI. The session is stored per server in Windows Credential Manager, macOS Keychain or Linux Secret Service (needs `secret-tool` and a running keyring). Never share a sign-in code, password or signing key.

## Send the sources

```sh
arclet login
arclet projects create jumper
arclet upload jumper
```

[`projects create`](../cli-ref-console/#arclet-projects) is needed once: it takes the game ID in `game.json` for your account. `upload` packs the project into one `.arcb`, sends it and waits while Arclet builds it for each console:

```text
Uploaded jumper 1.0.0, sources 3f9c1a7be204
https://arclet.ostapyrih.com/developer/games/jumper/?view=builds
  esp32: built, 5800 bytes, 8d1e02c4b7aa
  esp32s3: built, 5868 bytes, 51f0be93d6c1
```

Ctrl+C stops only the waiting. Run the same command again to see the state: the same sources never make a second release. A failed target prints the compiler output and the command ends with an error.

## Look inside the package first

```sh
arclet bundle jumper
arclet build jumper/build/jumper-1.0.0.arcb --target esp32s3
arclet upload jumper/build/jumper-1.0.0.arcb
```

`bundle` prints the `source_digest` that names the release. The package holds `game.json`, the sources, assets, libraries and licences, but never `build/` or local Studio data. The same project always gives the same digest.

The builds remain private until you [submit and publish](../publish/). Use `arclet logout` on a shared machine. You do not need `services` to upload a game.

[Sign-in, upload and sync options](../cli-ref-console/)
