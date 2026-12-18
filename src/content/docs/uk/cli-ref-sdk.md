---
title: "sdk install · sdk list"
description: "Фіксація версії, вибір джерела та контрольні суми."
---

## arclet sdk install

```text
arclet sdk install [VERSION] [--from SDK_DIR | --commit FULL_SHA | --archive SDK_ZIP]
                   [--archive-sha256 ZIP_HASH] [--sha256 PAYLOAD_HASH]
```

Поза проєктом `sdk install` і `new` типово використовують SDK **%SDK%**. У теці з `game.json` команда `sdk install` без аргументу читає точну версію з цього файла. Явно вказана версія встановиться поряд з іншими та не змінить прив’язку проєкту. `arclet build` використовує вже вказану версію і не завантажує SDK самостійно.

`arclet sdk install VERSION` завантажує саме цей SDK з каталогу опублікованих версій і перевіряє контрольні суми. Якщо потрібної версії нема в каталозі, онови менеджер або вкажи одне довірене джерело:

| Джерело | Команда |
| --- | --- |
| Локальна копія | `arclet sdk install VERSION --from SDK_DIR` |
| Точний Git-коміт | `arclet sdk install VERSION --commit FULL_SHA`. Потрібні Git і робочий SSH-доступ до `ostapyrih/Arclet-SDK`; вкажи повний 40-символьний ID, не гілку чи тег. |
| ZIP без мережі | `arclet sdk install VERSION --archive SDK_ZIP --archive-sha256 ZIP_HASH`. Бери контрольну суму з довіреного джерела. |

Можна вибрати лише одне джерело. `--archive-sha256` перевіряє байти ZIP, а `--sha256` — нормалізований вміст SDK. Інший вміст не може замінити вже встановлений SDK з тією самою версією. Для експериментів задай окрему `ARCLET_HOME`.

`--archive-sha256` потребує `--archive`. У разі успіху побачиш шлях і суму нормалізованого вмісту. Якщо `game.json` існує, але версію не задано, вкажи її явно або виправ маніфест.

## arclet sdk list

```text
arclet sdk list
```

Виводить по одній версії та шляху до кожного SDK у `$ARCLET_HOME/sdks`. Порожній результат означає, що локальних версій там немає. Це не перелік доступних завантажень.

[Як встановити інструменти](../cli-install/)
