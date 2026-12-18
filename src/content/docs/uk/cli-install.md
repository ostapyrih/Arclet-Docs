---
title: "Встановлення інструментів"
description: "Встанови CLI і точну версію SDK з мережею або без неї."
---

Почни в новій теці на Linux або macOS. Потрібні Python 3.10+, curl, локальний компілятор C++17 та заголовки zlib. Плата, обліковий запис і графічний редактор не потрібні.

## Із релізів

Обери **один** спосіб встановлення. Якщо є інтернет, візьми ці сумісні пакети. Studio Core потрібен лише для симуляції, QEMU, USB або мережевих тестів.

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

```sh
arclet sdk install %SDK%
arclet sdk list
```

У списку має бути SDK гри `%SDK%`. Менеджер SDK — окремий пакет Python версії `%SDK_MANAGER%`. Перед встановленням менеджер перевіряє ZIP релізу.

## Встановлення без мережі

Завантаж потрібні файли й звір кожен із `SHA256SUMS` відповідного релізу. Перенеси їх у теці `wheelhouse/`; Python і [нативні компілятори](../start/) встанови окремо.

- [SDK Manager %SDK_TAG%](https://github.com/ostapyrih/Arclet-SDK/releases/tag/%SDK_TAG%): `arclet_sdk_manager-%SDK_MANAGER%-py3-none-any.whl` і `arclet-sdk-%SDK%.zip`
- [CLI v%CLI%](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v%CLI%): `arclet_cli-%CLI%-py3-none-any.whl`
- [Studio Core v%STUDIO%](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v%STUDIO%), необов’язково: `arclet_studio_core-%STUDIO%-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==%SDK_MANAGER% arclet-cli==%CLI% arclet-studio-core==%STUDIO%
arclet sdk install %SDK% --archive wheelhouse/arclet-sdk-%SDK%.zip --archive-sha256 %SDK_ZIP_SHA256%
arclet sdk list
```

Якщо машина потрібна лише для збірки, не додавай файл Studio та аргумент `arclet-studio-core==%STUDIO%`.

## Встановлення з тегів Git

Виконай ці команди в новій теці з активованим віртуальним середовищем. Бери узгоджені теги: вміст `main` може відрізнятися від релізу.

```sh
git clone --depth 1 --branch %SDK_TAG% https://github.com/ostapyrih/Arclet-SDK.git
git clone --depth 1 --branch v%CLI% https://github.com/ostapyrih/Arclet-CLI.git
git clone --depth 1 --branch v%STUDIO% https://github.com/ostapyrih/Arclet-Studio.git
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install %SDK% --from ./Arclet-SDK
```

## Перевір компілятори для обох цілей

Окремо розпакуй **уніфікований Xtensa** для своєї системи з [релізів Espressif](https://github.com/espressif/crosstool-NG/releases) (перевірено 15.2.0+20251204). Обери архів Xtensa ESP ELF, не RISC-V. Якщо пакет уже встановлено через PlatformIO, використай типовий шлях нижче. Інакше вкажи абсолютний шлях до розпакованої теки `bin`.

```sh
export ARCLET_TOOLCHAIN="${PLATFORMIO_CORE_DIR:-$HOME/.platformio}/packages/toolchain-xtensa-esp-elf/bin"
for chip in esp32 esp32s3; do
  for cc in gcc g++; do
    "$ARCLET_TOOLCHAIN/xtensa-$chip-elf-$cc" --version
  done
done
```

[Параметри SDK](../cli-ref-sdk/) · [Створити й зібрати гру](../cli-build/)
