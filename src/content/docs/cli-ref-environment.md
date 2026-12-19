---
title: "Environment and errors"
description: "Paths, configuration and common failures."
---

## Environment variables

| Setting | Effect |
| --- | --- |
| `ARCLET_HOME` | SDK cache, developer signing keys and persistent QEMU flash. Defaults to `~/.arclet`. Does not move system-keyring credentials. |
| `ARCLET_TOOLCHAIN`, `PLATFORMIO_CORE_DIR` | Explicit Xtensa compiler `bin` directory, or base directory for PlatformIO's installed packages. |
| `ARCLET_SIGN_KEY`, `ARCLET_SIGN_CERT` | Optional local signing key and matching certificate. Otherwise the build uses a local developer key; don't commit it. |
| `ARCLET_QEMU`, `ARCLET_STUDIO_FIRMWARE` | QEMU executable and directory containing the developer images for Studio's board profiles. |
| `ARCLET_NETWORK` | Default server for `arclet services` only; pass `--network` explicitly for other commands. |

## Common errors

| If you see… | Do this |
| --- | --- |
| SDK missing, pin mismatch or SDK not in the catalog | Run `arclet sdk list`. Install the exact `sdk` value from `game.json` with a manager that knows the release, or use the verified archive. Set a missing pin explicitly. |
| SDK archive SHA-256 mismatch, or different content already installed | Re-download from the official tag and verify the digest; don't bypass it. Use a separate `ARCLET_HOME` for a modified SDK. |
| `Missing esp32 compiler` / `Missing esp32s3 compiler` | Point `ARCLET_TOOLCHAIN` at the unified **Xtensa** `bin` directory containing both targets, not the RISC-V toolchain. |
| `Install arclet-studio-core` / missing developer emulator image | Install compatible Studio Core; for QEMU, provide the separately installed executable and correct `studio-<profile>/firmware.factory.bin`. |
| Missing build compatibility, or `min_system` below the verified floor | Rebuild the project with game SDK %SDK% (0.1.6–0.1.10 still upload, but run only on Arclet OS 0.1.53 or older). Remove a stale lower `min_system` or raise it to the floor reported by the SDK; rerun strict inspection before upload. |
| Upload says to create the project, or sign-in expired | Check the server and the exact Game ID in Developer Console; sign in again on that server if needed. |
| Sync conflict | Compare the local file with the remote draft before choosing a side. Start without `--watch` if you just want to resolve one conflict. |
