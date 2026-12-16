---
title: "login · upload · services · logout"
description: "Автентифікація, приватні збірки та двостороння синхронізація."
---

## arclet login · arclet logout

```text
arclet login [--network URL]
arclet logout [--network URL]
```

Створи в Developer Console проєкт із **тим самим ID**, що й у `game.json`. На macOS чи Linux увійди за кодом, який надрукує CLI. Окрема сесія для кожного сервера зберігається в macOS Keychain або Linux Secret Service (потрібні `secret-tool` і запущене сховище облікових даних). Не передавай код входу, пароль чи ключ підпису.

`login`, `logout`, `upload` і `services` приймають `--network URL` для іншого сервера. Для входу й наступних команд використовуй ту саму базову адресу: HTTPS або HTTP на loopback, без шляху до сторінки та облікових даних у URL.

`logout` відкликає токен для цього сервера й у разі успіху видаляє його зі сховища облікових даних.

## arclet upload

```text
arclet upload SOURCE [--nick NICK] [--network URL]
```

- `arclet upload PROJECT` перед завантаженням перезбирає проєкт; `arclet upload FILE.arc` надсилає байти готового файла без змін. Збірка **приватна**. Подання й публікація — окремі [кроки в Developer Console](../publish/).
- `upload --nick NICK` запитує пароль облікового запису для разового завантаження замість використання збереженої сесії. Це не заміна `login` для синхронізації.

## arclet services

```text
arclet services PROJECT [--network URL] [--watch] [--prefer local|remote]
```

`arclet services PROJECT` працює **в обидва боки**: може змінити `game.json`, локальні медіафайли, чернетку магазину й налаштування сервісів на сервері. Не надсилає вихідний код і не публікує лістинг. Збережи незакомічені зміни перед синхронізацією. `--watch` повторює її; зупини через Ctrl+C. Якщо є конфлікт, спочатку перевір різницю, потім вибери `--prefer local` або `--prefer remote`. Вибір діє для першої синхронізації, не на наступні конфлікти в режимі спостереження.

[Як завантажити приватну збірку](../cli-ship/)
