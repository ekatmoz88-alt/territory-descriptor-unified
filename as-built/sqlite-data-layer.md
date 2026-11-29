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
