# TODO_DOCS — очередь документации

Трекер ведётся в ветке `docs-update`. Галочка означает, что соответствующая страница присутствует в этой ветке и её коммит подтверждён. GitHub Pages будет проверен отдельно после финального PR в `main`.

## Очередь из пяти пунктов

- [x] **1. SQLiteDataReaderEx** — `as-built/sources/DbStationary.Data/SQLiteDataReaderEx.md`. Документация сверена с исходником `SQLiteDataReaderEx.cs`; ссылка добавлена в боковое меню и оглавление As-Built.
- [x] **2. SQLiteMaps** — `as-built/sources/DbStationary.Data/SQLiteMaps.md`. Девять мапперов сверены с `SQLiteMaps.cs`; `AddressXmlModel` описан отдельно от UMMS address DTO и UI-поиска; ссылки добавлены в навигацию As-Built.
- [x] **3. Oracle: логический каталог и физическая спецификация** — `data-model/oracle-logical-vs-physical-reconciliation.md`. Коммит в `docs-update` ранее принят.
- [x] **4. UMMS Descriptor: инвентаризация контрактов и границ доказательств** — `as-built/umms-descriptor-inventory.md`. Коммит: `e28825c458a7d7ffb3a50ecc78a61f32b8a7e744`.
- [x] **5. MRZ TD3: формат, контрольные цифры и тестовые границы** — `as-built/mrz-td3-spec.md`. Коммит добавляется вместе с этой записью.

## Правила продолжения

- Работать только в ветке `docs-update`; не коммитить и не выполнять push в `main`.
- Закрывать каждый пункт отдельным тематическим коммитом.
- Перед созданием/обновлением файлов проверять актуальный HEAD и содержимое целевых файлов.
- Не отмечать пункт выполненным до проверки наличия страницы и коммита в `docs-update`.
- Docsify-маршруты и GitHub Pages проверять после финального PR в `main`.
