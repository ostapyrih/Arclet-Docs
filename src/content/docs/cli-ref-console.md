---
title: "login · upload · services · logout"
description: "Authentication, private builds and two-way synchronization."
---

## arclet login · arclet logout

```text
arclet login [--network URL]
arclet logout [--network URL]
```

Create a Developer Console project with the **same game ID** as `game.json`. Sign in on macOS or Linux using the device code printed by the CLI. The session is stored per server in macOS Keychain or Linux Secret Service (needs `secret-tool` and a running keyring). Never share a sign-in code, password or signing key.

`login`, `logout`, `upload` and `services` accept `--network URL` for a different server. Use the same origin for sign-in and following commands: an HTTPS origin or HTTP on loopback, not a page path or URL with credentials.

`logout` revokes the stored token for that origin and deletes it from the keyring on success.

## arclet upload

```text
arclet upload SOURCE [--nick NICK] [--network URL]
```

- `arclet upload PROJECT` rebuilds from source; `arclet upload FILE.arc` sends those exact bytes. The build is **private**. Submission and publication are separate [steps in Developer Console](../publish/).
- `upload --nick NICK` prompts for the account password for a one-off upload instead of using the saved CLI session. It does not replace `login` for project sync.

## arclet services

```text
arclet services PROJECT [--network URL] [--watch] [--prefer local|remote]
```

`arclet services PROJECT` is **two-way**: it may update `game.json`, local Store media, the remote draft and remote service settings. It does not send source code or publish a listing. Preserve uncommitted edits before syncing. `--watch` repeats the sync; stop with Ctrl+C. Pick `--prefer local` or `--prefer remote` only after reviewing a conflict. The choice applies to the initial sync, not later conflicts in watch mode.

[Private upload guide](../cli-ship/)
