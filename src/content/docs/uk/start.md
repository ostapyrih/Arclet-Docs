---
title: "Перша гра"
description: "Збери Jumper і запусти гру в симуляторі."
---

Почни в новій теці на Linux або macOS. Потрібні Python 3.10+, curl, локальний компілятор C++17 та заголовки zlib. Плата, обліковий запис і графічний редактор не потрібні.

## 1. Встанови CLI

Завантаж офіційні пакети CLI, менеджера SDK та Studio Core. Останній потрібен для симуляції. Без мережі скористайся [офлайн-інструкцією](../cli-install/).

```sh
python3 -m venv .venv
. .venv/bin/activate
mkdir -p wheelhouse
org=https://github.com/ostapyrih
curl -fL "$org/Arclet-SDK/releases/download/%SDK_TAG%/arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl" -o wheelhouse/arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl
curl -fL "$org/Arclet-CLI/releases/download/v%CLI%/arclet_cli-%CLI%-py3-none-any.whl" -o wheelhouse/arclet_cli-%CLI%-py3-none-any.whl
curl -fL "$org/Arclet-Studio/releases/download/v%STUDIO%/arclet_studio_core-%STUDIO%-py3-none-any.whl" -o wheelhouse/arclet_studio_core-%STUDIO%-py3-none-any.whl
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==%SDK_MANAGER% arclet-cli==%CLI% arclet-studio-core==%STUDIO%
arclet --version
```

## 2. Встанови SDK і компілятор

```sh
arclet sdk install %SDK%
arclet sdk list
```

У списку має бути SDK гри `%SDK%`. Менеджер SDK — окремий пакет Python версії `%SDK_MANAGER%`. Перед встановленням менеджер перевіряє ZIP релізу.

Окремо розпакуй **уніфікований Xtensa** для своєї системи з [релізів Espressif](https://github.com/espressif/crosstool-NG/releases) (перевірено 15.2.0+20251204). Обери архів Xtensa ESP ELF, не RISC-V. Якщо пакет уже встановлено через PlatformIO, використай типовий шлях нижче. Інакше вкажи абсолютний шлях до розпакованої теки `bin`.

```sh
export ARCLET_TOOLCHAIN="${PLATFORMIO_CORE_DIR:-$HOME/.platformio}/packages/toolchain-xtensa-esp-elf/bin"
for chip in esp32 esp32s3; do
  for cc in gcc g++; do
    "$ARCLET_TOOLCHAIN/xtensa-$chip-elf-$cc" --version
  done
done
```

## 3. Збери нативний пакет

```sh
arclet new jumper "Jumper" --sdk %SDK%
arclet build jumper
```

Результат: `jumper/build/jumper.arc`. У звіті збірки: **Arclet OS ≥ 0.1.36 · SDK %SDK% · ABI 0.1**. Відкрий `jumper/main.cpp` у редакторі. Команди далі запускай з батьківської теки.

## 4. Перевір обидва екрани

```sh
arclet sim jumper --display mono --buttons core --frames 90 --snap 90 --out shots
arclet sim jumper --display color --frames 90 --snap 90 --out color
```

Симулятор компілює вихідний код на комп’ютері, а не запускає пакет. Порівняй `frame_00090.png` в обох теках із цими кадрами незміненої гри на Linux. macOS підтримується, але тут її не тестували.

<img class="arclet-shot" src="/Arclet-Docs/mono.png" alt="Jumper · Mono" />

<img class="arclet-shot" src="/Arclet-Docs/color.png" alt="Jumper · Color" />

Зі встановленою SDL2 запусти `arclet sim jumper --window`. Рухайся стрілками, стрибай клавішею Z. Заміни `vy = -7` на `vy = -5` і порівняй висоту стрибка. Перед перевіркою нового пакета перебудуй гру.

[Перевірити .arc у QEMU](/Arclet-Docs/uk/studio/) · [Опублікувати гру](/Arclet-Docs/uk/publish/)
