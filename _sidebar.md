# Document Processing Workstation / АРМ обработки досье

- [Overview](/)

## 1. As-Specified
- [Требования и спецификации](/specs/README.md)
- [ОКР «Reference Workstation Project»](/specs/okr-diskriptor-14.md)
  * [Контур ПОШ ВБД ↔ ВБД](specs/posh-vbd-gateway-spec.md)
- [Технические требования](/specs/technical-requirements.md)
- [Спецификации внутренних контуров](/specs/subsystems.md)
- [ПМИ / Методика испытаний](/specs/test-methodology.md)

## 2. Logical Architecture
- [Архитектура и интеграции](/architecture/README.md)
- [Контекст и границы АРМ](/architecture/context-and-boundaries.md)
- [Интеграции, файловый обмен и MRZ](/architecture/integration-and-file-exchange.md)

## 3. As-Built
- [Reverse Engineering](/as-built/README.md)
- [Инвентаризация кода](/as-built/code-inventory.md)
- [External Case Service client и модели персоны](/as-built/External Case Service-client.md)
  * [External Case Service SOAP Faults и исключения](as-built/External Case Service-soap-faults.md)
- [External Case Service — инвентаризация компонентов клиента](/as-built/External Case Service-descriptor-inventory.md)
- [Адресная подсистема — модели, справочник типов и поиск ФИАС](/as-built/address-subsystem.md)
- [MRZ TD3 — структура и контрольные цифры](/as-built/mrz-td3-spec.md)
- [Printer.exe — аудит формирования МЧЗ](/as-built/printer-mrz-audit.md)
- [SQLite Data Access Layer](/as-built/sqlite-data-layer.md)
- [DbStationary — реестр исходников и доказательств](/as-built/evidence/dbstationary-source-register.md)
- [C# / SQLite Data Access Layer Review](/as-built/docs/data-access-review.md)
- [ConnectionFactory — SQLite connection](/as-built/sources/DbStationary.Data/ConnectionFactory.md)
- [SQLiteDataReaderEx — typed column access](/as-built/sources/DbStationary.Data/SQLiteDataReaderEx.md)
- [SQLiteMaps — model mapping](/as-built/sources/DbStationary.Data/SQLiteMaps.md)
- [SQLiteCommandEx — command execution](/as-built/sources/DbStationary.Data/SQLiteCommandEx.md)
- [SQLiteCommandEx — parameter helpers](/as-built/sources/DbStationary.Data/SQLiteCommandEx_Params.md)
- [OCR и распознавание шрифтов](/as-built/docs/ocr-font-recognition-review.md)
- [SymbolAnalyzator — анализ признаков символа и хэширование](/as-built/ocr-symbol-analyzer.md)
- [Матрица трассировки](/as-built/traceability.md)

## 4. Verification
- [Результаты испытаний](/verification/README.md)
- [Матрица ТЗ–МИ–реализация](/verification/test-report-summary.md)
- [Реестр дефектов BUG-01–BUG-07](/verification/defect-register.md)
- [Матрица доказательств исходного проекта](/verification/verification-matrix.md)

## 5. Data Model
- [Модель данных](/data-model/README.md)
- [ERD — 24 прикладные таблицы](/data-model/reconstructed-erd.md)
- [Oracle: сверка логического и физического каталогов](/data-model/oracle-logical-vs-physical-reconciliation.md)
- [Миграции и SQL-тесты](/data-model/db/README.md)
- [Матрица трассировки SOAP ↔ БД](/data-model/soap-db-traceability.md)

## Repository
  * [Интерактивная карта ИБ (26 модулей)](explorer/territory-db-explorer.html ':ignore')
  * [Интерактивная ERD-схема (24 таблицы)](explorer/repository-erd-explorer.html ':ignore')
