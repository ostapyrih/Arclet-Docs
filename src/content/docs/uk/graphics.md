---
title: "2D & Jet"
description: "Спрайти та додатковий растеризатор Jet."
---

## 2D на обох екранах

Підключи `<arclet/arclet_2d.h>` для руху, анімації та камери через `arc::d2`. Зіткнення й порядок шарів визначає гра. Обчислюй розміри через `arc::width()` та `arc::height()`. Логічне полотно Color16 і Color256 має 160×120 точок. На Mono 128×64 для контрастного тексту обирай 0 і 7 замість проміжних тонів із дизерингом.

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
arclet sim "$SDK/examples/firefly-hollow" --display mono --buttons core --frames 90
```

Для інтерактивного режиму з SDL2 заміни `--frames 90` на `--window`. Утримуй B для ривка. Дивись [довідник 2D](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/uk/2d.md).

## Як увімкнути Jet

У нативній грі вкажи `"jet": true` і підключи `<arclet/jet.h>`. Без окремого рендерера Mono вкажи `"display": ["color"]`. У `game_main` створи один локальний `arc::jet::View`. Один раз виклич `begin()` і перевір результат. У кадрі намалюй сцену, виклич `blit()`, додай HUD і заверши кадр одним `arc::endFrame()`.

```sh
arclet sim "$SDK/examples/jet-lab" --display color --frames 120 --snap 28
```

В інтерактивному демо Crystal Lab клавіша A змінює фільтрацію, B перемикає тіні. Порівняй ту саму сцену на пристрої перед вибором якості. [Інтеграція Jet](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/jet/README.md).

Jet — додатковий код на боці гри, а не новий ABI прошивки. SDK 0.1.2 також містить [Game UI](../ui/). Жодна з цих можливостей не потребує нового інтерфейсу ОС.
