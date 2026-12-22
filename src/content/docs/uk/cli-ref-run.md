---
title: "run · usb"
description: "Нативна емуляція, діагностика консолі та профілі плат."
---

## arclet run

```text
arclet run [GAME | --installed ID] [--profile PROFILE | --port PORT]
           [--headless] [--test-build] [--sd-card IMAGE] [--battery PERCENT]
           [--mute] [--elf ELF]
arclet run --profiles
arclet run --devices
```

`--profiles` показує профілі емулятора, `--devices` — послідовні порти. Для емуляції спершу [налаштуй Espressif QEMU й відповідний developer factory-образ](../studio/). `run` приймає проєкт (зібрати й запустити), готовий `.arc` (запустити ці самі байти) або `--installed ID` (відкрити вже встановлену гру). Без гри відкриється система в емуляторі. Типовий профіль — `breadboard-mono`; інші: `breadboard-color`, `h1`, `kodeck-v05` і `esp32`.

- `--test-build` приймає проєкт або `.arc` лише для емулятора. Використовує чисту офлайн-пам’ять і не змінює вихідний файл. Не можна під’єднати SD-образ. Запускай лише ігри, яким довіряєш.
- `--headless` вимикає вікно емулятора. Тільки для Kodeck: `--sd-card IMAGE`, `--battery PERCENT` (0–100, типово 80), `--mute`.
- Для `arclet run --devices` і `arclet run jumper --port PORT` встанови USB-доповнення Studio Core або `pyserial`. Обирай або `--port`, або `--profile`.
- Разом із `--port`: `--install` лишає гру на консолі в [режимі розробника](../developer-mode/), `--games` показує твої ігри на ній, а `--remove ID` стирає одну з них зі збереженнями.

## arclet usb

```text
arclet usb --port PORT --env ENV [--boot] [--screenshot FILE.png | --profile on|off|live] [--elf ELF]
```

`PORT` — послідовний пристрій, `ENV` — назва плати PlatformIO, наприклад `heltec-v3`, не профіль емулятора.

`arclet usb --port PORT --env ENV --profile live` показує час кадрів наживо. `--profile on|off` вмикає чи вимикає профілювання. Для знімка кадру замість профілювання передай `--screenshot FILE.png`. `--boot` перезапускає плату та запитує режим розробника. `--elf ELF` допомагає визначити місця виділення пам’яті за відповідним ELF прошивки (`usb` у режимі `live` або `run`). USB-діагностика не прошиває плату.

[Як перевірити гру](../cli-test/)
