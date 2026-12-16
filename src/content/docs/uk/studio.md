---
title: "Studio Core"
description: "Коли використовувати симулятор, QEMU або USB."
---

Studio Core — додатковий набір інструментів командного рядка, не готове графічне середовище. Встанови його [разом з CLI](../start/). Код можна й далі редагувати у VS Code.

## Симулятор: перевірка ігрової логіки

Локальний компілятор збирає гру з вихідного коду. Скрипт натискає A й стрілку вправо на кадрі 30, відпускає обидві на кадрі 45 і зберігає результат.

```sh
printf '30 A+RIGHT\n45 -\n' > run.txt
arclet sim jumper --display color --frames 90 --input run.txt --snap 30,90 --out replay
```

Віртуальний час не вимірює FPS на пристрої. Для інтерактивного керування та звуку встанови SDL2 й додай `--window`. [Параметри симулятора](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.1/sdk/docs/uk/simulator.md).

## QEMU: запуск готового пакета

Окремо підготуй `qemu-system-xtensa` від Espressif і сумісний **образ розробника для емулятора**. Python-пакет їх не містить. Для H1 у вказаній теці потрібен `studio-h1/firmware.factory.bin`. OTA-оновлення не підходить. Заміни обидва шляхи.

```sh
export ARCLET_QEMU=/path/to/qemu-system-xtensa
export ARCLET_STUDIO_FIRMWARE=/path/to/studio-build
arclet run --profiles
arclet run jumper/build/jumper.arc --profile h1 --test-build --headless
```

Очікуй запуск `jumper` і потік даних профілювання. Зупинка: Ctrl+C. `--test-build` ізолює тимчасовий стан, а звичайна флешпам’ять емулятора зберігається. Для роботи з прошивкою використовуй [інструменти OS](https://github.com/ostapyrih/Arclet/blob/v0.1.37/os/sim/README.md), не другу копію SDK.

## USB: вимірювання на пристрої

Для довіреної плати розробника встанови підтримку послідовного порту. Заміни `PORT` і назву середовища PlatformIO `ENV`. Запускай по одній сесії.

```sh
python -m pip install 'pyserial>=3.5,<4'
arclet run --devices
arclet run jumper --port PORT
```

```sh
arclet usb --port PORT --env ENV --profile live
```

Порівнюй час кадру, вільну динамічну пам’ять і запас стека. Для визначення місць виділення пам’яті додай `--elf` з відповідним ELF прошивки. USB та фізичні показники в цьому прикладі не перевірялися.
