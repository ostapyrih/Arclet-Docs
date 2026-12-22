---
title: "Matchmaking & Runtime instances"
description: "Put players in a queue or on a long-running server instance."
---

Both services build on **Sessions**. They need **game SDK 0.1.8 or newer**, **CLI 0.1.9** for the owner commands and **Arclet OS 0.1.50** or newer on the console; Runtime instances work on consoles from **0.1.51**. Studio Core 0.1.4 runs both without a console through [`arclet online`](../cli-ref-online/).

Use SDK 0.1.9 or newer to build the current `game.json` policy below. Declare a Sessions policy in `game.json`; the build fails without one. Using either API raises the package floor to OS 0.1.50, which the build report shows; for a game that uses Runtime instances, set `"min_system": "0.1.51"`. Games that only use Sessions keep their floor.

```json
"sessions": {"max_players": 4, "player_create": true, "relay": true, "wasm": false}
```

For an ordinary room, the game chooses 1–32 players on each [`Sessions::create`](../sdk-ref-sessions/) call. The signed `max_players` sets the roster size of a new automatic queue and caps Runtime template seats; it does not cap ordinary rooms.

## Automatic matchmaking

Players join a queue for your build. When a full roster is waiting, the server opens a private session and starts it once everyone has connected over UDP. There is one queue per game version in each deployment. Development and Production are separate. There are no parties, ranks or ping-based selection.

1. Upload and register a signed Sessions build with at least two players in `sessions.max_players` and an available transport.
2. In Developer Console → **Services → Matchmaking**, select the build if there is more than one, then turn on **Accept new searches**. The switch takes effect immediately; there is no separate Save button.
3. In the game, use `arc::Matchmaking` from `<arclet/matchmaking.h>`:

```cpp
arc::Matchmaking queue;
queue.join();                    // start searching
// Each frame:
if (queue.busy() && queue.poll() == 200) {
  if (queue.result.state == ARC_QUEUE_ASSIGNED) { /* play in session queue.result.code */ }
  else if (queue.result.state == ARC_QUEUE_WAITING) { /* call queue.refresh() in ~2 s */ }
  else { /* cancelled, disabled, expired or ended: offer a new search */ }
}
```

A new queue uses `sessions.max_players` from the signed build. It uses WASM if the build permits it and its module is registered, otherwise Relay if permitted. The Console cannot override either value. Turning an existing queue off or on keeps its stored roster size and transport. Turning it off stops new searches and tells waiting players to stop on their next poll; it does not end assigned matches.

Call `refresh()` about every two seconds while waiting; a search expires after 45 seconds without a refresh and after ten minutes in total. `cancel()` stops a search that has not been assigned. After assignment, use the normal Sessions calls; for a lost connection, `Sessions::resume` with the session code. A roster that does not connect within 25 seconds ends. Matchmaking, Sessions, Services and Runtime instances share one request channel: start one request at a time.

Do not trust a client to report results. Decide rewards and rankings in the game's [server code](../server-code/), keyed by match.

## Runtime instances

A Runtime instance is a long-running WASM server for a key you choose, such as `overworld` / `-128:-128`. It keeps running while players come and go, can sleep when empty and wakes on the next request. Its memory is lost when it stops: load and save the world in Database or Files from its [server code](../server-code/#matches-and-runtime).

1. Register a template under **Services → Runtime → Templates** or with [`arclet runtime configure`](../cli-ref-services/): the build version, seats, active instance limit, who may join and whether missing keys start on request.
2. In the game, use `arc::RuntimeInstances` from `<arclet/runtime_instances.h>`:

```cpp
arc::RuntimeInstances runtime;
runtime.join("overworld", "-128:-128");     // poll() until 200
// While still connected, before crossing into the next area:
runtime.prepare("overworld", "-127:-128");  // poll() until 200
runtime.transfer("overworld", "-127:-128"); // poll() until 200
```

`poll()` returns 0 while waiting, 200 when ready, -1 on a transport failure and an HTTP status otherwise: 403 denied, 409 stopped, full or incompatible, 429 over quota, 503 retry later. `prepare` does not reserve a seat. During `transfer` the old connection stays until the new instance accepts the player, and `activeCode()` changes only then.

On the server side, `<arclet/runtime_server.h>` adds `ARC_INSTANCE_KEY` to accept or refuse a key before `arc_init`, and `ARC_INSTANCE_TRANSFER_ALLOWED`, required to let a player leave for a given destination. The existing `ARC_SESSION_ACCEPT` still decides admission.

The [Network guide](https://github.com/ostapyrih/Arclet-Network/blob/main/docs/runtime-instances.md) lists the full rules for templates, restarts and quotas.
