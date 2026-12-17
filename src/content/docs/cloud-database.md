---
title: "Cloud Database"
description: "Build the SDK 0.1.6 example and verify a per-player JSON document on a console."
---

Cloud Database stores JSON objects addressed by collection and key. A key belongs to the current player, project and environment. The game never selects another player’s account or supplies a server URL. **Save Backups** are a separate OS service for the player’s save files; the CLI’s `--cloud` flag controls those backups, not Database access. **Cloud Files** is not available in this release.

## Run the SDK example in Testers

Use **game SDK 0.1.6**, **CLI 0.1.5** and **Arclet OS 0.1.44** for this walkthrough. A compatible build report alone does not prove that the game has access to a collection.

1. In [Developer Console](https://arclet.ostapyrih.com/developer/), open your project → **Services → Cloud Data**. Select **Testers**, enable Database and create a private collection named `diagnostics`. Use a console connected to Wi-Fi with its active profile linked to Arclet ID.
2. With the [native toolchain installed](../start/), copy the example to your own working directory:

   ```sh
   arclet sdk install 0.1.6
   cp -R "${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.6/sdk/examples/database-demo" ./database-demo
   ```

3. In the copy’s `game.json`, change `id` to your project ID. Keep `"sdk": "0.1.6"` and `"cloud-database"` under `requires.features`. If you already uploaded this version, increment the game version. Then build:

   ```sh
   arclet build ./database-demo
   ```

4. Upload the resulting `.arc` to the project’s **Builds**, share that signed build in **Testers**, then send it to the linked console. Launch from the Testers invitation, not from an unsigned local copy.
5. Press **A** in the game. It reads `diagnostics/device-demo`, creates it if missing or updates it at its current revision, then reads it back and compares the payload and revision. **Database OK** means the round trip passed. Run it again to exercise the update path. **B** cancels the caller’s request, not a write already committed.

## Which data will the game see?

| Launch | Database behavior |
|---|---|
| Development / local simulator | An ordinary local build has no signed Testers job or Store publication. Studio’s host simulator does not connect the game to live Cloud Database in this release. `--development` for multiplayer is not a Database grant. Use Testers for the hardware walkthrough above. |
| Testers | A signed build launched for an assigned Testers job uses the private Testers environment. Enable the collection here even if Production is already configured. |
| Store / Production | A matching published, Store-signed package uses Production. Enable Database and create its collection separately. Testers documents are not promoted to Store; a failed check never falls back to another environment. |

The OS and Arclet Network resolve the environment from the launch. No game-side mode switch, embedded credential or second server is required.

## Use it in your game

Include `<arclet/database.h>` and keep one `arc::Database` instance. [The runnable example](https://github.com/ostapyrih/Arclet-SDK/tree/v0.1.6/sdk/examples/database-demo) includes the complete frame loop, error handling and reads in chunks. Its write call is:

```cpp
// kObject is a JSON object in a const char array. prior is the last revision, or 0 to create.
int32_t result = db.put(kCollection, kKey, 1, prior, kObject, sizeof kObject - 1);
```

- `available()` checks whether this launch exposes Database. If false, no request has been sent. Check the firmware, capability, active linked profile and launch type before retrying.
- `get`, `put` and `erase` start one operation. A return value of **0 means accepted locally**, not written. Call `poll()` once per frame: 0 is pending, 200 is a read, 204 is a completed mutation. Negative codes are local errors, not server HTTP statuses.
- After 200, read chunks with `read(buffer, capacity)` until `busy()` is false. Use `result.revision` for the next update. A 404 means the key is missing; a 409 means the revision no longer matches. On conflict, read again and decide how to reconcile rather than overwriting blindly.
- A document must be a JSON **object** of at most 4,096 bytes. Collection names and keys are 1–48 ASCII letters, digits, hyphens or underscores. JSON formatting can change in storage; compare values, not whitespace.
