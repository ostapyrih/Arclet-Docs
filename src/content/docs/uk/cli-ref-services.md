---
title: "cloud-data · rules · runtime"
description: "Команди власника для доступу до Cloud Data, правил колекцій і Runtime-інстансів."
---

Ці команди змінюють онлайн-сервіси проєкту. Спершу увійди через [`arclet login`](../cli-ref-console/) як власник проєкту; потрібен CLI 0.1.9. Щоб звернутися не до production, а до іншого сервера, додай `--network URL`.

## arclet cloud-data

```text
arclet cloud-data {status|enable|disable|apply} [--project ID]
                  [--env development|testers|production] [--kind database|files]
                  [--file FILE] [--network URL]
```

Показує або змінює, чи можуть ігри користуватися Cloud Database (`--kind database`, типово) чи Cloud Files (`--kind files`) в одному середовищі. Типово доступ вимкнений і задається окремо для кожного проєкту, сервісу й середовища. `apply` бере налаштування з JSON-файлу замість прапорців:

```json
{"version":1,"project":"my-game","environment":"testers","kind":"files","enabled":true}
```

Збірка гри не може сама ввімкнути сервіс. Той самий перемикач є в Developer Console → **Services → Cloud Database** або **Cloud Storage**.

## arclet rules

```text
arclet rules {status|export|validate|preview|apply} --project ID
             --env development|testers|production --collection NAME
             [--kind database|files] [--scope private|shared]
             [--file FILE] [--revision N] [--network URL]
```

Керує правилами доступу колекції як версіонованим JSON-файлом — це ті самі правила, що на вкладці **Rules** у Developer Console. `validate` перевіряє файл без мережі, `preview` показує зміну й поточну ревізію, а `apply` вимагає цю ревізію (`0` для колекції без явних правил), тож не перезапише новішу правку. Застосування правил не вмикає сервіс. [Формат правил](https://github.com/ostapyrih/Arclet-Network/blob/main/docs/cloud-data-rules.md).

```sh
arclet rules preview --project my-game --env testers --collection scores --scope shared --file scores.rules.json
arclet rules apply --project my-game --env testers --collection scores --scope shared --file scores.rules.json --revision 0
```

## arclet runtime

```text
arclet runtime --project ID [--network URL] list
arclet runtime --project ID configure TEMPLATE --version VERSION --seats N
               [--limit N] [--idle-seconds S] [--allow-players]
               [--on-demand] [--always-on]
arclet runtime --project ID start TEMPLATE KEY
arclet runtime --project ID {stop|restart|events} INSTANCE_ID
arclet runtime --project ID retire --yes INSTANCE_ID
```

Реєструє [Runtime-інстанси](../matchmaking/#runtime-інстанси) й керує ними. `configure` закріплює зареєстровану версію збірки WASM і кількість місць; `--allow-players` дозволяє приєднуватися гравцям з Arclet ID, `--on-demand` дає грі запускати відсутні ключі, `--always-on` тримає інстанси без гравців запущеними. Шаблон можна змінити, лише поки жоден його інстанс не працює. `stop` і `restart` від’єднують гравців; `retire` прибирає зупинену реєстрацію і звільняє її ключ, але не дані гри. Перед ключем, що починається з `-`, став `--`:

```sh
arclet runtime --project my-game start overworld -- '-128:-128'
```
