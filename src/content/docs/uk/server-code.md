---
title: "Серверний код"
description: "Нехай сервер гри вирішує, що зберегти в Database і Files."
---

Гравець може змінити свою копію гри, тож важливий рахунок чи покупку має вирішувати сервер. Серверний код — це один файл C++ у твоєму проєкті. Arclet Network виконує його в ізольованому середовищі, і він має повний доступ до [Cloud Database](../cloud-database/) і [Cloud Files](../cloud-files/) своєї гри. Правила колекцій обмежують лише гравців.

Потрібен **ігровий SDK 0.2.6** або новіший, а на консолі — **Arclet OS 0.2.22** або новіша. Скомпільований сервер не потрапляє на консолі: його зберігає лише Arclet Network.

## Виклик із гри

1. У `game.json` вкажи `"server": "server/server.cpp"`, додай `"cloud-database"` до `requires.features` і дозволь серверний код: `"sessions": {"max_players": 4, "player_create": false, "relay": false, "wasm": true}`.
2. У Developer Console увімкни Database для середовища й створи приватну колекцію `progress` з правилами `{"version": 1, "read": "isOwner"}`: гравець читає, пише лише сервер.
3. Напиши `server/server.cpp`:

```cpp
#include <arclet/cloud_server.h>

arc::Task finish(arc::Call &call) {
  int points;
  if (!call.read(points) || points < 0 || points > 1000) co_return;  // відмова

  arc::Document<128> mine;
  auto got = co_await arc::database.get("progress", "me", mine);
  if (!got && !got.missing()) co_return;
  if (points > mine.integer("best", -1)) mine.set("best", points);
  if (!co_await arc::database.put("progress", "me", mine)) co_return;
  call.reply(int(mine.integer("best")));
}

ARC_SERVER_CALL(call) {
  if (call.is("finish")) return finish(call);
  return {};
}

int arc_event(int, int, int) { return 0; }  // у цій грі немає матчів
```

4. У грі один раз після запуску відкрий Database: вистачить і відсутнього документа. Так сервер дізнається, яка збірка запущена. Потім викликай:

```cpp
arc::Services server;
// Новий nonce з 8–12 знаків для кожної дії. Повторюй його, лише щоб повторити ту саму дію.
server.rpc("finish", nonce, &points, sizeof points);
// Щокадру: server.poll(), доки не буде ненульовий. 200: відповідь у server.value().
```

Повна гра — `examples/server-demo` в SDK.

- `co_await` чекає на відповідь і нічого не блокує.
- Без `call.reply(...)` виклик відхилено з кодом 409, і жоден його запис не збережено. Інакше всі записи зберігаються разом.
- Вхідні дані — до 64 байтів, відповідь — до 128. Повтор із тим самим nonce протягом години поверне першу відповідь і нічого не збереже вдруге.
- `call.account` — перевірений гравець. Перевіряй кожне значення, яке надсилає гра.

## Database і Files

| Виклик | Що робить |
|---|---|
| `database.get(collection, key, document)` | Читає JSON-об’єкт у `arc::Document<N>` |
| `database.put(collection, key, document)` | Записує його поверх наявного |
| `files.read(...)`, `files.write(...)` | Те саме для байтів, наприклад цілої `struct` |
| `erase(collection, key)` | Видаляє |
| `list(...)`, `all(...)` | Ключі одного гравця або всіх гравців, до 100 за раз |

- При успіху результат істинний. Інакше перевір `missing()`, `conflict()` або `status`.
- `.at(revision)` пише лише поверх цієї ревізії, а `.at(0)` лише створює. Використовуй це, коли один об’єкт змінюють кілька гравців.
- `database.of(account)` вибирає об’єкти іншого гравця в приватній колекції. У виклику за замовчуванням це той, хто викликав.
- `Document` має `integer`, `number`, `boolean`, `text`, `raw`, `set`, `setRaw`, `remove` і `has`.

## Матчі й Runtime

Ті самі виклики працюють у матчі та в [Runtime-інстансі](../matchmaking/#runtime-інстанси). Ігровий цикл на них не чекає. Завантаж світ на старті й збережи наприкінці:

```cpp
static struct World { int day; } world;
static bool loaded;

static arc::Task load() {
  auto got = co_await arc::files.read("worlds", "main", &world, sizeof world);
  loaded = got || got.missing();
}
static arc::Task save() { co_await arc::files.write("worlds", "main", &world, sizeof world); }

ARC_SESSION_INIT(unsigned) { load(); return 1; }
int arc_event(int event, int seat, int size) {
  if (!loaded) return 0;  // світ ще завантажується
  if (event == ARC_FINISH) save();
  return 0;
}
```

Світ, що працює довго, зберігай ще й час від часу. Коли інстанс зупиняється, сервер чекає на останнє збереження до 3 секунд. Тут немає того, хто викликав, тому приватній колекції потрібен `.of(account)`.

## Обмеження

- Виклик має до 2 секунд і 50 мс процесорного часу. Гравець може зробити 300 викликів за хвилину в одній грі.
- Документ — до 4096 байтів, файл — до 8 МіБ.
- Один модуль — до 1 МіБ коду й 1 МіБ пам’яті. Глобальним об’єктам потрібні константні початкові значення.
- Перед include можна задати `ARC_CLOUD_MAILBOX` (8192) для більших документів і `ARC_CLOUD_MEMORY` (32768) для більшої кількості задач.

## Перевірка

Studio виконує той самий серверний код із локальними Database і Files: запусти гру з **Runtime**. Колекції й правила бери з `studio/database.json` і `studio/storage.json`. Потім перевір у Development або Testers зі справжнім Arclet ID.
