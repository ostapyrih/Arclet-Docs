---
title: "login · projects · upload · services · logout"
description: "Authentication, private builds and two-way synchronization."
---

## arclet login · arclet logout

```text
arclet login [--network URL]
arclet logout [--network URL]
```

Sign in using the device code printed by the CLI. The session is stored per server in Windows Credential Manager, macOS Keychain or Linux Secret Service (needs `secret-tool` and a running keyring). Never share a sign-in code, password or signing key.

`login`, `logout`, `projects`, `upload` and `services` accept `--network URL` for a different server. Use the same origin for sign-in and following commands: an HTTPS origin or HTTP on loopback, not a page path or URL with credentials.

`logout` revokes the stored token for that origin and deletes it from the keyring on success.

## arclet projects

```text
arclet projects [list] [--network URL]
arclet projects create|show [DIRECTORY] [--network URL]
arclet projects link [DIRECTORY] --to GAME_ID [--network URL]
```

- `list` (default) shows the projects of your Arclet ID, with the state of the last review.
- `create` makes the project of the game in `DIRECTORY` (default: the current one) with the ID, names and descriptions from its `game.json`. Repeating it changes nothing. An ID taken by another account is refused.
- `link --to GAME_ID` makes the game in `DIRECTORY` that of a project you already have: `game.json` takes its ID.
- `show` prints the project on the server: uploaded versions and reviews with their comments.

## arclet upload

```text
arclet upload [SOURCE] [--no-wait] [--rebuild] [--submit] [--nick NICK] [--network URL]
```

- `SOURCE` is a project directory (default: the current one) or an `.arcb` from `arclet bundle`. A finished `.arc` is refused.
- The command waits for every target and ends with an error if one was not built. `--no-wait` returns after sending.
- Sending the same sources again shows the current state. Other sources under the same version are refused.
- `--rebuild` builds failed targets of this version once more.
- `--submit` sends the version to review with the saved Store listing once every target is built. If a category or screenshots are missing, the command says so.
- Until then the builds are **private**. A reviewer approves and publishes in [Developer Console](../publish/).
- `upload --nick NICK` prompts for the account password for a one-off upload instead of using the saved CLI session. It does not replace `login` for project sync.

## arclet services

```text
arclet services PROJECT [--network URL] [--compare | --watch] [--prefer local|remote]
```

`arclet services PROJECT` is **two-way**: it may update `game.json`, local Store media, the remote draft and remote service settings. It does not send source code or publish a listing. Preserve uncommitted edits before syncing. `--compare` only shows what a sync would send, take or has in conflict, and changes nothing. `--watch` repeats the sync; stop with Ctrl+C. Pick `--prefer local` or `--prefer remote` only after reviewing a conflict. The choice applies to the initial sync, not later conflicts in watch mode.

[Private upload guide](../cli-ship/)
