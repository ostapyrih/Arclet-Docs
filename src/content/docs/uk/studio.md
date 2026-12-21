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

Створи чисте середовище Python, поклади перевірені файли кандидата в одну папку та виконай у ній команди нижче. Для комп’ютера потрібні компілятор C++17 і zlib. Для Runtime і профайлера також додай у PATH Node.js, clang++ із підтримкою wasm32 та wasm-ld. Контрольна сума нижче відповідає [кандидату SDK](https://github.com/ostapyrih/Arclet-SDK/commit/4fc994ec031ec78e330b4aff868f8e64cb149c1b).

```sh
python -m pip install arclet_sdk_manager-0.2.1-py3-none-any.whl arclet_cli-0.2.2-py3-none-any.whl arclet_studio_core-0.2.3-py3-none-any.whl
arclet sdk install 0.2.1 --archive arclet-sdk-0.2.1.zip --archive-sha256 533515f50c1915f1a6e11f0eb0561a0462cac2281fd034493f5917444b8a2671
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

## Інспектор і профайлер Runtime

Запусти один процес `arclet serve --stdio`. Заміни шлях на шлях до своєї копії прикладу з SDK. Надсилай по одному рядку й чекай відповіді на кожен. Для цього прикладу залиш середовище Local.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"project.open","params":{"path":"/path/to/profile-demo"}}
{"jsonrpc":"2.0","id":2,"method":"inspector.subscribe","params":{"enabled":true}}
{"jsonrpc":"2.0","id":3,"method":"profile.start","params":{}}
{"jsonrpc":"2.0","id":4,"method":"session.start","params":{"service":"runtime","players":[1,2]}}
```

Дочекайся завершення операції. Зіставляй події інспектора за `requestId`. Окремий запит може завершитися, поки гра ще працює.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"inspector.list","params":{"service":"runtime","player":"Player 1"}}
{"jsonrpc":"2.0","id":2,"method":"profile.read","params":{"rpc":"step"}}
{"jsonrpc":"2.0","id":3,"method":"profile.export","params":{}}
```

Інспектор зберігає останні 256 завершених запитів і всі активні. Перевіряй тривалість `durationUs`, код `code`, джерело `source` і причину `reason`. В експорт не потрапляють дані входу й вміст документів. Зміна проєкту чи середовища очищає історію. У Local додавай гравців через `player.add` і вибирай через `player.select`. Команда `data.reset` стирає локальні тестові дані й історію.

Демогра робить 32 виклики step. Лише перший гравець переходить на інший інстанс. Для повільного виклику порівняй `serverUs` (виконання WASM), `queueUs` (очікування в черзі) і `clientUs` (час до отримання відповіді грою). Керуй записом через `profile.pause` і `profile.resume` під час гри. Запусти запис і гру ще раз. Передай номери записів у `before` і `after` методу `profile.compare`. Перш ніж порівнювати перцентилі, перевір кількість пропущених подій у `lost`.

## Development через USB

Потрібна Breadboard Mono з довіреною прошивкою розробника, Wi-Fi і прив’язаним профілем. Встанови pyserial, закрий інші монітори порту й увійди на той самий сервер Network, що й консоль. Скопіюй `database-demo` у власний проєкт. Вкажи його ID, увімкни Database у Development і дозволь власнику читати, створювати й оновлювати документи у приватній колекції `diagnostics`. Відкрий проєкт через `project.open`, запусти `project.build` і дочекайся завершення. В іншому терміналі з папки проєкту виконай `arclet upload build/my-game.arc`, підставивши свій ID. Збережи саме цю збірку.

Підстав порт із відповіді `devices.list`.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"environment.set","params":{"name":"Development"}}
{"jsonrpc":"2.0","id":2,"method":"inspector.subscribe","params":{"enabled":true}}
{"jsonrpc":"2.0","id":3,"method":"devices.list","params":{}}
{"jsonrpc":"2.0","id":4,"method":"session.start","params":{"target":"usb","port":"/dev/ttyUSB0","service":"database"}}
```

