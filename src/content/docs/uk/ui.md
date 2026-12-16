---
title: "Створення інтерфейсу гри"
description: "Віджети й підготовка PNG для Mono та Color."
---

[Game UI API](../sdk-ref-ui/) · [Покажчик символів](../sdk-symbols/)

Віджети `<arclet/ui.h>` та конвертер ресурсів `image` увійшли до SDK 0.1.2. SDK 0.1.1 існувала як попередній код, публічного пакета цієї версії не було. Звичайні PNG-спрайти працювали вже в 0.1.0.

Після [встановлення](../start/) запусти демо з установленої SDK. Для власних змін спочатку скопіюй приклад за межі кешу.

```sh
SDK="${ARCLET_HOME:-$HOME/.arclet}/sdks/0.1.2/sdk"
arclet build "$SDK/examples/ui-kit" --out ui-demo
arclet sim "$SDK/examples/ui-kit" --display mono --frames 90
arclet sim "$SDK/examples/ui-kit" --display color --frames 90
```

Спробуй `--window` замість `--frames 90`. A відкриває діалог, B ставить на паузу. В інвентарі Color показує деталі поруч, Mono відкриває їх окремо. Зберігай стан меню між кадрами. Якщо продовжуєш малювати світ, передай попередні камеру, область відсікання та шрифт.

## Одне зображення, два макети

```json
{"type":"image","name":"pilot","file":"art/pilot.png",
 "size":[44,46],"fit":"contain","mono_file":"art/pilot-mono.png",
 "mono_size":[29,28],"mono_colors":[0,7]}
```

Додай елемент до `assets.json` зі своїми файлами. `contain` додає поля, `cover` обрізає, `stretch` змінює пропорції. Перетворення відбувається під час збірки. Віджет центрує й обрізає готовий спрайт, не масштабує його в кадрі.

## Повний приклад панелі зі списком

Візьми [стартову гру](../start/) як основу проєкту й заміни `main.cpp`. Керування та стан меню належать грі. Зберігай стан між кадрами й обирай дію за активним рядком, а не за першим доступним.

```cpp
#include <arclet/arclet.h>
#include <arclet/ui.h>

extern "C" int game_main(const SystemApi *sys) {
  using namespace arc::ui;
  const bool mono = sys->display_class() == ARC_DISPLAY_MONO;
  if (sys->gfx_begin(mono ? ARC_GFX_MONO : ARC_GFX_COLOR16) < 0) return 1;
  constexpr Entry rows[] = {{"Play"}, {"Locked", false}, {"Exit"}};
  ListState menu;
  bool played = false;
  while (arc::running()) {
    arc::nextFrame();
    const auto event = menu.update(rows, 3, 3, Input::read(*sys));
    if (event.action == Action::Cancel ||
        (event.action == Action::Activate && event.index == 2)) break;
    if (event.action == Action::Activate && event.index == 0) played = true;
    arc::clear(0);
    {
      const int width = arc::width();
      Painter ui(*sys);
      ui.panel({4,4,width-8,56});
      menu.draw(ui, {8,9,width-16,30}, rows, 3, 10);
      ui.softkeys({8,45,width-16,10}, played ? "Played" : "A Select", "B Exit");
    }
    arc::endFrame();
  }
  return 0;
}
```

A вибирає пункт, B виходить, Up/Down пропускають недоступні рядки. Для вкладених панелей використовуй `InputGate` під час переходу, щоб натискання відкриття не активувало перший елемент. `Confirm` починає зі скасування; перед повторним відкриттям скинь стан. Малювання панелі не показує кадр. Обмеж область життя `Painter`, щоб відновити камеру, відсікання й шрифт (передай стан явно, якщо типові значення не підходять).

Для ресурсу `pilot` підключи `assets.h` і виклич `ui.image({8, 8, 40, 32}, pilot)` через painter. Зображення центрується й обрізається. Якщо потрібен особливий силует у високому контрасті, додай `mono_file`. Інакше налаштуй `mono_threshold` або застосуй впорядкований `mono_dither` до текстури. Варіант 4 bpp займає приблизно `ceil(width / 2) * height` байтів плюс метадані. Обидва варіанти входять у пакет. Mono завжди 4 bpp. Для прозорості UI резервує індекс 15 (4 bpp) або 255 (8 bpp). Консоль не декодує PNG.

Інші файли описано в [ресурсах](../sdk-assets/), а малювання світу під UI — у розділах [2D](../2d/) та [3D](../3d/).
