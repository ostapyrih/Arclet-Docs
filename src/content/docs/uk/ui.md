---
title: "Game UI · Preview"
description: "Перевір віджети й пари PNG у попередній версії SDK."
---

:::caution[Попередня версія з коду]
`<arclet/ui.h>` та конвертер `image` нижче **не входять** до опублікованої SDK 0.1.0. Встановити лише менеджер v0.1.1 недостатньо. Звичайні PNG-спрайти вже працюють у [стабільній SDK](../sdk/).
:::

Після [встановлення](../start/) запусти команди в підоболонці, щоб ізолювати кеш і тестовий ключ.

```sh
git clone https://github.com/ostapyrih/Arclet-SDK.git sdk-preview
git -C sdk-preview checkout --detach 9aab77bf5a95c309a93ba224847630bb379a7743
(
  set -e
  export ARCLET_HOME="$HOME/.arclet-ui-preview"
  arclet sdk install 0.1.1 --from ./sdk-preview
  arclet build sdk-preview/sdk/examples/ui-kit
  arclet sim sdk-preview/sdk/examples/ui-kit --display mono --frames 90
  arclet sim sdk-preview/sdk/examples/ui-kit --display color --frames 90
)
```

Спробуй `--window` замість `--frames 90`. A відкриває діалог, B ставить на паузу. В інвентарі Color показує деталі поруч, Mono відкриває їх окремо. Зберігай стан меню між кадрами. Якщо продовжуєш малювати світ, передай попередні камеру, область відсікання та шрифт.

## Одне зображення, два макети

```json
{"type":"image","name":"pilot","file":"art/pilot.png",
 "size":[44,46],"fit":"contain","mono_file":"art/pilot-mono.png",
 "mono_size":[29,28],"mono_colors":[0,7]}
```

Додай елемент до `assets.json` зі своїми файлами. `contain` додає поля, `cover` обрізає, `stretch` змінює пропорції. Перетворення відбувається під час збірки. Віджет центрує й обрізає готовий спрайт, не масштабує його в кадрі.

[Game UI · SDK](https://github.com/ostapyrih/Arclet-SDK/blob/9aab77bf5a95c309a93ba224847630bb379a7743/sdk/docs/uk/game-ui.md)
