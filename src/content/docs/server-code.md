---
title: "Server code"
description: "Let the game's own server decide what is saved in Database and Files."
---

Players can change their copy of a game, so a score or a purchase that matters is decided on the server. Server code is one C++ file of your project. Arclet Network runs it in a sandbox, and it has full access to the game's [Cloud Database](../cloud-database/) and [Cloud Files](../cloud-files/). Collection rules guard players only.

You need **game SDK 0.2.6** or newer; the console needs **Arclet OS 0.2.22** or newer. The compiled server never goes to the consoles: only Arclet Network keeps it.

## A call from the game

1. In `game.json` set `"server": "server/server.cpp"`, add `"cloud-database"` to `requires.features` and allow server code: `"sessions": {"max_players": 4, "player_create": false, "relay": false, "wasm": true}`.
2. In the Developer Console enable Database for the environment and create the private collection `progress` with the rules `{"version": 1, "read": "isOwner"}`: the player reads, only the server writes.
3. Write `server/server.cpp`:

```cpp
#include <arclet/cloud_server.h>

arc::Task finish(arc::Call &call) {
  int points;
  if (!call.read(points) || points < 0 || points > 1000) co_return;  // refused

  arc::Document<128> mine;
  auto got = co_await arc::database.get("progress", "me", mine);
  if (!got && !got.missing()) co_return;
  if (points > mine.integer("best", -1)) mine.set("best", points);
  if (!co_await arc::database.put("progress", "me", mine)) co_return;
  call.reply(int(mine.integer("best")));
}

ARC_SERVER_CALL(call) {
  if (call.is("finish")) return finish(call);
  return {};
}

int arc_event(int, int, int) { return 0; }  // no matches in this game
```

4. In the game, open Database once after the start: a missing document is enough. This names the running build to the server. Then call it:

```cpp
arc::Services server;
// A new nonce of 8–12 characters for each action. Repeat it only to retry the same one.
server.rpc("finish", nonce, &points, sizeof points);
// Each frame: server.poll() until nonzero. 200: the answer is server.value().
```

The SDK's `examples/server-demo` is the complete game.

- `co_await` waits for the answer without blocking anything.
- Without `call.reply(...)` the call is refused with 409, and nothing it wrote is saved. Otherwise all its writes are saved together.
- The input is up to 64 bytes, the answer up to 128. A retry with the same nonce within an hour returns the first answer and saves nothing twice.
- `call.account` is the verified player. Check every value the game sends.

## Database and Files

| Call | What it does |
|---|---|
| `database.get(collection, key, document)` | Reads a JSON object into `arc::Document<N>` |
| `database.put(collection, key, document)` | Writes it, replacing what is there |
| `files.read(...)`, `files.write(...)` | The same for bytes, for example a whole `struct` |
| `erase(collection, key)` | Deletes |
| `list(...)`, `all(...)` | Keys of one player or of all players, up to 100 at a time |

- The result is true on success. Otherwise check `missing()`, `conflict()` or `status`.
- `.at(revision)` writes only over that revision and `.at(0)` only creates. Use it when several players change one object.
- `database.of(account)` picks another player's objects in a private collection. In a call the default is the caller.
- `Document` has `integer`, `number`, `boolean`, `text`, `raw`, `set`, `setRaw`, `remove` and `has`.

## Matches and Runtime

The same calls work in a match and in a [Runtime instance](../matchmaking/#runtime-instances). The game loop never waits for them. Load the world at the start and save it at the end:

```cpp
static struct World { int day; } world;
static bool loaded;

static arc::Task load() {
  auto got = co_await arc::files.read("worlds", "main", &world, sizeof world);
  loaded = got || got.missing();
}
static arc::Task save() { co_await arc::files.write("worlds", "main", &world, sizeof world); }

ARC_SESSION_INIT(unsigned) { load(); return 1; }
int arc_event(int event, int seat, int size) {
  if (!loaded) return 0;  // the world is still loading
  if (event == ARC_FINISH) save();
  return 0;
}
```

Save a long-running world from time to time too. When an instance stops, the server waits up to 3 seconds for the last save. Here nobody is the caller, so a private collection needs `.of(account)`.

## Limits

- A call may take 2 seconds and 50 ms of processor time. A player may make 300 calls a minute in one game.
- A document is up to 4096 bytes, a file up to 8 MiB.
- One module is up to 1 MiB of code and 1 MiB of memory. Global objects need constant initial values.
- Define `ARC_CLOUD_MAILBOX` (8192) before the include for larger documents and `ARC_CLOUD_MEMORY` (32768) for more running tasks.

## Test it

Studio runs the same server code with Local Database and Files: start the game with **Runtime**. Collections and rules come from `studio/database.json` and `studio/storage.json`. Then check it in Development or Testers with a real Arclet ID.
