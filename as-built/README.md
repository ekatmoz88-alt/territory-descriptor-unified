# As-Built — Reverse Engineering

Раздел фиксирует только то, что подтверждается доступными исходниками, конфигурацией, трассировками и отчётами. Отсутствующие исходники и недоказанные связи явно отмечаются.

- [Обзор фактической реализации и границ компонентов](code-inventory.md)
- [External Case Service: модели персоны, SOAP-клиент и пробелы доказательств](umms-client.md)
- [MobileClient 1.40 — локальное хранение, SOAP и файловый обмен](module-mobile-as-built.md)
- [Адресная подсистема — модели, справочник типов и поиск ФИАС](address-subsystem.md)
- [SQLite Data Access Layer](sqlite-data-layer.md)
- [DbStationary — реестр исходников и доказательств](evidence/dbstationary-source-register.md)
- [USB 2014 — реестр дополнительных артефактов ModuleMobile, ModuleStationary и Printer](evidence/usb-2014-artifact-inventory.md)
- [C# / SQLite Data Access Layer Review](docs/data-access-review.md)
- [External Case Service: модель данных, идентификаторы, SQLite и файловый обмен](umms-data-model-storage-and-transfer.md)
- `SQLiteDataReaderEx — чтение типизированных значений`
- `SQLiteMaps — сопоставление строк SQLite с моделями`
- [OCR и распознавание шрифтов — реконструкция по исходным листингам](docs/ocr-font-recognition-review.md)
- [SymbolAnalyzator — анализ признаков символа и хэширование](ocr-symbol-analyzer.md)
- [Обмен файлами и MRZ](../architecture/data-exchange-and-mrz.md)
- [MRZ TD3 — структура, контрольные цифры и проверки](mrz-td3-spec.md)
- [Printer.exe — аудит формирования МЧЗ и печати паспорта](printer-mrz-audit.md)
- [Матрица трассировки As-Specified ↔ Architecture ↔ As-Built](traceability.md)

## Ключевые оговорки

- `ConnectionFactory.cs` относится только к SQLite DAL; это не реализация ПОШ ВБД.
- `External Case ServiceSearchPersonResultViewModel.cs` — модель представления результата поиска, не доказательство SOAP-клиента.
- `External Case ServiceNp.cs` в публичном дереве как исходный файл отсутствует. Доступны ссылки на него из диагностической трассировки и сгенерированной документации; этого недостаточно для реконструкции полного класса.
- PostgreSQL-модель из `data-model/` — реконструкция для проверки сценариев, а не производственная физическая схема.
