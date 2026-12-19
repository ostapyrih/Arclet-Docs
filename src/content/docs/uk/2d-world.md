---
title: "2D: карта, зіткнення й камера"
description: "Прокручуй карту, зупини героя перед стіною й залиш індикатор на місці."
sidebar:
  label: "Карта й зіткнення"
---

Створи другий проєкт командою `arclet new wall "Wall" --sdk %SDK%`. Залиш ті самі [вимоги до кнопок і ресурси шаблону](../2d/). Тепер розмір світу становить **256 × 64** пікселі. Камера йде за персонажем, доки він не натрапить на стіну. Напис не рухається.

<img class="arclet-shot" src="/Arclet-Docs/graphics-wall.png" alt="Симулятор Mono, кадр 90: персонаж біля стіни, індикатор показує WALL." />

## Побудуй карту

Кожен байт карти задає номер кадру в наборі тайлів. Тут тайл 0 непрохідний, а `ARC_NO_COLOR` означає порожню клітинку. Тайл 8 × 8 за глибини 4 біти на піксель займає чотири байти на рядок. Світлі пікселі є тільки в перших двох рядках, але зіткнення враховує весь тайл. Заміни вміст `wall/main.cpp`:

```cpp
#include <arclet/arclet_2d.h>
#include "assets.h"

using namespace arc::d2;

extern "C" int game_main(const SystemApi *sys) {
  const bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16)) return 1;
  static constexpr uint8_t pixels[32] = {0x77, 0x77, 0x77, 0x77, 0x70, 0, 0, 7};
  const ArcSprite tiles{8, 8, 4, ARC_NO_COLOR, 1, pixels};
  uint8_t cells[32 * 8];
  for (auto &id : cells) id = ARC_NO_COLOR;
  for (int col = 0; col < 32; ++col) cells[7 * 32 + col] = 0;
  cells[6 * 32 + 22] = cells[5 * 32 + 22] = 0;
  const ArcTilemap world{32, 8, 8, 8, cells};  // 32 x 8 tiles of 8 x 8 pixels
  const int32_t tile_image = arc::image(tiles), hero_image = arc::image(hero);
  auto solid = [](uint8_t id) { return id == 0; };
  Rect body{8, 56 - hero.h, hero.w, hero.h};
  Motion motion;
  Animation walk{hero.frames, 120};
  arc::frameRate(30);
  while (arc::running()) {
    const auto dt = arc::nextFrame();
    const int dir = int(arc::held(ARC_BTN_RIGHT)) - int(arc::held(ARC_BTN_LEFT));
    const auto step = motion.stepContacts(world, body, dir * 90, 0, dt, solid);
    if (motion.active()) walk.advance(dt);
    else walk.reset();

    arc::clear(mono ? 0 : 1);
    follow(world, body, arc::width(), arc::height()).apply();
    arc::tilemap(tile_image, world, 0, 0);
    arc::draw(hero_image, walk.frame, body.x, body.y);
    arc::camera(0, 0);
    arc::text(step.touching & ContactRight ? "WALL" : "GO RIGHT", 4, 4, 7);
    arc::endFrame();
  }
  return 0;
}
```

## Перевір зупинку

```sh
printf '1 RIGHT\n81 -\n' > replay.txt
arclet sim wall --display color --frames 90 --input replay.txt --snap 30,90 --out wall-color
arclet sim wall --display mono --buttons core --frames 90 --input replay.txt --snap 30,90 --out wall-mono
arclet build wall
```

- Стовпець 22 починається на `22 × 8 = 176`. Персонаж завширшки 12 пікселів зупиниться на `x = 164`, бо права межа не входить до прямокутника. Після відпускання кнопки має залишитися напис **WALL**.
- `hit` показує, з якого боку рух заблокували на цьому кроці. `touching` показує дотик у кінцевій позиції навіть без руху. Для перевірки опори використовуй `step.grounded()`, а не тільки удар об підлогу. Вертикальна швидкість тут нульова, сили тяжіння немає.
- Зберігай окремий `Motion` для кожного персонажа. Він накопичує дробові зміщення, перевіряє шлях спершу по X, потім по Y і скидає залишок на заблокованій осі. Після телепортації викликай `reset()`. Межа карти непрохідна. Взаємодію з предметами й іншими персонажами визначає гра.

## Намалюй світ та інтерфейс

`follow` не дає камері виходити за межі карти. На Color під рівнем висотою 64 пікселі залишиться вільне місце. Камера зміщує карти й спрайти, **але не** графічні примітиви. Щоб обвести об’єкт у світі за допомогою `arc::rect`, відніми координати камери. Перед малюванням спрайтів інтерфейсу обнули зміщення.

Для кількох персонажів склади масив `ActorSprite` і передай в `depth` координату Y на рівні ніг. `drawActors` сортує масив на місці за зростанням. За рівних значень почерговість зберігається. Якщо для логіки гри важливий початковий порядок, заведи окремий масив для малювання.

Спробуй гру з SDK: `arclet sim "${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk/examples/firefly-hollow" --display mono --buttons core --frames 90`. Із SDL2 заміни `--frames 90` на `--window` і утримуй B для ривка.

[API руху та камери](../sdk-ref-2d/) · [Спрайти й карти](../sdk-ref-graphics/) · [Інтерфейс поверх гри](../ui/)
