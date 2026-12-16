---
title: "Upload a private build"
description: "Send the checked package without publishing it."
---

Create a Developer Console project with the **same game ID** as `game.json`. Sign in on macOS or Linux using the device code printed by the CLI. The session is stored per server in macOS Keychain or Linux Secret Service (needs `secret-tool` and a running keyring). Never share a sign-in code, password or signing key.

## Check the file before upload

```sh
arclet inspect jumper/build/jumper.arc --require --json
```

Check the SDK, minimum OS, displays, required and optional features. Stop on any error. Make sure the file is the same one you tested and its game version is ready to upload.

## Send those bytes

The following example connects to production. Run the upload only after sign-in succeeds. Passing the directory instead would rebuild the package.

```sh
arclet login
arclet upload jumper/build/jumper.arc
```

Open **Developer Console → Projects → Jumper → Builds** and compare the reported version and capabilities. The build remains private until you [submit and publish](../publish/). Use `arclet logout` on a shared machine. You do not need `services` to upload a build.

[Sign-in, upload and sync options](../cli-ref-console/)
