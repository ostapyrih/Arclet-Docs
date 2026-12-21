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

Віртуальний час не вимірює FPS на пристрої. Для інтерактивного керування та звуку встанови SDL2 й додай `--window`. [Параметри симулятора](../cli/#sim).

## Перевірка ігрових сервісів у Local

Для цієї інструкції потрібні **кандидат Core 0.2.3**, CLI 0.2.2, SDK Manager 0.2.1 та ігровий SDK 0.2.1. У CLI 0.2.1 ще немає команди `arclet serve`. Перевірки Local працюють без Arclet ID і підключеної консолі.

Створи чисте середовище Python, поклади перевірені файли кандидата в одну папку та виконай у ній команди нижче. Для комп’ютера потрібні компілятор C++17 і zlib. Для Runtime і профайлера також додай у PATH Node.js, clang++ із підтримкою wasm32 та wasm-ld. Контрольна сума нижче відповідає [кандидату SDK](https://github.com/ostapyrih/Arclet-SDK/commit/80b1d231371db28794522c81f464c39d5a40f7cd).

```sh
python -m pip install arclet_sdk_manager-0.2.1-py3-none-any.whl arclet_cli-0.2.2-py3-none-any.whl arclet_studio_core-0.2.3-py3-none-any.whl
arclet sdk install 0.2.1 --archive arclet-sdk-0.2.1.zip --archive-sha256 0e5b30b1a7c55322be95c84aade1183a1de0d95b2edfd11202a25da26f9ce92a
python -m zipfile -e studio-service-checks-0.2.3.zip checks
python checks/services.py --via cli --service database
```

Має з’явитися `PASS database via cli`. Заміни `database` на назву з таблиці. Щоб запустити всі сценарії, прибери `--service database`. Параметр `--via core` запускає Core напряму. Перевірка працює з тимчасовою копією кожного прикладу.

| Сценарій | Проєкт SDK | Що має відбутися |
| --- | --- | --- |
| `database` | `database-demo` | Обидва гравці читають і записують власні документи. Застаріла ревізія повертає 409, заборонений запис повертає 403. |
| `storage` | `files-demo` | Гра завантажує, звіряє й видаляє двійковий файл. Окремий тест передає 8 МіБ. |
| `achievements` | `achievements` | П’ять натискань офлайн відкривають досягнення. Повторна синхронізація не видає його вдруге. |
| `matchmaking` | `queue-demo` | Гра скасовує пошук, знаходить пару, обмінюється UDP-пакетами й завершує матч. |
| `runtime` | `runtime-demo` | Гра повторює RPC, зберігає зв’язок після відмови в переході, а потім переходить на інший інстанс. |
| `profile` | `profile-demo` | Профайлер знаходить повільний RPC на A. Тільки гравець 1 переходить на B. Перевірка порівнює два прогони. |

Для власної гри запусти `arclet serve --stdio` і надсилай по одному JSON-об’єкту в рядку. Відкрий проєкт через `project.open`, запусти гру через `session.start` і переглянь `inspector.list`. У [протоколі Studio](https://github.com/ostapyrih/Arclet-Studio/blob/bc5c678d8e5f6bbb1e3d00055c8e198504dd1148/PROTOCOL.md) є готові запити. Профілювання Development потребує прав власника проєкту й точної завантаженої збірки. Пробний RPC виконується в окремій WASM із порожнім станом.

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
