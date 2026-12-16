---
title: "Game UI"
description: "Зроби ігровий індикатор і діалог із портретом для Mono та Color."
sidebar:
  label: "HUD і діалоги"
---

Намалюй індикатор корпусу над космічною станцією. Потім відкрий діалог так, щоб те саме натискання не закрило його. **Ігровий SDK 0.1.2** містить `<arclet/ui.h>` і конвертер `image`. Вони не додають функцій до ABI прошивки й не змінюють меню Arclet. Версія 0.1.1 лишилася попередньою і не вийшла публічно; звичайні PNG-спрайти працювали вже в 0.1.0. Дивись [сумісність версій](../versions/).

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-hud-color.png" alt="Індикатор корпусу над станцією" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-hud-mono.png" alt="Індикатор корпусу над станцією" /><figcaption>Mono</figcaption></figure></div>

## Підготуй приклад

[Встанови CLI та SDK](../cli-install/). Скопіюй демопроєкт у робочий каталог, щоб не змінювати кеш SDK:

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
cp -R "$SDK/examples/ui-kit" dock
```

Залиш `dock/assets.json` і `dock/art/`. Заміни вміст `dock/game.json`:

```json
{
  "sdk": "0.1.2",
  "id": "dock",
  "name": {
    "en": "Dock",
    "uk": "Док"
  },
  "version": "0.1.0",
  "type": "native",
  "author": "Arclet",
  "license": "MIT",
  "genre": "demo",
  "display": [
    "mono",
    "color"
  ],
  "requires": {
    "buttons": [
      "a",
      "b"
    ]
  }
}
```

Заміни вміст `dock/main.cpp`:

```cpp
#include <arclet/arclet.h>
#include <arclet/ui.h>
#include "assets.h"

using namespace arc::ui;

