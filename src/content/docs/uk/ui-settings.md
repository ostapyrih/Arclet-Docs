---
title: "Game UI: налаштування й фокус"
description: "Зроби панель налаштувань із фокусом і підтвердження перезапуску."
sidebar:
  label: "Налаштування й фокус"
---

[HUD і діалог](../ui/) приймають ввід лише на одному екрані за раз. Тут стрілки вгору/вниз вибирають рядок, A і стрілки вліво/вправо змінюють тільки виділений елемент. B повертає назад без зміни значення.

## Відтвори дії в демопроєкті

Повний приклад `ui-kit` входить до SDK 0.1.2. Скопіюй його перед редагуванням:

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
cp -R "$SDK/examples/ui-kit" ui-demo
```

Збережи наступний запис як `settings-input.txt` поруч із папкою `ui-demo/`:

```text
1 B
2 -
5 DOWN
6 -
9 DOWN
10 -
13 A
25 -
29 A
30 -
33 DOWN
34 -
37 RIGHT
38 -
42 DOWN
43 -
48 B
49 -
52 DOWN
53 -
56 A
57 -
62 A+B
63 -
67 A
68 -
71 RIGHT
72 -
77 A
78 -
```

```sh
arclet sim ui-demo --display color --frames 90 --input settings-input.txt --snap 16,44,59,65,74,85 --out settings-color
arclet sim ui-demo --display mono --buttons core --frames 90 --input settings-input.txt --snap 16,44,59,65,74,85 --out settings-mono
arclet build ui-demo
```

| Кадр | Що перевірити |
| --- | --- |
| 16 | Налаштування відкрилися. Затиснута A з екрана паузи не вимкнула звук. |
| 44 | Звук вимкнено, Glow змістився на крок праворуч. Стрілка вниз не виділила недоступний Offline sync. |
| 59 | Діалог перезапуску починається з фокусу на **Cancel**. |
| 65 | A+B скасували дію й повернули на паузу. |
| 74 | A знову відкрила діалог. Стрілка вправо вибрала Restart. |
| 85 | A підтвердила перезапуск. Рахунок скинувся до нуля. |

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-settings-color.png" alt="Фокус на Glow, звук вимкнено" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-settings-mono.png" alt="Фокус на Glow, звук вимкнено" /><figcaption>Mono</figcaption></figure></div>

## Передавай ввід виділеному елементу

У гілці налаштувань у `ui-demo/main.cpp` змінна `in` містить результат `gate.update(raw)`. `leave` перемикає екран і викликає `gate.enter(raw)`, а `beep` подає сигнал тільки з увімкненим звуком.

```cpp
case Screen::Settings: {
  const Event e=settings.update(settings_menu,3,3,in);
  if (e.action==Action::Cancel) leave(Screen::Pause);
  else if (e.action==Action::Activate && e.index==0) { if (sound.update(in)) beep(); }
  else if (e.action!=Action::Focus && settings.focus==1) glow.update(in);
  break;
}
```

- `ListState` зберігає фокус і позицію прокручування. Передай число видимих рядків `rect.h / row_h` у `update`, а в `draw` відповідні прямокутник і висоту рядка. Вимкнені рядки видно, але не можна виділити. Якщо всі недоступні, `focus == -1`. На краях фокус не перестрибує на інший кінець списку.
- `Toggle` реагує на A. `Steps` приймає вліво/вправо та обмежує значення діапазоном 0…`maximum`. Передавай ввід тільки активному елементу. `Event.index` показує, який пункт вибрали. Методи малювання лише відображають стан, а не змінюють його.
- Елементи самі не записують значення на диск. Завантаж збережені значення перед відкриттям і [записуй налаштування](../sdk-ref-storage/) у вибраний момент, наприклад після «Застосувати».
- Змінюй макет, а не правила вводу. На Color інвентар показує список і деталі поруч, на Mono відкриває деталі окремо. Для макета користуйся `Painter::screen()` і `mono()`, а не фізичною роздільністю дисплея.

## Підтвердь скидання

Напиши, що саме буде скинуто. На вході виклич `confirm.reset()` та відфільтруй кнопки, якими відкрили діалог. Скидай дані **тільки** на `Action::Activate` від `confirm.update(in)`. Стрілки змінюють вибір, але не приймають його. A приймає виділений пункт, спочатку це Cancel. B скасовує дію, навіть якщо одночасно натиснути A.

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-confirm-color.png" alt="Фокус на Cancel перед перезапуском" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-confirm-mono.png" alt="Фокус на Cancel перед перезапуском" /><figcaption>Mono</figcaption></figure></div>

Із SDL2 спробуй `arclet sim ui-demo --display mono --window`. Відкрий Inventory, прокрути список повз Locked cache й повернись із Item Details. Окремий стан кожного списку зберігає активний рядок після повернення.

[HUD і зображення](../ui/) · [API списків і керування](../sdk-ref-ui/#ListState.update) · [Відтворення вводу](../cli-test/)
