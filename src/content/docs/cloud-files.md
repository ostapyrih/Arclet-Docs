---
title: "Cloud Files"
description: "Build the SDK files example and verify a per-player file on a console."
---

Cloud Files stores binary files addressed by collection and key, with the same revision checks as [Cloud Database](../cloud-database/). Files and Database collections are separate namespaces: a Database collection cannot hold files and a Files collection cannot hold JSON documents. Neither is related to the OS **Save Backups**.

You need **game SDK 0.1.7** or newer (%SDK% is current), **CLI 0.1.8** or newer and a console running **Arclet OS 0.1.48** or newer. SDK 0.2.0 and earlier limit uploads to **4 KiB**. Streaming in SDK 0.2.1 supports files up to **8 MiB** on compatible firmware.

## Run the SDK example in Testers

1. In [Developer Console](https://arclet.ostapyrih.com/developer/), open your project → **Services → Cloud Storage**. Select **Testers**, enable game access and create a private collection named `diagnostics`. The default rules allow each player to create, read and update their own file. Use a console connected to Wi-Fi with its active profile linked to Arclet ID.
2. Copy the example to your own working directory:

   ```sh
   arclet sdk install %SDK%
   cp -R "${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk/examples/files-demo" ./files-demo
   ```

3. In the copy’s `game.json`, change `id` to your project ID. Keep `"cloud-files"` under `requires.features`. If you already uploaded this version, increment the game version. Then build:

   ```sh
   arclet build ./files-demo
   ```

   The report shows **Arclet OS ≥0.1.48** and `cloud-files` as a required feature.
4. Send the sources with `arclet upload`, then send the build from **Builds** to the linked console with **Test build** or share it in **Testers**.
5. Press **A** in the game. It reads `diagnostics/device-demo`, creates the file if missing or replaces it at its current revision, then reads it back and compares it byte for byte. **Files OK** means the round trip passed. Run it again to exercise the update path. **B** cancels the game’s wait; a write the server already accepted stays written.

The same flow works in **Development** for a build started over USB, and in **Store** for the published package. Enable each environment and create its collection separately.

## Use it in your game

Include `<arclet/files.h>` and keep one `arc::Files` instance. The calls match `arc::Database`:

```cpp
arc::Files files;
// prior is the last revision, or 0 to create the file.
int32_t started = files.put("saves", "slot-1", 1, prior, data, size);
```

- `available()` is false when the firmware, the active profile or the launch type does not allow Files. No request has been sent then.
- `get`, `put` and `erase` start one request; **0 means started**, not written. Call `poll()` once per frame: 0 is pending, 200 is a read, 204 a completed write or delete. Negative values are local errors.
- After 200, call `read(buffer, capacity)` until `busy()` is false. Keep `result.revision` for the next update. 404 means the file is missing; 409 means another write changed it first. Read again and decide, rather than overwriting.
- The OS copies the data before `put` returns. One request runs at a time per game.

### Streaming in SDK 0.2.1

Check for `ARC_FILES_STREAMING` at compile time. The console also needs streaming firmware and enough temporary storage. Older firmware retains the 4 KiB limit.

1. Call `files.beginPut(collection, key, schema, revision, length)` with the full file length. Zero means you can start writing.
2. Supply chunks with `files.write(buffer, count)`. Reuse the buffer after each successful call. Use `cancel()` to abandon a partial upload.
3. After supplying exactly `length` bytes, call `poll()` until completion. To download, call `get`, wait for 200 and consume chunks with `read`.

Project owners can lower the limit with `validate.file.maxBytes`. The [Studio Local check](../studio/) exercises an 8 MiB transfer. Content inspection runs on the server.

## Rules and limits

Each collection has [access rules](https://github.com/ostapyrih/Arclet-Network/blob/main/docs/cloud-data-rules.md) per environment: who may create, read, update and delete, the allowed content types and the maximum file size. Edit them under **Cloud Storage → Rules** or with [`arclet rules --kind files`](../cli-ref-services/). The server accepts files of up to 8 MiB, up to 128 MiB for one player and 2 GiB for a game in each environment. The number of files is not limited.

The project owner can view, upload and delete files under **Cloud Storage → Files**; another player’s private files are not shown to other players.
