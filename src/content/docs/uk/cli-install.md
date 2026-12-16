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
curl -fL "$org/Arclet-SDK/releases/download/v0.1.4/arclet_sdk_manager-0.1.4-py3-none-any.whl" -o wheelhouse/arclet_sdk_manager-0.1.4-py3-none-any.whl
curl -fL "$org/Arclet-CLI/releases/download/v0.1.3/arclet_cli-0.1.3-py3-none-any.whl" -o wheelhouse/arclet_cli-0.1.3-py3-none-any.whl
curl -fL "$org/Arclet-Studio/releases/download/v0.1.2/arclet_studio_core-0.1.2-py3-none-any.whl" -o wheelhouse/arclet_studio_core-0.1.2-py3-none-any.whl
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==0.1.4 arclet-cli==0.1.3 arclet-studio-core==0.1.2
arclet --version
```

```sh
arclet sdk install 0.1.3
arclet sdk list
```

У списку має бути SDK гри `0.1.3`. Менеджер SDK — окремий пакет Python версії `0.1.4`. Перед встановленням менеджер перевіряє ZIP релізу.

## Встановлення без мережі

Завантаж потрібні файли й звір кожен із `SHA256SUMS` відповідного релізу. Перенеси їх у теці `wheelhouse/`; Python і [нативні компілятори](../start/) встанови окремо.

- [SDK Manager v0.1.4](https://github.com/ostapyrih/Arclet-SDK/releases/tag/v0.1.4): `arclet_sdk_manager-0.1.4-py3-none-any.whl` і `arclet-sdk-0.1.3.zip`
- [CLI v0.1.3](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v0.1.3): `arclet_cli-0.1.3-py3-none-any.whl`
- [Studio Core v0.1.2](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v0.1.2), необов’язково: `arclet_studio_core-0.1.2-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-sdk-manager==0.1.4 arclet-cli==0.1.3 arclet-studio-core==0.1.2
arclet sdk install 0.1.3 --archive wheelhouse/arclet-sdk-0.1.3.zip --archive-sha256 45076f753889521013a3126c531a1d2e134844e8a09ab8cbbfb849d1d862eb0c
arclet sdk list
```

Якщо машина потрібна лише для збірки, не додавай файл Studio та аргумент `arclet-studio-core==0.1.2`.

## Встановлення з тегів Git

Виконай ці команди в новій теці з активованим віртуальним середовищем. Бери узгоджені теги: вміст `main` може відрізнятися від релізу.

```sh
git clone --depth 1 --branch v0.1.4 https://github.com/ostapyrih/Arclet-SDK.git
git clone --depth 1 --branch v0.1.3 https://github.com/ostapyrih/Arclet-CLI.git
git clone --depth 1 --branch v0.1.2 https://github.com/ostapyrih/Arclet-Studio.git
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install 0.1.3 --from ./Arclet-SDK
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
