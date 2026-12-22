---
title: "Developer mode"
description: "Put your own games on a console over USB, and leave no trace when you are done."
---

A console runs games from the Store and Test builds you were invited to. Developer mode also lets it take your own games over USB from Studio or the CLI. It needs Arclet OS 0.2.23 or newer. Studio's virtual consoles are always in developer mode.

## Turn it on

1. On the console open **Settings → About**.
2. Press **A** five times on the system version.
3. Read the warning and confirm.

A **Developer** row appears in **About**. Only a person at the console can turn the mode on: Studio, the CLI and AI agents cannot.

## Install a game

In Studio connect the console, open **Devices** and press **Your games on it** next to its port. From there you install the open game, see what is already there and remove it. The same from a terminal:

```sh
arclet run --devices
arclet run jumper --port PORT --install
arclet run --port PORT --games
arclet run --port PORT --remove dev.jumper
```

`arclet run jumper --port PORT` without `--install` runs the game once and leaves nothing in the library.

An installed game is marked **DEV** in the library and stays after a restart. It stands next to the Store version of the same game, and each has its own saves. Games and drivers can be installed this way, system apps cannot.

## Development services

With Development services, such as [Cloud Database](../cloud-database/), the console must be in developer mode and linked to your Arclet ID. The server checks both on every request. After you turn the mode on, the console reports it the next time it connects from the home screen.

The console's owner can see the mode on the website under **Consoles**, and take Development access away or give it back there.

## Turn it off

Open **Settings → About → Developer** and choose **Turn it off**. The console shows how many games and drivers will go, then erases them with their saves. Store games, their saves, profiles and Wi-Fi stay. If power is lost on the way, the console finishes at the next start.
