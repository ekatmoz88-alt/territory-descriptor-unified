# SQLite Data Access Layer

## Область анализа

`ConnectionFactory.cs` находится в `DbStationary.Data` и относится к SQLite Data Access Layer. Его нельзя трактовать как реализацию ПОШ ВБД или внешнего UMMS SOAP-интеграционного контура.

## Связанные исходники

- [ConnectionFactory — source and as-built analysis](sources/DbStationary.Data/ConnectionFactory.md)
- [Original C# file](sources/DbStationary.Data/ConnectionFactory.cs)
- [SQLiteCommandEx — command execution and result mapping](sources/DbStationary.Data/SQLiteCommandEx.md)
- [Original C# command source](sources/DbStationary.Data/SQLiteCommandEx.cs)
- [SQLiteCommandEx — parameter helpers](sources/DbStationary.Data/SQLiteCommandEx_Params.md)
- [Original parameter source file](sources/DbStationary.Data/SQLiteCommandEx_Params.cs)
- [SQLiteDataReaderEx.cs](sources/DbStationary.Data/SQLiteDataReaderEx.cs)
- [SQLiteMaps.cs](sources/DbStationary.Data/SQLiteMaps.cs)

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

## Граница вывода

Подтверждён только DDL и фактическое содержимое исследованных таблиц и локальных файлов БД. Это не полная схема всех таблиц системы и не физическая схема серверной ведомственной БД. Причина NULL в `AddressXml.AddressID` и происхождение 25 ненулевых значений `UmmsCaseModel.Id` пока не установлены.
