# DbStationary — реестр исходников и доказательств

## Область

Реестр фиксирует опубликованный набор исходников слоя SQLite `DbStationary.Data`. Сам факт наличия файла подтверждает только доступность конкретного текста для статического анализа. Он не доказывает, что всё приложение собирается, что файл входит в конкретный установленный binary или что поведение наблюдалось во время выполнения.

**Снимок репозитория:** `81e337d74635d34b5cfea47b49feab5ba99841fe`.

## Опубликованные исходники

| ID | Исходник | Blob SHA | Что подтверждает |
|---|---|---|---|
| DBS-SRC-001 | [ConnectionFactory.cs](../sources/DbStationary.Data/ConnectionFactory.cs) | `2ea039820b57a9a3d705a8b7f1858e7350e26563` | Формирование строки подключения, фабричный экземпляр, создание/открытие и возврат connection |
| DBS-SRC-002 | [SQLiteCommandEx.cs](../sources/DbStationary.Data/SQLiteCommandEx.cs) | `06e2d4f7bc6d544ca8c6c97c6399921218a45b38` | Создание и выполнение команд, области освобождения, reader lifetime, переназначение параметров |
| DBS-SRC-003 | [SQLiteCommandEx_Params.cs](../sources/DbStationary.Data/SQLiteCommandEx_Params.cs) | `1f5c0eacac989ef46de3d76ad7728afe6cd96023` | Создание параметров и типизированные helper-методы, включая GUID |
| DBS-SRC-004 | [SQLiteDataReaderEx.cs](../sources/DbStationary.Data/SQLiteDataReaderEx.cs) | `f22f9dd94478e1bffc771ed2a9bce7614e6be70e` | Кэш ordinal, типизированные getter-ы, generic cast и обработка NULL |
| DBS-SRC-005 | [SQLiteMaps.cs](../sources/DbStationary.Data/SQLiteMaps.cs) | `9d842bd597d06c26f9bf3709930a59d8fe49d119` | Сопоставление полей reader с моделями, формат `CaseGUID`, имена полей `Login`, `Password`, `RoleCode` |

## Утверждение → доказательство

| ID | Утверждение | Источник | Статус | Ограничение |
|---|---|---|---|---|
| DBS-CLM-001 | Фабрика хранит один connection в статическом экземпляре и возвращает его | DBS-SRC-001, строки 11–33 | Source-based | Не доказывает потокобезопасность |
| DBS-CLM-002 | Конструктор фабрики открывает connection; в классе нет метода close/dispose | DBS-SRC-001, строки 18–33 | Source-based | Внешнее управление ресурсом не исследовано |
| DBS-CLM-003 | Время жизни command различается между перегрузками методов выполнения | DBS-SRC-002, строки 92–280 | Source-based | Последствия для всех вызывающих участков не проверены |
| DBS-CLM-004 | `AsDataReader()` возвращает reader из области `using` | DBS-SRC-002, строки 220–228 | Source-based; дефект следует из области видимости | Runtime-тест не выполнен |
| DBS-CLM-005 | Число параметров проверяется через `Debug.Assert` до позиционного присваивания | DBS-SRC-002, строки 286–293 | Source-based | Release-конфигурация и поведение caller не проверены |
| DBS-CLM-006 | `GetStringNullable()` преобразует database NULL в пустую строку | DBS-SRC-004, строки 58–64 | Source-based | Влияние на предметную логику неизвестно |
| DBS-CLM-007 | `CaseModelMap` ожидает строковый `CaseGUID` и вызывает `Guid.Parse` | DBS-SRC-005, строки 24–41 | Source-based | Реальные значения БД и полный путь сохранения не подтверждены |
| DBS-CLM-008 | `UserModelMap` сопоставляет поля `Login`, `Password`, `RoleCode` | DBS-SRC-005, строки 15–22 | Source-based | Реальные значения и формат пароля не исследованы |

## Пробелы доказательств

| ID | Недостающий источник | Для чего нужен | Статус |
|---|---|---|---|
| DBS-GAP-001 | Исходники provider-классов, включая `CaseProvider.cs` | Проверка транзакций, SQL-вызовов, параметризации и обработки ошибок на уровне приложения | Evidence required |
| DBS-GAP-002 | `MainDB.db3` или проверенный экспорт `sqlite_schema` / DDL | Проверка таблиц, колонок, ограничений и фактического представления GUID/дат | Evidence required |
| DBS-GAP-003 | Полные определения моделей и связанные библиотеки | Проверка совместимости mapping и nullability | Evidence required |
| DBS-GAP-004 | `.sln`, `.csproj`, версии зависимостей и лог сборки | Воспроизводимость сборки и целевой runtime | Evidence required |
| DBS-GAP-005 | Фокусные тесты или runtime traces | Проверка disposal, concurrency, parameter reuse, conversions и GUID round-trip | Evidence required |
| DBS-GAP-006 | Полный source tree и inventory конфигураций | Полный аудит приложения и безопасности | Evidence required |

## Правила ревью

- Разделять требования, наблюдения по исходнику, выводимые риски и runtime-результаты.
- Привязывать source-based утверждения к конкретному файлу и ревизии.
- Не описывать риск как доказанный runtime-сбой без теста.
- Не публиковать реальные учётные данные, персональные данные, ключи или production connection settings.
- Не дублировать объяснения: повторные упоминания должны ссылаться на этот реестр и исходный обзор.

## Статус

- Инвентаризация пяти опубликованных файлов: **Verified**.
- Статический анализ этих файлов: **Source-based**.
- Анализ provider-классов: **Evidence required**.
- Проверка физической схемы БД: **Evidence required**.
- Сборка и runtime-проверка полного приложения: **Not verified**.
- Полный privacy/security review всех материалов репозитория: **Not verified**.
