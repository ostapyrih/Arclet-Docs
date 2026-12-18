---
title: "online · Multiplayer"
description: "Multiplayer modes, test accounts and network simulation."
---

```text
arclet online PROJECT --nick NICK [--nick OTHER...] [--cloud] [--development]
              [--network URL] [--lag MS] [--loss PERCENT] [--cut SECONDS] [--stats]
              [--in-game]
```

The command prompts for your Arclet ID password and launches Studio's host simulator. Use a separate development server for tests; `--development` selects the existing local Compose service at `http://127.0.0.1:8787` rather than starting it. Without that flag it uses production, unless you choose a test server with `--network URL`. With multiple client windows, repeat `--nick` with distinct test accounts.

Use 1–32 unique names (case-insensitive), each 3–20 ASCII letters, digits or underscores. `--development` overrides `--network`. Use HTTPS for custom servers.

Use `--in-game` to let the game create or join its own multiplayer Session. With Studio Core 0.1.4 this also covers SDK 0.1.8 [matchmaking and Runtime instances](../matchmaking/).

## Network conditions and Save Backups

`--lag MS`, `--loss PERCENT`, `--cut SECONDS` simulate network conditions; `--stats` reports link stats. `--cloud` syncs OS Save Backups, even for offline games, and may upload changed saves after a successful run. This does not enable Cloud Data or grant access to Database or File Storage. Use test accounts and saves.

Inbound UDP delay: 0–5000 ms. Loss: 0–100%. Disconnect after 0–86400 seconds. All three default to 0 (off).

[Cloud Database: setup, environments and a console write/read test](../cloud-database/).
