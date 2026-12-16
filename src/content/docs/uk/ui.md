---
title: "Game UI"
description: "Віджети й підготовка PNG для Mono та Color."
---

Віджети `<arclet/ui.h>` та конвертер ресурсів `image` увійшли до SDK 0.1.2. SDK 0.1.1 існувала як попередній код, публічного пакета цієї версії не було. Звичайні PNG-спрайти працювали вже в 0.1.0.

Після [встановлення](../start/) запусти демо з установленої SDK. Для власних змін спочатку скопіюй приклад за межі кешу.

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
arclet build "$SDK/examples/ui-kit" --out ui-demo
arclet sim "$SDK/examples/ui-kit" --display mono --frames 90
arclet sim "$SDK/examples/ui-kit" --display color --frames 90
```

Спробуй `--window` замість `--frames 90`. A відкриває діалог, B ставить на паузу. В інвентарі Color показує деталі поруч, Mono відкриває їх окремо. Зберігай стан меню між кадрами. Якщо продовжуєш малювати світ, передай попередні камеру, область відсікання та шрифт.

## Одне зображення, два макети

```json
{"type":"image","name":"pilot","file":"art/pilot.png",
 "size":[44,46],"fit":"contain","mono_file":"art/pilot-mono.png",
 "mono_size":[29,28],"mono_colors":[0,7]}
```

Додай елемент до `assets.json` зі своїми файлами. `contain` додає поля, `cover` обрізає, `stretch` змінює пропорції. Перетворення відбувається під час збірки. Віджет центрує й обрізає готовий спрайт, не масштабує його в кадрі.

[Game UI · SDK](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/uk/game-ui.md)
