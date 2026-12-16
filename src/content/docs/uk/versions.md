---
title: "Версії та сумісність"
description: "Що оновлювати, а що фіксувати у проєкті."
---

| Компонент | Версія | Де перевірити |
|---|---|---|
| CLI, Studio Core | 0.1.2 | `arclet --version`; `python -m pip list` |
| Менеджер SDK | 0.1.3 | `python -m pip list` |
| Опублікована SDK гри | 0.1.2 | `game.json` → `sdk`; `arclet sdk list` |
| Game UI та PNG | [SDK 0.1.2](../ui/) | 0.1.1 не публікувалась |
| Нативний ABI | 0.1 | Контракт `SystemApi` |
| Arclet OS | [0.1.37](https://github.com/ostapyrih/Arclet/releases/tag/v0.1.37) | Прошивка на пристрої; `system_version()` |
| Реліз гри | Визначаєш ти | `game.json` → `version`; підвищуй для кожного релізу |

## Де живе код?

[SDK](https://github.com/ostapyrih/Arclet-SDK) містить заголовки, засоби збірки та код, що входить у гру. [Arclet OS](https://github.com/ostapyrih/Arclet/tree/v0.1.37) реалізує системні виклики й завантажує пакет. Оновлення CLI не змінює SDK проєкту, консоль чи готову гру. Щоб поширити зміни коду на боці гри, перебудуй її.

Для OS 0.1.37 орієнтуйся на **ABI 0.1**. [Завантажувач](https://github.com/ostapyrih/Arclet/blob/v0.1.37/os/kernel/native_abi.h) не приймає експериментальний ABI 0.0 або молодший номер вище підтримуваного. Окремо перевір платформу й дисплей. SDK 0.1.2 записує консервативний мінімум **Arclet OS 0.1.36**. `min_system` у `game.json` може підвищити, але не знизити цей мінімум. Це не версія ABI. Наявні проєкти зберігають пін SDK; для нових завантажень онови пін і перебудуй .arc.

[Arclet Network](https://github.com/ostapyrih/Arclet-Network) відповідає за облікові записи, проєкти, приватні збірки, перевірки й онлайн-сервіси. [Store](https://github.com/ostapyrih/Arclet-Store) поширює опублікований каталог. Для локальної розробки вони не потрібні.
