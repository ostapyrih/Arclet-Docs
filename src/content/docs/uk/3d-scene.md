---
title: "3D: моделі й проходи рендерингу"
description: "Перетвори OBJ перед збіркою, зареєструй один раз і обертай позою."
sidebar:
  label: "Моделі й проходи"
---

Візьми кристал із SDK %SDK%. На відміну від [першої сцени](../3d/), тут геометрія реєструється один раз, а кожного кадру малюється за номером у новій позі.

<img class="arclet-shot" src="/Arclet-Docs/graphics-gem.png" alt="Симулятор Color, кадр 30: синій гранований кристал під написом CRYSTAL." />

## Перетвори модель на комп’ютері

```sh
arclet new gem "Gem" --sdk %SDK%
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/%SDK%/sdk"
ART="$SDK/examples/crystal-lab/assets"
python3 "$SDK/tools/obj3d.py" "$ART/crystal.obj" gem/crystal.h \
  --materials "$ART/crystal.json" --namespace gem --scale 20
```

Вкажи `"display": ["color"]`, `"requires": {"features": ["3d"]}` та `"ram": 118784` у `gem/game.json`, як у [першій сцені](../3d/). Конвертер записує в `crystal.h` текстуру, матеріали, вершини й грані, а також `gem::load()`, яка їх реєструє й повертає номер сітки. Після зміни вихідної графіки повтори конвертацію. Консолі не потрібно розбирати OBJ.

- Розбий грані на трикутники перед експортом. Назви в `usemtl` мають збігатися з ключами JSON. Тут `shell` задає шлях до текстури P3 PPM відносно файлу JSON та затінення за Фонгом.
- Задай масштаб **до** перетворення на цілі числа. Без `--scale 20` на глибині Z = 96 модель заввишки лише кілька пікселів. Переконайся, що масштабовані координати вміщуються у знакові 16-бітні числа.
- Один повтор текстури займає 0…1024 по кожній осі, початок у верхньому лівому куті. Конвертер перевертає координату V з OBJ. Не перевертай її вдруге.

## Обертай позою

Заміни вміст `gem/main.cpp`:

```cpp
#include <arclet/arclet.h>
#include <arclet/r3d.h>
#include "crystal.h"

using namespace arc;

extern "C" int game_main(const SystemApi *) {
  if (!r3d::available() || !r3d::canvas()) return 2;
  const int32_t crystal = gem::load();
  if (crystal < 0) return 3;
  r3d::View view;
  view.clear = 0x0864;
  unsigned tick = 0;
  while (running()) {
    nextFrame();
    const auto yaw = int16_t(tick++ % 120 * 3);
    if (!r3d::begin(view) || !r3d::draw(crystal, r3d::Pose{{0, 0, 96}, yaw, 0, 0}, 1) || !r3d::end()) return 4;
    text("CRYSTAL", 4, 4, 254);
    endFrame();
  }
  return 0;
}
```

```sh
arclet sim gem --display color --frames 90 --snap 30,90 --out gem-color
arclet build gem
```

Кристал повертається на 3 градуси за кадр, камера стоїть у початку координат. Поки номер живий, драйвер читає масиви з `crystal.h`, тож не переміщуй їх; після зміни вершин виклич `r3d::touch`. Останній аргумент `draw` — тег: після `end` виклик `r3d::pick(80, 60)` повертає 1, поки кристал закриває центр.

## Тіні, скло й ефекти

Усе нижче йде між `begin` і `end` одного кадру; порядок роботи драйвер вибирає сам.

1. **Тіні:** `r3d::shadow(r3d::Shadow{})` кидає тіні від намальованих сіток картою тіней 64 × 64 над обмеженим об'ємом; з `kind = ARC_SHADOW3_PLANE` фігури проєктуються на підлогу. Сітку, яка не має кидати тінь, познач `ARC_DRAW3_NO_SHADOW`.
2. **Скло:** дай матеріалу `alpha` менше 255 або `ARC_BLEND_ADD`. Прозорі грані сортуються за центрами в просторі камери, а не попіксельно, тож скло, що перетинається, може виглядати неправильно.
3. **Ефекти:** `r3d::effect(ARC_FX3_BLOOM, 128)` просить ефект за назвою; їх застосовує `end` у порядку запиту. Які ефекти є в драйвера, каже `r3d::hasEffect`; почни з cel shading, якому не треба додаткового зображення.

Розглянь `arclet sim "$SDK/examples/crystal-lab" --display color --frames 120 --snap 28`. Із SDL2 заміни параметри кадрів і знімків на `--window`. A перемикає білінійну фільтрацію, B — карту тіней і тінь на підлозі. Порівнюй по одному параметру за тієї самої пози камери.

[API рендерингу](../sdk-ref-3d/) · [Ключові кадри й скінінг](../sdk-ref-3d-animation/) · [Повтор і знімки](../cli-test/)
