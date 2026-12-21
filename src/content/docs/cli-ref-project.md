---
title: "new · build · inspect"
description: "Project IDs, starter templates, output paths and compatibility checks."
---

## arclet new

```text
arclet new DIR [TITLE] [--sdk VERSION] [--sessions]
```

`TITLE` is an optional display title. The default SDK is `%SDK%`. `DIR` must not exist. Its final component becomes the game ID: use 1–27 lowercase letters, digits, underscores or hyphens, starting with a letter or digit. `--sdk VERSION` chooses a different installed SDK. Use `--sessions` for a multiplayer starter.

## arclet build

```text
arclet build [DIR] [--out DIR]
```

Defaults to the current directory. Output is `DIR/build/ID.arc`; use `--out DIR` for another directory. Compiles and signs both native targets; it does not submit, publish or flash.

`arclet build FILE.arcb [--target esp32|esp32s3] [--out DIR]` builds from a source package, as Arclet does after an upload.

## arclet bundle

```text
arclet bundle [DIR] [--out DIR]
```

Packs the sources into `DIR/build/ID-VERSION.arcb` and prints its `source_digest`. This is the package that [`arclet upload`](../cli-ref-console/) sends.

## arclet inspect

```text
arclet inspect FILE.arc [--json] [--require]
```

Reads SDK, minimum OS, ABI, architecture, display and declared capabilities from the file itself. `--json` prints just the report. `--require` fails if the compatibility data or signing envelope is missing or invalid.

For an older package, normal inspection reports compatibility as unknown (`null` in JSON). `--require` checks the upload metadata and signing envelope, not the signer's production trust or whether the game runs on a particular board. See [what the OS and ABI versions mean](../versions/).

[Build guide](../cli-build/)
