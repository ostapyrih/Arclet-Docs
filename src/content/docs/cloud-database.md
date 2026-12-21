---
title: "Cloud Database"
description: "Build the SDK example and verify a per-player JSON document on a console."
---

Cloud Database stores JSON objects addressed by collection and key. A key belongs to the current player, project and environment. The game never selects another player’s account or supplies a server URL. **Save Backups** are a separate OS service for the player’s save files; the CLI’s `--cloud` flag controls those backups, not Database access. Binary files use the separate [Cloud Files](../cloud-files/) service.

## Run the SDK example in Testers

Use **game SDK 0.1.6** or newer (this walkthrough uses %SDK%), **CLI %CLI%** and **Arclet OS 0.1.46** or newer. A compatible build report alone does not prove that the game has access to a collection.

1. In [Developer Console](https://arclet.ostapyrih.com/developer/), open your project → **Services → Cloud Database**. Select **Testers**, enable Database and create a private collection named `diagnostics`. Use a console connected to Wi-Fi with its active profile linked to Arclet ID.
2. With the [native toolchain installed](../start/), copy the example to your own working directory:

   ```sh
   arclet sdk install %SDK%
   cp -R "${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk/examples/database-demo" ./database-demo
   ```

3. In the copy’s `game.json`, change `id` to your project ID. Keep `"sdk": "%SDK%"` and `"cloud-database"` under `requires.features`. If you already uploaded this version, increment the game version. Then build:

   ```sh
   arclet build ./database-demo
   ```

4. Send the sources with `arclet upload`, share the signed build from **Builds** in **Testers**, then send it to the linked console. Launch from the Testers invitation, not from an unsigned local copy.
5. Press **A** in the game. It reads `diagnostics/device-demo`, creates it if missing or updates it at its current revision, then reads it back and compares the payload and revision. **Database OK** means the round trip passed. Run it again to exercise the update path. **B** cancels the caller’s request, not a write already committed.

## Which data will the game see?

| Launch | Database behavior |
|---|---|
| USB development session | A local game started over the one-boot USB flag on supported standard firmware uses Development after the server verifies the exact uploaded build and linked project owner. The Studio host simulator stays offline for Database. The multiplayer `--development` flag does not affect Database. |
| Testers | A signed build launched for an assigned Testers job uses the private Testers environment. Enable the collection here even if Production is already configured. |
| Store / Production | A matching published, Store-signed package uses Production. Enable Database and create its collection separately. Testers documents are not promoted to Store; a failed check never falls back to another environment. |

The OS and Arclet Network resolve the environment from the launch. No game-side mode switch, embedded credential or second server is required.

## Test a local build in Development

Any project owner can use Development. Open **Services → Cloud Database → Development**, enable Database and create the `diagnostics` collection there. Link the console’s active Arclet ID profile to the project owner. Send the example above with `arclet upload .` and download the build for your board from **Builds**. Run those exact bytes on a physical console running standard Arclet OS 0.1.46 or later. The USB runner from the matching Arclet OS checkout resets the console and sends `--arclet-dev` automatically:

```sh
./arclet run /path/to/database-demo.arc --port /dev/cu.usbserial-0001
```

Use your own port from `./arclet run --devices`. The runner supplies your usual public developer key for this launch only; for a different key, use `--local-key /path/to/key.pub`. The game runs once without replacing an installed Store package or its saves. A verified Store-signed package still uses Production. Press **A**; **Database OK** confirms a round trip in Development. Check the document count under Development, not Testers or Store.

## Use it in your game

Include `<arclet/database.h>` and keep one `arc::Database` instance. [The runnable example](https://github.com/ostapyrih/Arclet-SDK/tree/%SDK_TAG%/sdk/examples/database-demo) includes the complete frame loop, error handling and reads in chunks. Its write call is:

```cpp
// kObject is a JSON object in a const char array. prior is the last revision, or 0 to create.
int32_t result = db.put(kCollection, kKey, 1, prior, kObject, sizeof kObject - 1);
```

- `available()` checks whether this launch exposes Database. If false, no request has been sent. Check the firmware, capability, active linked profile and launch type before retrying.
- `get`, `put` and `erase` start one operation. A return value of **0 means accepted locally**, not written. Call `poll()` once per frame: 0 is pending, 200 is a read, 204 is a completed mutation. Negative codes are local errors, not server HTTP statuses.
- After 200, read chunks with `read(buffer, capacity)` until `busy()` is false. Use `result.revision` for the next update. A 404 means the key is missing; a 409 means the revision no longer matches. On conflict, read again and decide how to reconcile rather than overwriting blindly.
- A document must be a JSON **object** of at most 4,096 bytes. Collection names and keys are 1–48 ASCII letters, digits, hyphens or underscores. JSON formatting can change in storage; compare values, not whitespace.
