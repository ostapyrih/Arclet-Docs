---
title: "sdk install · sdk list"
description: "Pinning rules, source selection and hash verification."
---

## arclet sdk install

```text
arclet sdk install [VERSION] [--from SDK_DIR | --commit FULL_SHA | --archive SDK_ZIP]
                   [--archive-sha256 ZIP_HASH] [--sha256 PAYLOAD_HASH]
```

Outside a project, `sdk install` and `new` both default to SDK **%SDK%**. Inside a folder with a `game.json`, `sdk install` without a version reads that file's exact SDK pin. An explicit version installs that SDK beside the others; it does not change the local project's pin. `arclet build` uses the existing pin and never downloads the SDK on your behalf.

Use `arclet sdk install VERSION` to download that exact version from the manager's published catalog with checksum verification. If it is not in the catalog, use a newer manager or one trusted source:

| Source | Command |
| --- | --- |
| Local checkout | `arclet sdk install VERSION --from SDK_DIR` |
| Exact Git commit | `arclet sdk install VERSION --commit FULL_SHA`. Requires Git and working SSH access to `ostapyrih/Arclet-SDK`; use the full 40-character commit ID, not a branch or tag. |
| Offline ZIP | `arclet sdk install VERSION --archive SDK_ZIP --archive-sha256 ZIP_HASH`. Use the digest from a trusted source. |

The source options are mutually exclusive. `--archive-sha256` hashes the ZIP bytes; `--sha256` checks the normalized SDK payload. Different content cannot replace an already installed SDK of the same version. Use a separate `ARCLET_HOME` for experiments.

`--archive-sha256` requires `--archive`. Success prints the installation path and normalized digest. If `game.json` exists but has no pin, pass an explicit version or fix the manifest.

## arclet sdk list

```text
arclet sdk list
```

Prints one version and installation path per SDK under `$ARCLET_HOME/sdks`. Empty output means no installed versions were found there. It does not list available downloads.

## arclet sdk remove

```text
arclet sdk remove VERSION
```

Deletes one installed version. Games are not changed: one pinned to it needs `arclet sdk install` again. The same is on the manager's **SDK** page in Studio, which also names the recent games that use the version.

[Installation guide](../cli-install/)
