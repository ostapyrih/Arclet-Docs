---
title: "cloud-data · rules · runtime"
description: "Owner commands for Cloud Data access, collection rules and Runtime instances."
---

These commands change a project's online services. Sign in first with [`arclet login`](../cli-ref-console/) as the project owner; they need CLI 0.1.9. Pass `--network URL` to target a server other than production.

## arclet cloud-data

```text
arclet cloud-data {status|enable|disable|apply} [--project ID]
                  [--env development|testers|production] [--kind database|files]
                  [--file FILE] [--network URL]
```

Shows or changes whether games may use Cloud Database (`--kind database`, the default) or Cloud Files (`--kind files`) in one environment. Access is off by default and set separately for each project, service and environment. `apply` reads a JSON file instead of flags:

```json
{"version":1,"project":"my-game","environment":"testers","kind":"files","enabled":true}
```

A game build cannot enable a service. The same switch is in Developer Console → **Services → Cloud Database** or **Cloud Storage**.

## arclet rules

```text
arclet rules {status|export|validate|preview|apply} --project ID
             --env development|testers|production --collection NAME
             [--kind database|files] [--scope private|shared]
             [--file FILE] [--revision N] [--network URL]
```

Manages a collection's access rules as a versioned JSON file, the same rules as the **Rules** tab in Developer Console. `validate` checks a file offline, `preview` shows the change and the current revision, and `apply` needs that revision (`0` for a collection without explicit rules), so it cannot overwrite a newer edit. Applying rules does not enable the service. [Rules format](https://github.com/ostapyrih/Arclet-Network/blob/main/docs/cloud-data-rules.md).

```sh
arclet rules preview --project my-game --env testers --collection scores --scope shared --file scores.rules.json
arclet rules apply --project my-game --env testers --collection scores --scope shared --file scores.rules.json --revision 0
```

## arclet runtime

```text
arclet runtime --project ID [--network URL] list
arclet runtime --project ID configure TEMPLATE --version VERSION --seats N
               [--limit N] [--idle-seconds S] [--allow-players]
               [--on-demand] [--always-on]
arclet runtime --project ID start TEMPLATE KEY
arclet runtime --project ID {stop|restart|events} INSTANCE_ID
arclet runtime --project ID retire --yes INSTANCE_ID
```

Registers and controls [Runtime instances](../matchmaking/#runtime-instances). `configure` pins a registered WASM build version and its seats; `--allow-players` lets signed-in players join, `--on-demand` lets the game start missing keys, `--always-on` keeps instances running without players. A template can change only while none of its instances run. `stop` and `restart` disconnect players; `retire` removes a stopped registration and frees its key, not any game data. Put `--` before a key that starts with `-`:

```sh
arclet runtime --project my-game start overworld -- '-128:-128'
```
