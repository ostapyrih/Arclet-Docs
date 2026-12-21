---
title: "Arclet CLI"
description: "Практичні інструкції за завданням і довідник за командою."
---

Версії інструментів: **Arclet CLI %CLI%**, **SDK Manager %SDK_MANAGER%**, **ігровий SDK %SDK%** і необов’язковий **Studio Core %STUDIO%**. Якщо ще не встановив Python і компілятори, почни з [першої гри](../start/). CLI можна запускати в терміналі VS Code без репозиторію прошивки.

## Інструкції

- <span id="встановлення-без-мережі"></span><span id="встановлення-з-тегів-git"></span>[Встановити інструменти](../cli-install/) · Релізи, офлайн-архів або теги Git
- <span id="збери-й-перевір-гру"></span>[Зібрати перший пакет](../cli-build/) · Створення гри й перевірка .arc
- <span id="симулятор-емулятор-і-usb"></span>[Повторити тест](../cli-test/) · Знімки Mono та Color і перевірка прошивки
- [Завантажити приватну збірку](../cli-ship/) · Що отримає Developer Console

## Довідник команд

- <span id="встанови-конкретну-версію-sdk"></span>[`sdk install` · `sdk list`](../cli-ref-sdk/) · Джерела SDK та контрольні суми
- [`new` · `build` · `inspect`](../cli-ref-project/) · Параметри проєкту й пакета
- [`serve --stdio`](../studio/) · Інспектор, профайлер і сцени у Studio Core з CLI 0.2.2 або новішим
- <span id="sim"></span><span id="симулятор-на-компютері-arclet-sim-project"></span>[`sim`](../cli-ref-sim/) · Параметри симулятора й формат повтору
- <span id="нативна-прошивка-arclet-run-і-arclet-usb"></span>[`run` · `usb`](../cli-ref-run/) · Профілі плат і діагностика
- <span id="developer-console"></span>[`login` · `logout` · `upload` · `services`](../cli-ref-console/) · Вхід, збірки та синхронізація
- <span id="мережеві-ігри-й-хмарні-збереження-arclet-online-project---nick-nick"></span>[`online`](../cli-ref-online/) · Мережева гра й хмарні збереження
- [`cloud-data` · `rules` · `runtime`](../cli-ref-services/) · Доступ до Cloud Data, правила колекцій і Runtime-інстанси
- <span id="змінні-середовища-й-типові-помилки"></span>[Середовище й помилки](../cli-ref-environment/) · Шляхи, налаштування й діагностика

`arclet --version` показує версію CLI, `arclet --help` перелічує команди, а `arclet COMMAND --help` показує синтаксис. У довіднику `[ ]` позначає необов’язкові аргументи. Самі дужки не вводь.
