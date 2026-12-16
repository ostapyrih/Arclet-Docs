---
title: "Game UI: settings and focus"
description: "Build a focusable settings panel and safely confirm a restart."
sidebar:
  label: "Settings and focus"
---

The [HUD and dialogue](../ui/) route input one screen at a time. In this example, Up/Down chooses a row, and A or Left/Right changes only the focused control. B backs out without changing a value.

## Replay the bundled project

Start from the complete `ui-kit` example shipped with SDK 0.1.2. Copy it before editing:

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
cp -R "$SDK/examples/ui-kit" ui-demo
```

Save this as `settings-input.txt` next to `ui-demo/`:

```text
1 B
2 -
5 DOWN
6 -
9 DOWN
10 -
13 A
25 -
29 A
30 -
33 DOWN
34 -
37 RIGHT
38 -
42 DOWN
43 -
48 B
49 -
52 DOWN
53 -
56 A
57 -
62 A+B
63 -
67 A
68 -
71 RIGHT
72 -
77 A
78 -
```

```sh
arclet sim ui-demo --display color --frames 90 --input settings-input.txt --snap 16,44,59,65,74,85 --out settings-color
arclet sim ui-demo --display mono --buttons core --frames 90 --input settings-input.txt --snap 16,44,59,65,74,85 --out settings-mono
arclet build ui-demo
```

| Frame | What to check |
| --- | --- |
| 16 | Settings opened; holding A from Pause did not toggle Sound. |
| 44 | Sound is off and Glow moved one step. Down did not focus the disabled Offline sync row. |
| 59 | Restart opens with **Cancel** focused. |
| 65 | A+B took the Cancel path back to Pause. |
| 74 | A reopened Restart; Right selected Restart. |
| 85 | A confirmed the reset. Score is zero. |

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-settings-color.png" alt="Glow focused and Sound off" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-settings-mono.png" alt="Glow focused and Sound off" /><figcaption>Mono</figcaption></figure></div>

## Route input to the focused control

The Settings branch in `ui-demo/main.cpp` uses `in` from `gate.update(raw)`. `leave` changes the active screen and calls `gate.enter(raw)`, and `beep` plays only when sound is on.

```cpp
case Screen::Settings: {
  const Event e=settings.update(settings_menu,3,3,in);
  if (e.action==Action::Cancel) leave(Screen::Pause);
  else if (e.action==Action::Activate && e.index==0) { if (sound.update(in)) beep(); }
  else if (e.action!=Action::Focus && settings.focus==1) glow.update(in);
  break;
}
```

- `ListState` keeps focus and scroll position. Pass a visible row count of `rect.h / row_h` to `update`, and the same row height and rectangle to `draw`. Disabled entries stay visible, but cannot receive focus. No enabled entries means `focus == -1`. Navigation doesn't wrap at either end.
- `Toggle` reacts to A; `Steps` reacts to Left/Right and clamps to 0…`maximum`. Pass input only to the focused control. `Event.index` tells you which entry was activated. Drawing methods show the resulting state, they don't change it.
- The controls don't write to storage. Load your saved values on entry and [persist settings](../sdk-ref-storage/) deliberately, for example on Apply.
- Change layout, not input rules: Color inventory shows list and details side by side; Mono uses a separate details screen. Use `Painter::screen()` and `mono()` rather than physical panel resolution.

## Confirm a reset

Explain what's being reset. Call `confirm.reset()` and gate the buttons on entry. Reset data **only** on `Action::Activate` from `confirm.update(in)`. Direction changes the selection but does not accept it; A accepts the focused choice, Cancel by default. B cancels even if A is also pressed.

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-confirm-color.png" alt="Cancel focused before restart" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-confirm-mono.png" alt="Cancel focused before restart" /><figcaption>Mono</figcaption></figure></div>

With SDL2, try `arclet sim ui-demo --display mono --window`. Open Inventory, scroll past Locked cache and return from Item Details. Keeping one state object per list preserves the focused row on return.

[HUD and images](../ui/) · [List and control APIs](../sdk-ref-ui/#ListState.update) · [Replays](../cli-test/)
