---
title: "Довідник CLI"
description: "Вибери спосіб встановлення та потрібні інструменти."
---

Для звичайного встановлення [почни тут](../start/). CLI працює й у терміналі VS Code без репозиторію прошивки.

## Встановлення без мережі

Завантаж чотири файли та звір кожен із `SHA256SUMS` відповідного релізу. Перенеси їх у порожній теці `wheelhouse/` на потрібну машину. Python і [компілятори](../start/) встанови окремо.

- [SDK](https://github.com/ostapyrih/Arclet-SDK/releases/tag/v0.1.1): `arclet_sdk_manager-0.1.1-py3-none-any.whl` + `arclet-sdk-0.1.0.zip`
- [CLI](https://github.com/ostapyrih/Arclet-CLI/releases/tag/v0.1.1): `arclet_cli-0.1.1-py3-none-any.whl`
- [Studio Core](https://github.com/ostapyrih/Arclet-Studio/releases/tag/v0.1.1): `arclet_studio_core-0.1.1-py3-none-any.whl`

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --no-index --find-links ./wheelhouse arclet-cli==0.1.1 arclet-studio-core==0.1.1
arclet sdk install 0.1.0 --archive wheelhouse/arclet-sdk-0.1.0.zip --archive-sha256 2a36b2de56c4d5afdd4973f1810704afd3597f33889a7ef0422f9949851b9cbb
arclet sdk list
```

Для самої збірки вилучи пакет Studio й аргумент `arclet-studio-core==0.1.1`. Вище перевіряємо байти ZIP. Окремий параметр `--sha256` перевіряє нормалізований вміст SDK.

## З узгоджених тегів

Альтернатива в новій теці та чистому віртуальному середовищі. Фіксуй тег: головна гілка може містити новішу SDK.

```sh
for repo in Arclet-SDK Arclet-CLI Arclet-Studio; do
  git clone --depth 1 --branch v0.1.1 "https://github.com/ostapyrih/$repo.git"
done
python -m pip install ./Arclet-SDK ./Arclet-CLI ./Arclet-Studio
arclet sdk install 0.1.0 --from ./Arclet-SDK
```

## Команди за призначенням

| Команда | Дія |
|---|---|
| `arclet sdk install` | Взяти точну версію з `game.json` у поточній теці. Список встановлених SDK: `sdk list`. |
| `arclet new jumper --sdk 0.1.0` | Створити проєкт. Для мережевого шаблону додай `--sessions` або `--world`. |
| `arclet build jumper --out dist` | Зібрати й підписати локально, без передачі на сервер. |
| `arclet sim jumper` / `arclet run --profiles` | Симулятор на комп’ютері / профілі емулятора прошивки. Потрібен Studio Core. |
| `arclet usb --help` / `arclet online --help` | Послідовний порт / параметри мережевого матчу в Studio. |
| `arclet login` / `arclet logout` | Авторизуватись у браузері / відкликати сесію. |
| `arclet upload jumper` | Перезібрати й завантажити приватно. Щоб передати точні байти готового пакета, вкажи шлях до `.arc`. |
| `arclet services --help` | Переглянути параметри синхронізації. Вона може змінювати локальні файли, віддалені налаштування й чернетку лістингу. |