Після події `running` натисни A для запису й повторного читання. Перше читання може повернути 404. Перевір `inspector.list` і натисни HOME. Спроба з іншим пакетом або гравцем без доступу має завершитися відмовою. Після помилки залишається Development. Цей запуск через USB недоступний у симуляторі й QEMU. Наскрізна перевірка на Mono ще попереду.

Для Files візьми `files-demo`, увімкни Files з окремою приватною колекцією і вибери сервіс `storage`. Ліміт документа Database становить 4096 байтів. Files передає потоком файли від 1 байта до 8 МіБ у межах правил проєкту. Для великих файлів на Mono потрібні прошивка з потоковою передачею і вільне тимчасове сховище. Вміст перевіряє лише Network.

Для профілювання Runtime у Development власник передає HTTPS-адресу в `network` і хеш завантаженої збірки в `buildSHA512` методу `profile.start`. Читай дані через `profile.read` і виклич `profile.stop` протягом п’яти хвилин. Не надсилай токени через RPC.

## Проєкти зі сценами та Орбіта

Для команд сцен потрібна [версія Core з репозиторію](https://github.com/ostapyrih/Arclet-Studio/tree/db659db/examples/orbit), новіша за описаний вище кандидат 0.2.3. Виконай команди в окремому середовищі зі встановленими залежностями кандидата, CLI та SDK. Тест перевіряє граф сцен і запускає написану на C++ гру на 120 кадрів в обох режимах дисплея.

```sh
git clone https://github.com/ostapyrih/Arclet-Studio.git
cd Arclet-Studio
git checkout db659dbdd61c5d3767b13aaec3b551794a8574e0
python -m pip install --force-reinstall --no-deps .
python tests/scene_smoke.py
arclet serve --stdio
```

Перевір, чи в `core.info.methods` є `scene.initialize`. Надішли ці запити з кореня репозиторію.

```jsonl
{"jsonrpc":"2.0","id":1,"method":"core.info","params":{}}
{"jsonrpc":"2.0","id":2,"method":"project.open","params":{"path":"examples/orbit"}}
{"jsonrpc":"2.0","id":3,"method":"project.validate","params":{}}
{"jsonrpc":"2.0","id":4,"method":"scene.references","params":{"id":"level"}}
{"jsonrpc":"2.0","id":5,"method":"scene.trace","params":{"buttons":["a","b"]}}
```

Очікуваний маршрут — `["menu","level","menu"]`. У списку посилань побачиш перехід із кнопки запуску. Перевіряй цей список перед видаленням сцени. Він охоплює лише зв’язки в графі. Симулятор виконує `main.cpp`. Зміни у графі впливають на маршрут перевірки, а поведінку гри поки задає C++.

| Файл | Як редагувати |
| --- | --- |
| `game.json`, `assets.json` | Залиш SDK 0.2.1 і вимоги гри в першому файлі. Після переміщення графіки онови шляхи в другому. |
| `studio.json` | Вкажи `schema` зі значенням 1, ID початкової сцени в `start` і відповідність стабільних ID назвам спрайтів чи зображень SDK в `assets`. |
| `scenes/*.scene.json`, `prefabs/*.prefab.json` | Задай `schema`, `id`, `name` і `objects`. Кожен об’єкт має ID, назву й компоненти. Необов’язковий `parent` вказує на об’єкт у цьому ж документі, а `prefab` містить ID шаблону. |
| `assets/`, `scripts/` | Зберігай вихідні ресурси й залиш місце під C++ скрипти. Стан вікон і кеш тримай окремо від графа. |

Кожен компонент має `id` і `type`. Для `Position2D` задай цілі координати `x` та `y`, для `Sprite` вкажи ID ресурсу в `asset`, для `Transition` — кнопку в `button` і ID цільової сцени в `target`. ID мають бути унікальні в усьому проєкті. Зберігай їх після перейменування чи переміщення файлів. Запусти `project.validate`, щоб знайти відсутні посилання, повтори ID та цикли вкладення.

Щоб додати першу сцену до наявної гри на SDK 0.2.1, відкрий її й виклич `scene.initialize` без параметрів. Переглянь `create` і `directories`. Для підтвердження передай отриманий хеш у `confirm` під час повторного виклику. Маніфест, ресурси й авторський `game_main` залишаться без змін. [Повні правила полів](https://github.com/ostapyrih/Arclet-Studio/blob/db659db/PROTOCOL.md#scene-authoring-v1).

## Редагування сцени через Core

Використовуй окрему копію Орбіти. Для автоматичного тесту без графічної оболонки запусти `python tests/editor_smoke.py` з кореня репозиторію Studio. Щоб пройти сценарій вручну, продовж сесію stdio з відкритою Орбітою. Перевір наявність `editor.apply` у `core.info.methods`. Якщо `editor.open` поверне `recovery: true`, спершу виклич `editor.recover`.

Створи бонусну сцену, скопіюй у неї ціль, додай кнопку повернення і пересунь оригінал цілі. Надсилай по одному запиту й перевір значення `applied`, перш ніж продовжити.

```jsonl
{"jsonrpc":"2.0","id":6,"method":"editor.open","params":{}}
{"jsonrpc":"2.0","id":7,"method":"editor.apply","params":{"changes":[{"op":"create","id":"bonus","name":"Bonus"},{"op":"copy","id":"goal","scene":"bonus"},{"op":"add","id":"bonus","value":{"id":"return_button","name":"Back","components":[{"id":"return_menu","type":"Transition","button":"b","target":"menu"}]}},{"op":"set","id":"spawn","field":"x","value":32}]}}
{"jsonrpc":"2.0","id":8,"method":"editor.undo","params":{}}
{"jsonrpc":"2.0","id":9,"method":"editor.redo","params":{}}
{"jsonrpc":"2.0","id":10,"method":"editor.references","params":{"id":"menu"}}
{"jsonrpc":"2.0","id":11,"method":"editor.preview","params":{"id":"prize"}}
{"jsonrpc":"2.0","id":12,"method":"editor.run","params":{"scene":"bonus","display":"mono","frames":90}}
```

Один Undo скасовує всю групу змін. Redo відновлює ті самі ID. Останній запит одразу запускає Bonus. Подія `running` вказує шлях до спільного буфера кадрів. Графічний клієнт може показати кадри й передати натискання B через `session.input` з ID цієї операції та значенням 32 у `buttons`. У терміналі видно події. Перш ніж зберігати, дочекайся `finished`.

```jsonl
{"jsonrpc":"2.0","id":13,"method":"editor.compare","params":{}}
{"jsonrpc":"2.0","id":14,"method":"editor.save","params":{}}
```

Порожнє порівняння означає, що файли на диску збігаються з початковою версією. Якщо `saved` має значення false, переглянь різницю між файлами на диску та чернеткою в `conflicts`. Скопіюй потрібні правки з відповіді `editor.open` перед викликом `editor.reload` із `discard: true`. Ця команда видаляє чернетку. Повтори свої зміни на новій версії.

| Завдання | Як виконати |
| --- | --- |
| Змінити властивості | Передай у `changes` операцію `set` з ID, полем і значенням. Якщо посилання хибне, переглянь наявні поля діагностики `diagnostic.file`, `scene`, `object`, `field` і `reason`. |
| Дублювати об’єкт | Виклич `duplicate` з ID об’єкта в тій самій сцені. Для копії без батьківського об’єкта передай в `copy` цільову сцену. Обидві операції створюють нові ID об’єкта й компонентів. |
| Імпортувати графіку | Поклади PNG в `assets/`. Використай `{"op":"import","id":"star","asset":{"name":"star_icon","type":"sprite","file":"assets/star.png"}}`. Вкажи цей ID у Sprite. Спрайти й зображення конвертує SDK. Зміна палітри оновлює залежні від неї прев’ю. |
| Під’єднати код | Створи `scripts/control.cpp`. Додай компонент `{"id":"control","type":"Script","source":"scripts/control.cpp"}` через `add` з ID об’єкта. Core перевіряє посилання. Для виконання скриптів увімкни режим, описаний нижче. |
| Відновити роботу після збою | Після кожної успішної групи Core оновлює журнал у `ARCLET_HOME/studio/editor`. Знову відкрий проєкт і виклич `editor.recover`. Перед збереженням перевір конфлікти. Undo тримає до 50 груп протягом поточного процесу. |

Тимчасовий перегляд показує спрайти, позиції, екземпляри шаблонів і переходи за кнопками. Він має окремі збереження й залишає авторський C++ без змін. Повний перелік методів є у [протоколі редактора](https://github.com/ostapyrih/Arclet-Studio/blob/db659db/PROTOCOL.md#local-scene-editor).

## Виконання сцен у грі

Використовуй [Scene Run із SDK 4fc994e](https://github.com/ostapyrih/Arclet-SDK/commit/4fc994e) та Core db659db. Ранні архіви кандидатів із такими самими номерами версій ще не мають компілятора сцен. Встанови SDK у чистий каталог і звір контрольну суму ZIP вище. Скопіюй приклад із `sdk/examples/scene-run` в установленому SDK до папки, доступної для запису.

Виконай першу команду з репозиторію Studio для нативної збірки та симуляції. Для другої додатково потрібні образ розробника H1 і QEMU, налаштовані за інструкцією нижче. Для обох потрібен набір інструментів Xtensa.

```sh
python tests/scene_game_smoke.py
python tests/scene_game_smoke.py --qemu h1
```

Натисни A для входу на рівень, ще раз A для збору предмета і B для повернення з рахунком 1. Натисни A для повторного входу на відновлений рівень і B для повернення з рахунком 0. Автотест порівнює знімки кадрів і перевіряє обидва рахунки. У QEMU він також перевіряє, чи лічильник внутрішньої пам’яті гри після кожного рівня повертається до того самого значення.

**Увімкни генерацію явно.** Почни з прикладу. Коли в `studio.json` є `runtime`, SDK генерує `game_main`. Перед увімкненням винеси стару точку входу за межі джерел збірки. Без цього параметра проєкти на кшталт Орбіти зберігають власну точку входу. Для обох збірок `prepare_project` генерує таблиці в каталозі збірки. Під час кадру гра не розбирає JSON.

Зареєструй кожен скрипт у `runtime.scripts`, задавши шлях, тип C++ та оголошення полів. Визнач поведінку в просторі імен `game_scripts` у C++ і заповни відповідні `values` компонента Script. Інспектор підтримує знакові 32-бітні цілі, логічні значення й посилання на об’єкти тієї ж сцени або шаблону. Перед надсиланням запитів відкрий копію Scene Run через `project.open`.

```jsonl
{"jsonrpc":"2.0","id":15,"method":"project.validate"}
{"jsonrpc":"2.0","id":16,"method":"editor.apply","params":{"changes":[{"op":"field","id":"control","field":"speed","value":2}]}}
{"jsonrpc":"2.0","id":17,"method":"editor.run","params":{"scene":"level","frames":90}}
```

Перегляд компілює вибрану сцену зі значеннями чернетки. Після завершення сесії виклич `editor.save`, щоб зміни потрапили в наступний пакет. Запускай лише довірений C++.

Рушій прив’язує посилання до викликів створення. Кожен кадр зчитує ввід, активує нові об’єкти, викликає оновлення, перевіряє перетини прямокутників, малює й знищує видалені об’єкти. `world.spawn` використовує місця, зарезервовані в `runtime.spare`. Виклик `world.go("menu", score)` передає ціле в `world.carry`. У destroy звільняй ресурси, виділені скриптом. Увімкни `runtime.metrics`, щоб бачити час переходів і лічильники пам’яті гри. Час у QEMU не прогнозує швидкодію плати. [Життєвий цикл і приклади SDK](https://github.com/ostapyrih/Arclet-SDK/commit/4fc994e).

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