extern "C" int game_main(const SystemApi *sys) {
  const bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16)) return 1;
  sys->gfx_palette(0, courier_palette_count, courier_palette);
  static constexpr uint8_t levels[256] = {0, 0, 0, 4, 7, 8, 9, 16, 9, 10, 16, 13, 13, 8, 11, 0};
  if (mono) sys->gfx_mono_map(levels);
  const Theme theme = mono ? Theme{} : Theme{1, 4, 7, 6, 10, 10, 0, 2};
  const int w = arc::width(), h = arc::height();
  InputGate gate;
  bool talking = false;
  uint16_t hull = 75;
  arc::frameRate(30);
  while (arc::running()) {
    arc::nextFrame();
    const Input raw = Input::read(*sys);
    const Input in = gate.update(raw);
    if (talking && (in.press(ARC_BTN_A) || in.press(ARC_BTN_B))) {
      talking = false;
      gate.enter(raw);
    } else if (!talking && in.press(ARC_BTN_A)) {
      talking = true;
      gate.enter(raw);
    } else if (!talking && in.press(ARC_BTN_B)) {
      hull = hull >= 25 ? hull - 25 : 100;
    }

    arc::clear(mono ? 0 : 1);
    {
      Painter ui(*sys, theme);
      ui.image({4, h / 3, w - 8, mono ? 16 : 25}, station_strip);
      ui.icon({4, 4, 9, 9}, Icon::Heart);
      ui.meter({16, 6, (w - 24) / 2, 6}, hull, 100);
      ui.label({w - 48, 5, 42, 8}, "HULL", Text::Body, ARC_ALIGN_RIGHT);
      const Rect keys{4, h - 10, w - 8, 8};
      if (talking) {
        const Rect box{4, mono ? 16 : 34, w - 8, mono ? 34 : 65};
        ui.panel(box);
        const int portrait = mono ? 31 : 48;
        ui.image({box.x + 2, box.y + 2, portrait, box.h - 4}, pilot);
        const int x = box.x + portrait + 5;
        ui.label({x, box.y + 4, w - x - 8, 11}, "MIRA", Text::Title);
        ui.label({x, box.y + 17, w - x - 8, 15}, "Gate 09 is open.");
        ui.softkeys(keys, "A Close", "B Back");
      } else {
        ui.softkeys(keys, "A Talk", "B Hit");
      }
    }
    arc::endFrame();
  }
  return 0;
}
```

## Перевір обидва дисплеї

Збережи `dock-input.txt` поруч із папкою `dock/`. Числа задають кадри, а `-` відпускає кнопки.

```text
1 B
2 -
10 A
30 -
40 A
41 -
```

```sh
arclet sim dock --display color --frames 90 --input dock-input.txt --snap 3,20,45 --out dock-color
arclet sim dock --display mono --buttons core --frames 90 --input dock-input.txt --snap 3,20,45 --out dock-mono
arclet build dock
```

B пошкоджує корпус до відкриття діалогу. У кадрі 20 видно Міру, хоча A ще затиснута. У кадрі 45 знову видно HUD із тим самим станом корпусу, що в кадрі 3. Для ручного тесту із SDL2 запусти `arclet sim dock --display color --window`: поза діалогом B завдає шкоди, а всередині повертає назад.

<div class="arclet-shot-pair"><figure><img class="arclet-shot" src="/Arclet-Docs/ui-dialogue-color.png" alt="Міра з кольоровим портретом і реплікою" /><figcaption>Color</figcaption></figure><figure><img class="arclet-shot" src="/Arclet-Docs/ui-dialogue-mono.png" alt="Міра з контрастним портретом і реплікою" /><figcaption>Mono</figcaption></figure></div>

## Малюй інтерфейс після світу

- Оновлюй ввід раз на кадр через `arc::nextFrame()`. Зберігай стан екрана й `InputGate` поза циклом. При переході передай у `gate.enter()` початковий стан кнопок. Лише активний екран отримує відфільтрований ввід.
- Спочатку намалюй світ, потім створи `Painter` і намалюй індикатори та діалог. Покажи результат одним викликом `arc::endFrame()`. У [3D](../3d/) малюй UI після `blit()` і вибери індекси теми під поточну палітру, а не завантажуй палітру з цього демо.
- `Painter` малює прямо на полотні. Він обнуляє камеру, відкриває все полотно й вибирає малий шрифт. Деструктор застосовує переданий `Restore`, а не відновлює попередній стан автоматично. Якщо далі малюєш світ, передай потрібні зміщення, область відсікання та шрифт.

## Одне зображення, два макети

Запис портрета у `dock/assets.json`:

```json
{"type": "image", "name": "pilot", "file": "art/pilot.png",
 "size": [44, 46], "mono_file": "art/pilot-mono.png",
 "mono_size": [29, 28], "mono_colors": [0, 7]}
```

| Поле | Що змінює |
| --- | --- |
| `size`, `mono_size` | Розмір у пікселях, 1–256 по кожній осі. Типово Mono бере розмір Color. |
| `fit`, `mono_fit` | `contain` додає поля, `cover` обрізає, `stretch` змінює пропорції. Якщо `mono_fit` немає, використовується `fit`. |
| `mono_file` | Окремий PNG усередині проєкту. Якщо його немає, Mono генерується з Color. |
| `mono_threshold`, `mono_colors` | Поріг яскравості (типово 128) та індекси темного й світлого кольорів (типово `[0, 7]`). |
| `mono_dither` | Впорядковане растрування для Mono з Color. Не поєднуй із `mono_file`. |
| `bpp` | Для Color 4 (типово) або 8. Для Mono завжди 4. Палітра конвертера й гри має бути однакова. |

Конвертер створює два індексовані спрайти. Альфа нижче 128 означає прозорість; для неї зарезервовано індекс 15 (4 bpp) або 255 (8 bpp). Портрет займає **1 432 байти пікселів**: 22 × 46 плюс 15 × 28, без метаданих. У пакет входять обидва варіанти. `Painter::image` центрує й обрізає готову картинку без масштабування чи декодування PNG. Якщо текст не вміщається, дай йому більше місця або додай розрив рядка. Автоматичного переносу немає.

<span id="повний-приклад-панелі-зі-списком"></span>

**Далі:** [Налаштування й фокус](../ui-settings/) · [Довідник UI](../sdk-ref-ui/) · [Інші ресурси](../sdk-assets/) · [Малювання світу в 2D](../2d/)
