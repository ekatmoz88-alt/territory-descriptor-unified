# SQLite Data Access Layer

## Область анализа

`ConnectionFactory.cs` находится в `DbStationary.Data` и относится к SQLite Data Access Layer. Его нельзя трактовать как реализацию ПОШ ВБД или внешнего UMMS SOAP-интеграционного контура.

## Связанные исходники

- `ConnectionFactory — source and as-built analysis`
- `Original C# file`
- `SQLiteCommandEx — command execution and result mapping`
- `Original C# command source`
- `SQLiteCommandEx — parameter helpers`
- `Original parameter source file`
- `SQLiteDataReaderEx.cs`
- `SQLiteMaps.cs`

## Подтверждённая граница

Данные файлы подтверждают наличие локального слоя доступа к SQLite. Они не подтверждают структуру промышленной Oracle-БД, протокол обмена с ВБД или SOAP endpoint UMMS.


## Проверка физических таблиц и содержимого

Физический DDL таблиц `DocumentXml`, `AddressXml` и `CaseXml` дополнительно проверен по локальным файлам `ModuleStationary.db3` версий 1.33 и 1.40. Для версии 1.40 выполнены подсчёты строк и сверка внешних идентификаторов в отдельных столбцах с XML в `DataXml`.

Ключевые результаты:
- `DocumentXml`: 36 строк; 28 заполненных `DocumentID` совпадают с `<DocumentId>` в XML, 8 значений NULL.
- `AddressXml`: 56 строк; `AddressID` NULL во всех строках, но `UmmsAddressId` присутствует в XML.
- `CaseXml`: 284 строки; `CaseID` NULL во всех строках, но `UmmsCaseId` присутствует в XML.

Мапперы читают XML из `DataXml`; локальный row ID оболочки не переносится автоматически в `UmmsCaseModel.Id`, `UmmsDocumentModel.Id` или `UmmsAddressModel.Id`.

Подробный DDL, проверенные количества, поведение INSERT/SELECT, путь передачи `dat.umms` и матрица доказательств: [UMMS: модель данных, идентификаторы, SQLite и файловый обмен](./umms-data-model-storage-and-transfer.md).

## Связь с `DbStationary.Providers.CaseProvider` и таблицей `CaseXml`

По результатам анализа исходников (`DbStationary.Providers.CaseProvider`, `SQLiteMaps.cs`, `ConnectionFactory.cs`) и файлов `ModuleStationary.db3` подтверждены следующие особенности работы с таблицей `CaseXml`:

- **Роль провайдера:** класс `DbStationary.Providers.CaseProvider` использует SQLite-слой (`ConnectionFactory.cs`, `SQLiteCommandEx`) для локального хранения и чтения дел стационарной станции (`UmmsCaseModel`, `UmmsPersonModel`, `UmmsDocumentModel`, `UmmsAddressModel`).
- **DDL и запись (`InsertCaseXml`):** в таблице `CaseXml` подтверждён столбец `Declarent INT` наряду с `DossierID`, `DataXml`, `CaseID` и датой создания. Метод `InsertCaseXml` записывает `DossierID`, `DataXml`, `Declarent` и `Created` (столбец `CaseID` в SQL `INSERT` не передаётся); после вставки локальный SQLite row ID присваивается `UmmsCaseModel.Id`.
- **Чтение и маппинг (`LoadCases` и `CaseXmlModelMap`):** при загрузке дел `LoadCases` читает строки `CaseXml` и разделяет выборки связанных дел на две категории по значению `Declarent` (при пустом результате возвращает `null`, исключения логируются через `UmmsLogger` и пробрасываются далее). Маппер `CaseXmlModelMap` считывает оболочку строки, но не переносит отдельный столбец `Declarent` и внешние ID-столбцы в восстановленную модель — сама модель десериализуется из `DataXml`.
- **Транзакционный риск:** по результатам ревью кода (`data-access-review.html`) зафиксировано, что `ConnectionFactory.cs` возвращает общий экземпляр соединения (singleton без видимой блокировки), на котором `CaseProvider.cs` открывает транзакции.

### Границы подтверждения по полю `Declarent`

Подтверждён только тип столбца (`Declarent INT`), его участие в `InsertCaseXml` и разделении выборок при загрузке в `LoadCases`. Точная бизнес-семантика числовых значений `Declarent` и правила их валидации в серверной или SOAP-логике по исследованным материалам не установлены.

## Граница вывода

Подтверждён только DDL и фактическое содержимое исследованных таблиц и локальных файлов БД. Это не полная схема всех таблиц системы и не физическая схема серверной ведомственной БД. Причина NULL в `AddressXml.AddressID` и происхождение 25 ненулевых значений `UmmsCaseModel.Id` пока не установлены.

Кроме того, поведение `DbStationary.Providers.CaseProvider` в данном разделе описано по материалам ревью и аналитических выписок; сами исходные коды provider-классов отсутствуют в репозитории и требуют отдельного подтверждения (см. [`DBS-GAP-001`](./evidence/dbstationary-source-register.md#пробелы-доказательств)).

Отсутствие эталонного файла `MainDB.db3` и проверенного экспорта `sqlite_schema` / DDL для ряда таблиц также зафиксировано как пробел доказательств (см. [`DBS-GAP-002`](./evidence/dbstationary-source-register.md#пробелы-доказательств)).
