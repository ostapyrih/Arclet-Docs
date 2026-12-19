---
title: "Publish to the Store"
description: "Upload a private build, invite testers and submit a listing."
---

## 1. Upload privately

Create a project in [Developer Console](https://arclet.ostapyrih.com/developer/) with the exact `id` in `game.json`. If `jumper` is taken, choose a unique ID, update your local manifest and rebuild. Upload the resulting `.arc` under **Builds** or authorize the CLI in your browser and upload from source:

```sh
arclet login
arclet upload jumper
```

A directory upload rebuilds. To send the exact reviewed artifact instead, use `arclet upload jumper/build/jumper.arc` for the unrenamed starter. Do not upload both. Confirm the private version under Builds. This has not published the game.

### Compatibility for new builds

Build details show **System version**, **SDK version**, **Display**, **Required capabilities** and **Optional capabilities**. Use `requires` for hardware or features the game needs, and `uses` for enhancements it can run without. The native ABI is a separate firmware contract.

The server checks compatibility metadata before saving a new upload. New uploads accept game SDK 0.1.6–0.1.12; Arclet OS 0.1.54 and newer run only SDK 0.1.11 and 0.1.12 builds. For a new project use the current one: run `arclet sdk install %SDK%`, set `"sdk": "%SDK%"` in `game.json`, then build and upload the new package. The SDK computes the OS floor; [`min_system`](../versions/) can only raise it. This does not change existing signed builds or published listings.

## 2. Test and prepare the listing

Invite players under **Testers** for private builds. For a one-time offline **Test build** on your own console, use only trusted native code up to 2 MiB. Compare the first 12 SHA-512 characters and confirm within 30 minutes. Saves are temporary. For a live Cloud Database test, launch the signed build through Testers.

In **Store listing**, fill in the English title and description. Ukrainian is optional. Choose a category, add 2–6 distinct gameplay screenshots, then save. Use PNG/JPEG up to 1 MiB per file. Check the square icon and wide cover separately.

## 3. Submit the right change

**First release or new code:** the owner submits a private build from **Builds** with its listing. Each replacement needs a higher game version. Wait for review, address any comments and verify the live Store version after publication. Approval and publication are separate states.

**Published game, text or media only:** save actual differences under **Store listing** and select **Submit listing for review**. No new build is necessary. A reviewer publishes the approved listing separately. If no changes are saved or a review is open, do not upload another binary to force submission.

After launch, inspect **Analytics** for downloads and activity. Use **Services** for online configuration and usage.

[Cloud Database: setup, environments and a console write/read test](../cloud-database/). · [Cloud Files](../cloud-files/) · [Matchmaking & Runtime instances](../matchmaking/)
