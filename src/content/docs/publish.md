---
title: "Publish to the Store"
description: "Upload a private build, invite testers and submit a listing."
---

## 1. Upload the sources

Sign in, create the project on the server and send the sources. The project takes the `id` in `game.json` for your account. If `jumper` is taken, choose a unique ID and update your manifest.

```sh
arclet login
arclet projects create jumper
arclet upload jumper
```

Arclet builds the game for every console and the command prints the result of each target. You can also drop an `.arcb` from `arclet bundle` on the **Builds** page. A finished `.arc` is not accepted: it stays a local build for the simulator and USB.

- The sources stay private. Players only ever get the packages built from them.
- One version has one set of sources. Changed sources need a higher `version` in `game.json`.
- If a target fails, **Builds** shows the compiler output. Fix the game and raise the version, or select **Build again** if the failure was not in your code.

You can also create the project in [Developer Console](https://arclet.ostapyrih.com/developer/). The upload has not published the game.

### Compatibility for new builds

Build details show **System version**, **SDK version**, **Display**, **Required capabilities** and **Optional capabilities**. Use `requires` for hardware or features the game needs, and `uses` for enhancements it can run without.

The game must be pinned to a published SDK (now %SDK%): run `arclet sdk install %SDK%` and set `"sdk": "%SDK%"` in `game.json`. The SDK computes the OS floor; [`min_system`](../versions/) can only raise it.

## 2. Test and prepare the listing

Invite players under **Testers** for private builds. For a one-time offline **Test build** on your own console, use only trusted native code. It must fit in the console's free storage. Compare the first 12 SHA-512 characters and confirm within 30 minutes. Saves are temporary. For a live Cloud Database test, launch the signed build through Testers.

In **Store listing**, fill in the English title and description. Ukrainian is optional. Choose a category, add 2–6 distinct gameplay screenshots, then save. Use PNG/JPEG up to 1 MiB per file. Check the square icon and wide cover separately. To keep all of this next to the sources, set `genre`, `icon`, `cover` and `screenshots` in `game.json` and run [`arclet services jumper`](../cli-ref-console/#arclet-services).

## 3. Submit the right change

**First release or new code:** the owner submits a built version from **Builds**, or with `arclet upload jumper --submit`, together with the saved listing. The review covers every target. Each replacement needs a higher game version. Wait for review, address any comments and verify the live Store version after publication. Approval and publication are separate states.

**Published game, text or media only:** save actual differences under **Store listing** and select **Submit listing for review**. No new build is necessary. A reviewer publishes the approved listing separately. If no changes are saved or a review is open, do not upload another binary to force submission.

After launch, inspect **Analytics** for downloads and activity. Use **Services** for online configuration and usage.

[Cloud Database: setup, environments and a console write/read test](../cloud-database/). · [Cloud Files](../cloud-files/) · [Matchmaking & Runtime instances](../matchmaking/)
