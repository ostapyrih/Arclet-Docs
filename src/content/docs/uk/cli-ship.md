---
title: "Надіслати гру"
description: "Надішли сорси та стеж за збіркою для кожної консолі."
---

Увійди за кодом, який надрукує CLI. Окрема сесія для кожного сервера зберігається в Windows Credential Manager, macOS Keychain або Linux Secret Service (потрібні `secret-tool` і запущене сховище облікових даних). Не передавай код входу, пароль чи ключ підпису.

## Надішли сорси

```sh
arclet login
arclet projects create jumper
arclet upload jumper
```

[`projects create`](../cli-ref-console/#arclet-projects) потрібна один раз: вона закріплює ID гри з `game.json` за твоїм акаунтом. `upload` пакує проєкт в один `.arcb`, надсилає його й чекає, поки Arclet збере гру для кожної консолі:

```text
Uploaded jumper 1.0.0, sources 3f9c1a7be204
https://arclet.ostapyrih.com/developer/games/jumper/?view=builds
  esp32: built, 5800 bytes, 8d1e02c4b7aa
  esp32s3: built, 5868 bytes, 51f0be93d6c1
```

Ctrl+C зупиняє лише очікування. Щоб побачити стан, виконай ту саму команду ще раз: ті самі сорси ніколи не створять другого релізу. Для цілі, що не зібралась, команда покаже вивід компілятора й завершиться з помилкою.

## Спершу зазирни в пакет

```sh
arclet bundle jumper
arclet build jumper/build/jumper-1.0.0.arcb --target esp32s3
arclet upload jumper/build/jumper-1.0.0.arcb
```

`bundle` показує `source_digest`, який позначає реліз. У пакеті є `game.json`, сорси, асети, бібліотеки й ліцензії, але ніколи немає `build/` чи локальних даних Studio. Той самий проєкт завжди дає той самий digest.

Збірки лишаються приватними до [подання й публікації](../publish/). На спільному комп’ютері виконай `arclet logout`. Команда `services` для завантаження не потрібна.

[Параметри входу, завантаження і синхронізації](../cli-ref-console/)
