---
title: "API гри та ресурси"
description: "Маніфест, цикл кадру, керування та ресурси."
---

## Розбери game.json

Збережи поля шаблону [Jumper](../start/). Нижче витяг для власної гри. Унікальний `id` має збігатися з проєктом Developer Console. Не змінюй його між релізами.

```json
{
  "sdk": "0.1.2",
  "id": "jumper",
  "type": "native",
  "version": "0.1.0",
  "display": ["color", "mono"],
  "name": { "en": "Jumper", "uk": "Стрибунець" }
}
```

## Керуй циклом кадру

Щоб відокремити проблему малювання, у **копії** стартового проєкту заміни `main.cpp` цим тестом. Утримуй стрілку вправо, щоб рухати квадрат. HOME завершує цикл.

```cpp
#include <arclet/arclet.h>
extern "C" int game_main(const SystemApi *sys) {
  bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16)) return -1;
  arc::frameRate(30);
  int x = 0;
  while (arc::running()) {
    arc::nextFrame();
    if (arc::held(ARC_BTN_RIGHT)) x = (x + 1) % (arc::width() - 7);
    arc::clear(0);
    arc::fillRect(x, 12, 8, 8, 7);
    arc::endFrame();
  }
  return 0;
}
```

Для разової дії використовуй `pressed`, для безперервного руху `held`. Додаткові кнопки перевіряй через `caps()`. Зберігай важливі зміни одразу, а не лише під час виходу. У шаблоні є приклади `saveRead`, `saveWrite`, `note`, `music` та `tr`.

## Перетворення й підпис

У `assets.json` шаблону описано PNG зі спрайтами, переклади та мелодію. Збірка й симуляція перетворюють їх на `assets.h`. Редагуй джерела, не згенерований заголовок. Приклад елемента масиву:

```json
{"type":"sprite","name":"hero","file":"hero.png","frame":[12,12],"bpp":4}
```

Перша збірка створює ключ розробника в `$ARCLET_HOME/keys` (типово `~/.arclet/keys`). Збережи захищену резервну копію. Шлях до власного ключа можна задати в `ARCLET_SIGN_KEY`. Не коміть ключів або результатів збірки. Підпис розробника не дозволяє публікацію без перевірки.

[SystemApi](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/engine/include/arclet/system_api.h) · [API](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/uk/api.md) · [Assets](https://github.com/ostapyrih/Arclet-SDK/blob/v0.1.3/sdk/docs/uk/assets.md)
