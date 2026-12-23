---
title: "Studio"
description: "Projects, the simulator and server builds in one app; Core for the command line."
---

Arclet Studio runs your game in a window next to its console, services and telemetry. Studio Core is the same engine for the [command line](../start/). Put 2D scenes together with the mouse and write code in any editor, such as VS Code.

## Studio Desktop

Download the newest **desktop-v** release from [GitHub](https://github.com/ostapyrih/Arclet-Studio/releases):

- **Windows 10 and 11:** run `ArcletStudio-Setup-X.Y.Z.exe`. It needs no administrator rights and includes the C++ compiler. SmartScreen may ask first: More info → Run anyway.
- **Ubuntu 22.04+ and Debian 12+:** `sudo apt install ./arclet-studio_X.Y.Z_amd64.deb`.
- **macOS 13 or newer:** open `ArcletStudio-X.Y.Z-arm64.dmg` for a Mac with Apple silicon or `ArcletStudio-X.Y.Z-x64.dmg` for one with Intel, and drag the app to Applications. The first start needs three steps:
  1. Open Arclet Studio. macOS says it cannot check the app, because it has no Apple signature. Close the message.
  2. Go to System Settings → Privacy & Security and choose **Open Anyway** at the bottom.
  3. If Studio reports no C++ compiler, press Install on the SDK page of its settings: macOS installs its free Command Line Tools, with git.

  Updates from inside Studio do not need step 2 again. After an update macOS may ask once more for access to Documents, Desktop or Downloads if your games are there. Add Studio to the Dock from the Applications folder, not from its running window.

Studio opens with the **manager**: your projects, a button for a new game, and the account, SDK, updates and look at the side. Each project opens in an **editor** window of its own, so several games can run side by side. The manager closes once the project is open; the Arclet logo in the editor brings it back. Opening a project again shows the window it already has.

### The editor window

| Place | What is there |
| --- | --- |
| Top | Local or Development, the whole game or the open scene, the console to run on, **Run**, pause, one frame, stop |
| Left | the hierarchy of the scene, or Git |
| Centre | tabs: **Scene**, **Game** and the files you open |
| Right | the **Inspector** of the chosen object or asset |
| Bottom | **Project** with files and assets, **Console**, **Services**, **Profiler** |

Change the size of the panels with the mouse and hide them in the **View** menu. **Game beside the scene** there shows both at once. Studio remembers the layout and the open files.

Two more windows open from the top bar when you need them: a narrow **Devices** list with virtual consoles and consoles on USB, and **Settings** with the Store page, versions, account, SDK, AI agents and updates.

### Edit a 2D game

A game is made of one of two things, and the label next to its name shows which:

- **Scenes:** you put levels together with the mouse and write behaviour in scripts. Choose **Empty 2D game** or **Platformer**. The rest of this section is about them.
- **Its own code:** your `game_main` in C++ does everything. There is no scene, hierarchy or Inspector, and the files stand on the left.

A project with both does not build. To keep the code, delete `studio.json` and the `scenes` folder.

- **Scene:** drag a picture from **Project** onto it. Select objects, move them with the mouse or arrow keys, turn on the grid and snapping. The frame shows the Color or Mono screen.
- **Hierarchy:** drop an object on another to move them together. Objects lower in the list are drawn above the others. Search by name; the right button shows all actions.
- **Inspector:** set the position, picture, components and script values, such as the hero's speed. **Add component** says what each component is for; type to search, press Enter to add.
- **Assets:** **Project** has folders on the left and the files of the open one on the right, as pictures or a list. Drop PNG, CSV, BDF, WAV, song and text files into the window. Press an asset to set frames, colors and transparency in the **Inspector** and see its size in the game. A picture for Mono is made without dots; you can set its brightness or give your own picture.
- **Levels:** paint tile layers, mark solid tiles, add a camera. Make a prefab from an object and place copies of it.
- **Animation and menus:** build clips from sprite frames, add text in two languages, buttons and counters.
- **Sound:** play a sound or a song on an event, set its volume, left or right, repeat and stop. Music goes on when the next scene asks for the same song. Listen to any sound in the **Inspector**.
- **Graphics:** a background color, layers that move slower than the camera, rectangles, circles and lines without a picture, particles, and a curtain or blinds between scenes. Mono has its own color for shapes and the background.
- **Movement:** speed, gravity, bounce, turning at a wall or a ledge, floors one can jump up through, and moving platforms that carry whoever stands on them. Draw the way of a platform in the scene.
- **Numbers of the game:** coins, lives or a record, shared by all scenes and, if you want, kept after the game ends. Objects can appear only while a number fits, such as a door after five coins.
- **Events:** choose when (start, a touch, a button, a time, a number, a wall) and what to do, one action after another: make an object from a prefab, remove, hide or switch something, change a number, play a sound, switch the camera, call a script.
- **Several scripts** can be on one object, and any component can be switched off. A script changes components during the game.
- **To another scene:** a script opens it and says at which object the hero appears; a menu button opens a scene by itself. The **Platformer** template shows it with doors.
- **Problems:** a red number above the scene shows what would stop the build. Press it to go to the object.
- **Scripts:** double-click one in **Project** to edit it with SDK hints. A build error in the Console opens its line.
- **Files:** rename with F2, delete, duplicate with Ctrl+D, move onto a folder with the mouse and search in the text. Choose several with Ctrl or Shift. The right button shows all actions. Scenes and assets follow a new name; change `#include` lines yourself. An asset is deleted with its file, and objects made from a deleted prefab stay as ordinary ones. What objects still use is not deleted: the dialog names them. Ctrl+Z brings a deleted file back.

Ctrl+Z undoes changes of scenes and files, Ctrl+S saves, and a run saves first. When an agent, Git or another editor changed or deleted a file you have unsaved text in, Studio keeps both and asks which one stays. To edit several objects at once, choose them with Ctrl or Shift; Ctrl+C and Ctrl+V also work between scenes. Studio needs game SDK 0.2.10 and offers to move an older game.

**Play Mode:** run the whole game or only the open scene, pause it, go one frame at a time and change values while it runs. Click an object in the game to see its values. After Stop the scene is as it was, except for the changes you chose to **Keep**.

### Edit a 3D game

Choose **3D** for a new game: an island with a robot, crates and gems to collect. In a scene game of your own press **3D** above the scene, and Studio offers to add 3D to it. Such a game is for Color consoles only and needs game SDK 0.2.10.

- **Look around:** drag with the mouse to go around the world, with the middle button or Shift and the right button to move along it, and turn the wheel to come closer. **F** shows the chosen object. The small picture is what the player sees through the camera.
- **Move, turn, size:** pull an arrow, a ring or the square of the chosen object. **W**, **E** and **R** switch between them. Arrow keys move along the floor. The grid and snapping work as in 2D.
- **Models:** drop an OBJ file with its PNG textures into the window, then drag the model onto the floor. Its settings in the **Inspector** have the size, the turn, colors and textures of materials, and the number of triangles.
- **2D and 3D together:** a scene may have several cameras. The active one decides what is seen: a 3D camera shows the models, a 2D camera the flat world, texts and buttons are always there. A script or an event switches them during the game; in the template, B opens a flat map.
- **Camera and light:** the camera can follow an object and stay behind its back. The sun has a direction, brightness and a kind of shadow: none, flat on the floor or falling on everything.
- **Boxes:** `Box3D` makes an object solid or tells the game about a touch. Scripts walk, turn, jump and fall with `<arclet/scene3d.h>`.
- **2D over 3D:** texts, buttons and sprites of the same scene are drawn on top; press **2D** to place them.

The view shows how many models and triangles the scene has: a console draws a few hundred triangles at 30 frames a second. Virtual Color consoles get the 3D driver from Studio by themselves; on a real one install it once from **Store › Drivers**. The profiler tells how much of a frame is left. Without scenes, a game draws 3D from C++ with [`arc::r3d`](../3d/).

### Test on virtual consoles

The **Devices** window makes consoles that run the real Arclet OS with its own games and saves. Turn one on there to use it by itself, or choose it next to **Run** to start your game on it.

- **Two consoles:** with two or more, choose a second one next to the first. The game starts on both, side by side; click a screen to send it the buttons.
- **ESP-NOW:** virtual consoles that run on this computer hear each other as if they were in one room.
- **Local services:** matches, Cloud Database, Files and server code work without the internet or an account. The console plays as **Player 1**, the second one as **Player 2**. Achievements work in the simulator only.
- **Development:** the same through Arclet Network. Choose it at the top of the editor and upload the version. Your own Arclet ID in Studio is enough: virtual consoles play as test players, who see only Development of your games. In the **Devices** window you can choose your own profile instead.
- **Memory:** the virtual Mono gives a game about as much memory as a real one with Wi-Fi on. Its speed is not that of a real console.

### Test on a real console

Turn on [developer mode](../developer-mode/), connect the console by USB and choose it next to **Run**. Local services work there too, as Player 1; the second player can be a virtual console. This needs Arclet OS 0.2.26 or newer. The profile, account and saves of the console are not used in Local.

### Keep the history in git

The **Git** panel on the left works with the `git` program on your computer, so the same project opens in a terminal or any other tool.

- **Changes:** code is compared by lines, scenes by objects and fields, pictures before and after. Choose files and commit, or discard them. A comparison opens in a tab.
- **History and branches:** see any commit or the history of one file, return a file to an older version, switch and join branches.
- **GitHub:** **Put it on GitHub** makes a repository, private unless you change it, and sends the game there. You can also link the game to a repository you already have, and choose one from the list to download it in the manager. If the repository has other files, Studio asks before joining them.
- **Other servers:** paste the address, then Pull and Push.
- **Sign-in:** git signs in itself, in the browser or with an SSH key. To list and create repositories Studio borrows the GitHub token from git for the request and does not keep it. If git has no sign-in, press **Sign in to GitHub**: git opens its own window and keeps the sign-in. If the browser does not open, choose the sign-in with a code there.
- **Two people in one scene:** different objects and fields come together by themselves. You choose only where both changed the same field.

### Work with an AI agent (MCP)

Claude Code, Codex and other [MCP](https://modelcontextprotocol.io) clients can build a game with you: scenes, assets, scripts, runs, button presses and screenshots.

1. Open the game and go to **Settings → AI agents**.
2. Run the shown command in a terminal, or copy the JSON for another client.
3. Start the agent in the game folder and tell it what to make.

While the game is open, the agent works in that window. You see each change, Ctrl+Z undoes scene edits, and the top bar shows who is connected. From there you can disconnect it. Deleting, importing files from outside the project, every action on the server and starting a real console wait for your answer. Without a window the agent still works, but these actions are refused. It never gets your Arclet ID sign-in.

New games include `AGENTS.md` and `CLAUDE.md` with short rules for agents. For an older game, press **Add AGENTS.md to the game** in the same place; your own files with these names stay as they are. Agents change the game settings, scenes and assets with MCP tools. `game.json`, `studio.json`, `assets.json` and the scene files are Studio's own: the tools refuse to write them as text, and **Project** does not show the first three.

Without Studio Desktop, the CLI starts the same server:

```sh
cd jumper
claude mcp add arclet -- arclet mcp "$PWD"
```

### Take a game to the Store

Sign in to Arclet ID once with a code in the browser. The sign-in is shared with `arclet login`. Your nick is at the top of every window, and **Settings → Account** lists your projects on the server.

The **Store** button in the editor takes the open game further:

1. **Create the project** or link the game to one you already have. The project takes the game ID for your account.
2. **Fill in the Store page:** names, descriptions, category, icon, cover and screenshots. **Shot for the Store** next to the running game adds what it shows now. The page is kept in `game.json` with pictures in `store/`, and **Compare with the server** shows what a sync would send and what comes from the website. Where both sides changed, choose which value stays, then press **Send the page**.
3. **Upload the version.** You see its build for each console, with compiler errors. Changed sources need a higher version.
4. **Send to review** and read the answer in the same window.

A reviewer approves and publishes the game on the website. The same steps from a terminal are in [Upload a game](../cli-ship/).

### Updates

Updates install from **Updates** in the manager or in **Settings**. Close the other windows when Studio asks. It checks the signature before installing and returns to the previous versions if the new ones do not start. For a development build, `--local-core` uses the Core on PATH and turns managed updates off.

## Host simulator: test gameplay

The host compiler builds from source. Use deterministic inputs for regressions. This presses A and Right at frame 30, releases both at 45, then captures the result.

```sh
printf '30 A+RIGHT\n45 -\n' > run.txt
arclet sim jumper --display color --frames 90 --input run.txt --snap 30,90 --out replay
```

Virtual time is not a hardware FPS measurement. For interactive controls and audio install SDL2 and add `--window`. [Simulator options](../cli/#sim).

## Check game services in Local

This walkthrough uses the **Core %STUDIO%**, CLI %CLI%, SDK Manager %SDK_MANAGER% and game SDK %SDK%. The Local checks run without an Arclet ID or a connected console.

In a fresh Python environment, place the release files of [SDK](https://github.com/ostapyrih/Arclet-SDK/releases), [CLI](https://github.com/ostapyrih/Arclet-CLI/releases) and [Core](https://github.com/ostapyrih/Arclet-Studio/releases) in one directory and run the commands below there. You need a C++17 host compiler and zlib. For Runtime and profiling, also put Node.js, clang++ with wasm32 support and wasm-ld on PATH.

```sh
python -m pip install arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl arclet_cli-%CLI%-py3-none-any.whl arclet_studio_core-%STUDIO%-py3-none-any.whl
arclet sdk install %SDK%
python -m zipfile -e studio-service-checks-%STUDIO%.zip checks
python checks/services.py --via cli --service database
```

Look for `PASS database via cli`. Replace `database` with any selector below. Omit `--service database` to run the full suite. Use `--via core` to launch Core directly. The runner copies each example to a temporary directory.

| Selector | SDK project | Expected result |
| --- | --- | --- |
| `database` | `database-demo` | Both players read and write their documents. Stale revisions return 409 and a forbidden write returns 403. |
| `storage` | `files-demo` | Upload, verify and delete a binary file. The boundary test transfers 8 MiB. |
| `achievements` | `achievements` | Five offline taps unlock an award. Reconnecting and retrying preserve a single unlock. |
| `matchmaking` | `queue-demo` | Cancel a search, pair two players, exchange UDP packets and leave. |
| `runtime` | `runtime-demo` | Retry an RPC, keep the current seat after a denied transfer and then connect to the next instance. |
| `profile` | `profile-demo` | Identify the slow RPC on instance A. Only player 1 moves to B. Compare two runs. |

For a custom game, start `arclet serve --stdio` and send one JSON object per line. Open the project with `project.open`, start a game with `session.start` and inspect `inspector.list`. See the [request examples](https://github.com/ostapyrih/Arclet-Studio/blob/bc5c678d8e5f6bbb1e3d00055c8e198504dd1148/PROTOCOL.md). Development profiling requires the project owner and the exact uploaded build. A probe runs in its own WASM instance with empty state.

## Inspector and Runtime profiler

Open one `arclet serve --stdio` process. Replace the path with your copy of the SDK example. Send one line at a time and wait for each response. Stay in Local for this exercise.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"project.open","params":{"path":"/path/to/profile-demo"}}
{"jsonrpc":"2.0","id":2,"method":"inspector.subscribe","params":{"enabled":true}}
{"jsonrpc":"2.0","id":3,"method":"profile.start","params":{}}
{"jsonrpc":"2.0","id":4,"method":"session.start","params":{"service":"runtime","players":[1,2]}}
```

Wait for the operation to finish. Match the inspector events by `requestId`. A request can finish before the game stops.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"inspector.list","params":{"service":"runtime","player":"Player 1"}}
{"jsonrpc":"2.0","id":2,"method":"profile.read","params":{"rpc":"step"}}
{"jsonrpc":"2.0","id":3,"method":"profile.export","params":{}}
```

The inspector keeps 256 completed summaries plus pending requests. Use `durationUs`, `code`, `source` and `reason` to investigate failures. Exports omit credentials and document contents. Switching projects or environments clears the history. In Local, use `player.add`, `player.select` and `data.reset` for repeatable tests. Reset clears Local data and history.

The demo sends 32 step calls. Only Player 1 changes instances. Compare the slow call’s `serverUs` (WASM execution), `queueUs` (dispatch wait) and `clientUs` (until the game polls the response). `profile.pause` and `profile.resume` control capture while the game runs. Start another capture and game, then pass the two run numbers as `before` and `after` to `profile.compare`. Check `lost` before interpreting percentiles.

## Development over USB

Use a linked Breadboard Mono running trusted developer firmware with Wi-Fi. Install pyserial, close serial monitors and sign in to the firmware’s Network origin. Copy `database-demo` to a project you own. Set its ID, enable Database in Development and allow owner read, create and update on a private `diagnostics` collection. In a terminal inside the project run `arclet upload .` and wait for both targets. Download the ESP32 build from **Builds** and keep that exact file.

Replace the port below with the one from `devices.list`.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"environment.set","params":{"name":"Development"}}
{"jsonrpc":"2.0","id":2,"method":"inspector.subscribe","params":{"enabled":true}}
{"jsonrpc":"2.0","id":3,"method":"devices.list","params":{}}
{"jsonrpc":"2.0","id":4,"method":"session.start","params":{"target":"usb","port":"/dev/ttyUSB0","service":"database"}}
```

After `running`, press A to verify a write and readback. A first read can return 404. Check `inspector.list`, then press HOME. An unauthorized player or a different build should fail. Development stays selected on failure. For a virtual console pass `"target":"qemu"` with its `device` and take the `esp32s3` build with `release.fetch`. End-to-end acceptance on Mono is still pending.

For Files, use `files-demo`, enable Files with its own private collection and select `storage` as the service. Database documents allow 4096 bytes. Files stream from 1 byte to 8 MiB, subject to project policy. Larger transfers on Mono require streaming firmware and free temporary storage. Only Network inspects content.

For Development Runtime profiling, the owner supplies the HTTPS origin in `network` and the uploaded digest in `buildSHA512` to `profile.start`. Use `profile.read` and call `profile.stop` within five minutes. Keep tokens out of RPC.

## Scene projects and Orbit

Scene methods require the [Core source build](https://github.com/ostapyrih/Arclet-Studio/tree/db659db/examples/orbit) after the 0.2.3 candidate above. In a separate environment with the candidate dependencies, CLI and SDK already installed, run the following. The test checks the graph and runs the hand-written game for 120 frames on both simulated displays.

```sh
git clone https://github.com/ostapyrih/Arclet-Studio.git
cd Arclet-Studio
git checkout v0.2.21
python -m pip install --force-reinstall --no-deps .
python tests/scene_smoke.py
arclet serve --stdio
```

Check for `scene.initialize` in `core.info.methods`. Send these requests from the checkout.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"core.info","params":{}}
{"jsonrpc":"2.0","id":2,"method":"project.open","params":{"path":"examples/orbit"}}
{"jsonrpc":"2.0","id":3,"method":"project.validate","params":{}}
{"jsonrpc":"2.0","id":4,"method":"scene.references","params":{"id":"level"}}
```

The reference list points to the Play button. Check it before removing a scene. It covers graph references only, not C++.

| File | Editing rule |
| --- | --- |
| `game.json` | Change it in **Settings → Game** and **Store page**: SDK, screens, features, buttons, memory, online rooms, achievements. |
| `assets.json` | Studio keeps it when you add, move or change assets. |
| `studio.json` | Set `schema` to 1, `start` to a scene ID and `assets` to a map from stable IDs to SDK sprite or image names. |
| `scenes/*.scene.json`, `prefabs/*.prefab.json` | Supply `schema`, `id`, `name` and `objects`. Each object has an ID, name and components. Optional `parent` stays in the document. `prefab` references a prefab ID. |
| `assets/`, `scripts/` | Store source art and reserve space for C++ scripts. Keep window state and caches outside the graph. |

Each component has `id` and `type`. Use `Position2D` with integer `x` and `y`, `Sprite` with an `asset` ID, or `Button` with a target scene ID in `target`. Keep IDs unique across the project and stable when renaming or moving files. Run `project.validate` to detect missing links, duplicate IDs and nesting cycles.

To add a first scene to an existing SDK %SDK% game, open it and call `scene.initialize` without parameters. Review `create` and `directories`. Call again with the returned digest as `confirm` only if you want to create those files. The operation preserves the manifest, assets and author’s `game_main`. [Full field rules](https://github.com/ostapyrih/Arclet-Studio/blob/v0.2.21/PROTOCOL.md#scene-authoring-v1).

## Edit a scene through Core

Use a disposable copy of Orbit. Run `python tests/editor_smoke.py` from the Studio checkout for a complete headless test. To step through the same workflow, continue the stdio session with Orbit open. Check that `core.info.methods` includes `editor.apply`. If `editor.open` reports `recovery: true`, call `editor.recover` before editing.

Create a bonus scene, copy the goal into it, add a return button and move the original goal. Send one request per line and check `applied` before continuing.

```jsonl
{"jsonrpc":"2.0","id":6,"method":"editor.open","params":{}}
{"jsonrpc":"2.0","id":7,"method":"editor.apply","params":{"changes":[{"op":"create","id":"bonus","name":"Bonus"},{"op":"copy","id":"goal","scene":"bonus"},{"op":"add","id":"bonus","value":{"id":"return_button","name":"Back","components":[{"id":"return_menu","type":"Button","target":"menu","first":true}]}},{"op":"set","id":"spawn","field":"x","value":32}]}}
{"jsonrpc":"2.0","id":8,"method":"editor.undo","params":{}}
{"jsonrpc":"2.0","id":9,"method":"editor.redo","params":{}}
{"jsonrpc":"2.0","id":10,"method":"editor.references","params":{"id":"menu"}}
{"jsonrpc":"2.0","id":11,"method":"editor.preview","params":{"id":"prize"}}
{"jsonrpc":"2.0","id":12,"method":"editor.run","params":{"scene":"bonus","display":"mono","frames":90}}
```

One Undo reverses the entire group. Redo restores the same IDs. The last request starts Bonus directly. Its operation returns a `running` event with the shared frame buffer. A graphical client can show the frames and send B through `session.input` with that operation ID and `buttons` set to 32. The terminal prints events. Wait for `finished` before saving.

```jsonl
{"jsonrpc":"2.0","id":13,"method":"editor.compare","params":{}}
{"jsonrpc":"2.0","id":14,"method":"editor.save","params":{}}
```

An empty comparison means the files on disk still match the original snapshot. If `saved` is false, compare the disk and draft versions in `conflicts`. Keep a copy of the changes you need from `editor.open` before calling `editor.reload` with `discard: true`. That explicitly discards the draft. Reapply your edits to the new version.

| Task | How to do it |
| --- | --- |
| Change properties | Pass `set` in `changes` with the item ID, field and value. For invalid links, inspect `diagnostic.file`, `scene`, `object`, `field` and `reason` when available. |
| Duplicate an object | Use `duplicate` with the object ID in the same scene. Use `copy` with a destination scene for a detached copy. Both allocate new component and object IDs. |
| Import artwork | Put the PNG under `assets/`. Use `{"op":"import","id":"star","asset":{"name":"star_icon","type":"sprite","file":"assets/star.png"}}`. Assign the ID to a Sprite. The SDK converts sprites and images. A palette change invalidates dependent previews. |
| Attach code | Create `scripts/control.cpp`. Add `{"id":"control","type":"Script","source":"scripts/control.cpp"}` as a component using `add` with an object ID. Core validates the link. To execute scripts, use the runtime configuration below. |
| Recover after a crash | Each successful group updates a journal under `ARCLET_HOME/studio/editor`. Reopen the project and call `editor.recover`. Check for conflicts before saving. Undo keeps up to 50 groups in the current process. |

The temporary preview renders sprites, positions, prefab instances and button transitions with isolated saves. It leaves the original C++ entry point intact. See the [editor protocol](https://github.com/ostapyrih/Arclet-Studio/blob/v0.2.21/PROTOCOL.md#local-scene-editor) for the complete method list.

## Run scenes in a game

Use [Scene Run from SDK 4fc994e](https://github.com/ostapyrih/Arclet-SDK/commit/4fc994e) and Core db659db. Earlier candidate archives with the same version numbers lack the scene compiler. Use a fresh SDK directory and verify the ZIP digest above. The example is in `sdk/examples/scene-run` inside the SDK. Copy it to a writable folder.

From the Studio checkout, use the first command for a native build and host simulation. The second also requires the H1 developer image and QEMU configured below. Both require the Xtensa toolchain.

```sh
python tests/scene_game_smoke.py
python tests/scene_game_smoke.py --qemu h1
```

A enters the level. Press A again to collect the item, then B to return with score 1. Press A to reload the fresh level and B to return with score 0. The automated test compares captured frames and checks both scores. In QEMU it verifies that the internal game allocation counter returns to the same value after each level.

**Opt in explicitly.** Start from the example. Adding `runtime` to `studio.json` tells the SDK to generate `game_main`. Move the old entry point out of the sources before enabling this mode. Projects like Orbit keep their own entry point without this option. Both builds use `prepare_project` to generate tables in the build directory. No JSON parsing runs per frame.

Register each script under `runtime.scripts` using its path, C++ type and field declarations. Define its `game_scripts` behaviour in C++ and provide the matching `values` in the Script component. The Inspector supports signed 32-bit integers, booleans and references to objects in the same scene or prefab. Open the copy of Scene Run with `project.open` before sending these requests.

```jsonl
{"jsonrpc":"2.0","id":15,"method":"project.validate"}
{"jsonrpc":"2.0","id":16,"method":"editor.apply","params":{"changes":[{"op":"field","id":"control","field":"speed","value":2}]}}
{"jsonrpc":"2.0","id":17,"method":"editor.run","params":{"scene":"level","frames":90}}
```

The preview compiles the selected scene with the draft values. Save with `editor.save` after the session finishes to include the changes in the next package. Only run trusted C++.

The runtime binds references before creation. Each frame samples input, activates queued actors, runs updates, checks overlapping rectangles, draws, then destroys removed actors. `world.spawn` uses slots reserved by `runtime.spare`. `world.go("menu", score)` transfers an integer to `world.carry`. Script-owned allocations belong in the destroy hook. Enable `runtime.metrics` for transition time and game memory counters. QEMU timing cannot predict board performance. [SDK lifecycle and examples](https://github.com/ostapyrih/Arclet-SDK/commit/4fc994e).

## QEMU: load the actual package

Provide Espressif’s `qemu-system-xtensa` and a matching **developer emulator** factory image separately. The wheel contains neither. For H1, the selected directory must contain `studio-h1/firmware.factory.bin`. An OTA update is not a developer image. Replace both example paths.

```sh
export ARCLET_QEMU=/path/to/qemu-system-xtensa
export ARCLET_STUDIO_FIRMWARE=/path/to/studio-build
arclet run --profiles
arclet run jumper/build/jumper.arc --profile h1 --test-build --headless
```

Expect a launcher message for `jumper` and live profile samples. Stop with Ctrl+C. `--test-build` uses temporary isolated state; normal emulator flash persists. For firmware development, use the [OS harness](https://github.com/ostapyrih/Arclet/blob/v0.1.37/os/sim/README.md), not a second SDK checkout.

## USB: measure the device

For a trusted developer board, install serial support and identify the correct port. Replace `PORT` and the PlatformIO environment `ENV`. Run one session at a time.

```sh
python -m pip install 'pyserial>=3.5,<4'
arclet run --devices
arclet run jumper --port PORT
```

```sh
arclet usb --port PORT --env ENV --profile live
```

Compare frame times, free heap and stack headroom. Add `--elf` with the matching firmware ELF to resolve allocation sites. USB and physical performance were not verified in this walkthrough.
