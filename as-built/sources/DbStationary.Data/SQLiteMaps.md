# SQLiteMaps — сопоставление SQLite-строк с моделями

**Исходный файл:** `DbStationary.Data/SQLiteMaps.cs`  
**Класс:** `DbStationary.Data.SQLiteMaps`  
**Пространство имён:** `DbStationary.Data`  
**Зависимость для чтения:** `SQLiteDataReaderEx`

## Назначение

`SQLiteMaps` содержит статические методы, которые преобразуют текущую строку результата SQLite-запроса в объект модели приложения.

Класс не выполняет SQL-запросы, не открывает соединения и не управляет транзакциями. Он получает готовый `SQLiteDataReaderEx` и читает из него значения по именам колонок. Результатом каждого метода становится новый экземпляр конкретной модели.

В исходном файле определены девять методов маппинга:

- `UserModelMap`;
- `CaseModelMap`;
- `DossierModelMap`;
- `PersonModelMap`;
- `DocumentModelMap`;
- `DocumentXmlModelMap`;
- `AddressXmlModelMap`;
- `CaseXmlModelMap`;
- `DossierScenarioXmlMap`.

Таким образом, фактически в исходнике **девять** методов. Каждый метод объявлен как `public static` и принимает один аргумент типа `SQLiteDataReaderEx`.

## Место в слое доступа к данным

Типовой поток чтения выглядит так:

1. Код DAL формирует запрос и настраивает `SQLiteCommandEx<T>`.
2. Через `SetMap` в команду передаётся делегат, который преобразует текущую строку в объект типа `T`.
3. При чтении результата `SQLiteCommandEx<T>` получает строку через ADO.NET reader и создаёт для неё `SQLiteDataReaderEx`.
4. Метод из `SQLiteMaps` читает нужные колонки и возвращает объект модели.
5. Команда возвращает полученные объекты через соответствующий метод исполнения, например `AsList` или `AsSingle`.

`SQLiteMaps` — слой преобразования данных между результатом запроса и объектами приложения. Он использует методы чтения `SQLiteDataReaderEx`, а не обращается к `DbDataReader` напрямую.

Связанные страницы:

- [SQLiteCommandEx<T> — выполнение команд и отображение результатов](SQLiteCommandEx.md);
- [SQLiteDataReaderEx — чтение типизированных значений](SQLiteDataReaderEx.md);
- [ConnectionFactory — создание SQLite-соединения](ConnectionFactory.md).

## Общие правила маппинга

- Имя аргумента метода — `reader`; имена колонок передаются строковыми литералами в методы `reader.Get...`.
- Маппинг выполняется по имени колонки, а не по её позиции в SELECT.
- Название колонки в SQL-результате должно соответствовать имени, которое ожидает метод.
- Методы создают новый объект модели через инициализатор свойств.
- Класс не проверяет наличие обязательных колонок заранее и не задаёт собственный механизм обработки отсутствующих колонок.
- Преобразование типов делегировано методам `SQLiteDataReaderEx`, а для GUID в `CaseModelMap` дополнительно используется `Guid.Parse`.
- Исключения чтения и преобразования не перехватываются в `SQLiteMaps`.

## Карта методов и полей

### 1. UserModelMap

Возвращает `Common.Data.Models.UserModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `Login` | `Login` | `GetString` |
| `Password` | `Password` | `GetString` |
| `RoleCode` | `RoleCode` | `GetString` |

Все три поля читаются напрямую через `GetString`. В самом маппере нет проверки `DBNull` и нет подстановки пустой строки или другого значения по умолчанию. SQL-запрос и данные должны обеспечивать значение, совместимое с этим способом чтения.

### 2. CaseModelMap

Возвращает `DbStationary.Models.CaseModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `Comments` | `Comments` | `GetStringNullable` |
| `ImportedDate` | `ImportedDate` | `GetDateTime` |
| `ExportedDate` | `ExportedDate` | `GetDateTime` |
| `Status` | `Status` | `GetInt` |
| `CaseGUID` | `CaseGUID` | `GetString`, затем `Guid.Parse` |

GUID обрабатывается в два шага: значение колонки сначала читается как строка, затем разбирается методом `Guid.Parse`. Если строка не является корректным представлением GUID, метод выбрасывает исключение. Отдельной обработки пустого значения или `DBNull` для `CaseGUID` нет.

Для `Comments` применяется поведение `GetStringNullable`: SQL `NULL` превращается в `string.Empty`, а не в C# `null`.

### 3. DossierModelMap

Возвращает `DbStationary.Models.DossierModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `Comments` | `Comments` | `GetStringNullable` |
| `ScenarioStatus` | `Status` | `GetIntNullable`, затем значение по умолчанию |
| `ScenarioNumber` | `ScenarioNumber` | `GetIntNullable`, затем значение по умолчанию |

Для `ScenarioStatus` и `ScenarioNumber` метод сначала получает nullable-значение. Если оно равно `null`, в модель записывается `0`; иначе используется прочитанное число.

Эквивалентная логика:

```csharp
var status = reader.GetIntNullable("ScenarioStatus");
result.Status = status.HasValue ? status.Value : 0;
```

То же правило применяется к `ScenarioNumber`. В этом маппере SQL `NULL` для этих двух полей не сохраняется как отсутствие значения — он преобразуется в ноль.

### 4. PersonModelMap

Возвращает `Common.Data.Models.Umms.UmmsPersonModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `UmmsID` | `PersonId` | `GetStringNullable` |
| `Name` | `Name` | `GetStringNullable` |
| `DateOfBirth` | `DateOfBirth` | `GetStringNullable` |
| `DateOfDeath` | `DateOfDeath` | `GetStringNullable` |
| `PlaceOfBirth` | `PlaceOfBirth` | `GetStringNullable` |
| `LastIssuedDocument` | `LastIssuedDocument` | `GetStringNullable` |
| `HidingAttribute` | `HidingAttribute` | `GetBoolean` |
| `Created` | `Created` | `GetDateTime` |

Строковые поля читаются через `GetStringNullable`; для SQL `NULL` результатом будет пустая строка. `ID`, `HidingAttribute` и `Created` читаются напрямую типизированными методами. В самом маппере для них нет резервных значений.

### 5. DocumentModelMap

Возвращает `Common.Data.Models.Umms.UmmsDocumentModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `Date` | `Date` | `GetStringNullable` |
| `Type` | `Type` | `GetStringNullable` |
| `Series` | `Series` | `GetStringNullable` |
| `Number` | `Number` | `GetStringNullable` |
| `Issuer` | `Issuer` | `GetStringNullable` |
| `Reason` | `Reason` | `GetStringNullable` |
| `IsUpToDate` | `IsUpToDate` | `GetStringNullable` |
| `FirstName` | `FirstName` | `GetStringNullable` |
| `MiddleName` | `MiddleName` | `GetStringNullable` |
| `LastName` | `LastName` | `GetStringNullable` |
| `Gender` | `Gender` | `GetStringNullable` |
| `Created` | `Created` | `GetDateTime` |

Поля документа, включая дату, серию и номер, в этом маппере читаются как строки. Автоматического преобразования `Date` в `DateTime` или `IsUpToDate` в `bool` здесь нет. Поле `Created` читается отдельно как `DateTime`.

### 6. DocumentXmlModelMap

Возвращает `DbStationary.Models.DocumentXmlModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `DataXml` | `DataXml` | `GetStringNullable` |
| `Created` | `Created` | `GetDateTime` |

XML хранится в модели как строковое значение `DataXml`. Маппер не разбирает XML и не проверяет его структуру.

### 7. AddressXmlModelMap

Возвращает `DbStationary.Models.AddressXmlModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `DataXml` | `DataXml` | `GetStringNullable` |
| `Created` | `Created` | `GetDateTime` |

В исходнике нет отдельного `AddressModelMap`, который раскладывал бы адрес на отдельные поля. Подтверждён только `AddressXmlModelMap`: он переносит XML-строку из колонки `DataXml` в одноимённое свойство модели. Разбор адресных атрибутов, элементов XML или вложенных структур в этом методе не выполняется.

Состав модели хранения `DbStationary.Models.AddressXmlModel` подтверждён: `Id` (`int`), `DataXml` (`string`) и `Created` (`DateTime`). Маппер заполняет эти свойства из колонок `ID`, `DataXml` и `Created` соответственно. Для `DataXml` используется `GetStringNullable`: если значение в SQLite равно `NULL`, в свойство передаётся пустая строка. Сам маппер не преобразует эту строку в `UmmsAddressModel` и не разбирает XML. Модель адресного блока UMMS и UI-поиск адресов описаны отдельно в [Адресная подсистема: модели, справочник типов и поиск ФИАС](../../address-subsystem.md).

### 8. CaseXmlModelMap

Возвращает `DbStationary.Models.CaseXmlModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `DataXml` | `DataXml` | `GetStringNullable` |
| `Created` | `Created` | `GetDateTime` |

Как и в XML-мапперах документа и адреса, поле `DataXml` переносится как строка. XML-десериализация в `SQLiteMaps` не выполняется.

### 9. DossierScenarioXmlMap

Возвращает `DbStationary.Models.DossierScenarioXmlModel`.

| Колонка результата | Свойство модели | Чтение |
|---|---|---|
| `ScenarioXml` | `ScenarioXml` | `GetStringNullable` |

Метод отображает только поле `ScenarioXml`. В отличие от трёх предыдущих XML-мапперов, он не читает `ID` и `Created`.

## Обработка NULL и значений по умолчанию

Поведение определяется выбранным методом `SQLiteDataReaderEx`, а не общим правилом внутри `SQLiteMaps`.

| Способ чтения | Поведение для SQL `NULL` | Где используется |
|---|---|---|
| `GetString` | Отдельная обработка в маппере отсутствует | `UserModelMap`, `CaseModelMap` для GUID |
| `GetStringNullable` | Возвращает `string.Empty` | Комментарии, строковые поля UMMS и XML |
| `GetInt` | Отдельная обработка в маппере отсутствует | ID, статус Case |
| `GetIntNullable` | Возвращает `null` | Статус и номер сценария Dossier |
| `GetBoolean` | Отдельная обработка в маппере отсутствует | `HidingAttribute` |
| `GetDateTime` | Отдельная обработка в маппере отсутствует | Даты импорта/экспорта и создания |

Явная подстановка значения по умолчанию в `SQLiteMaps` реализована только для двух полей `DossierModel`:

- `ScenarioStatus = 0`, если `ScenarioStatus` равен SQL `NULL`;
- `ScenarioNumber = 0`, если `ScenarioNumber` равен SQL `NULL`.

Для строковых полей `GetStringNullable` даёт пустую строку. Это поведение не следует путать с сохранением C# `null`.

Прямые вызовы `GetString`, `GetInt`, `GetBoolean` и `GetDateTime` не обёрнуты в проверку `IsDBNull` в самом `SQLiteMaps`. Если колонка содержит SQL `NULL` или несовместимое значение, результат зависит от getter-а провайдера и может привести к исключению. Маппер такие исключения не перехватывает.

## Преобразование типов

`SQLiteMaps` выполняет только явно записанные преобразования:

- типизированное чтение через методы `SQLiteDataReaderEx`;
- преобразование строкового `CaseGUID` в `Guid` методом `Guid.Parse`;
- преобразование nullable-целых значений сценария в `int` с подстановкой нуля.

Других универсальных преобразований в классе нет. В частности:

- строковые поля модели документа остаются строками;
- `DataXml` и `ScenarioXml` не десериализуются;
- `IsUpToDate` не преобразуется в логический тип;
- значения не проходят через `Convert.ChangeType`;
- форматирование дат и разбор локализованных чисел не выполняются.

## Требования к SQL-запросам

Для корректной работы маппера SELECT-запрос должен возвращать все колонки, которые читает выбранный метод, с ожидаемыми именами и совместимыми типами.

При использовании псевдонимов колонок необходимо сохранять имена, ожидаемые маппером. Например, для `CaseModelMap` результат должен содержать `ID`, `Comments`, `ImportedDate`, `ExportedDate`, `Status` и `CaseGUID`.

Если запрос использует JOIN и в источниках есть одноимённые колонки, следует задать явные алиасы, чтобы имя в результате однозначно соответствовало мапперу.

Проверка наличия колонок, обработка отсутствующих значений и согласование SQL-типов должны выполняться на уровне запроса и схемы данных либо отдельными тестами. `SQLiteMaps` не содержит такой валидации.

## Пример передачи маппера в SQLiteCommandEx<T>

Схематичный пример для модели дела:

```csharp
var command = new SQLiteCommandEx<CaseModel>(sql)
    .SetMap(SQLiteMaps.CaseModelMap);

IList<CaseModel> cases = command.AsList();
```

Метод `SetMap` получает ссылку на статический метод, совместимый с делегатом маппинга. При чтении каждой строки вызывается `CaseModelMap`, которая создаёт отдельный `CaseModel`.

## Границы подтверждения

Документ основан на фактическом содержимом `SQLiteMaps.cs`. Он описывает поля, имена колонок, методы чтения и явные преобразования, присутствующие в исходнике.

Из этого файла нельзя заключить:

- какие именно SQL-запросы во всех местах приложения используют каждый mapper;
- что все поля модели совпадают со столбцами таблиц без дополнительной проверки схемы;
- что адрес представлен отдельной объектной моделью с разложенными атрибутами;
- что XML проверяется или десериализуется внутри `SQLiteMaps`;
- что мапперы обрабатывают отсутствующие колонки или любые ошибки преобразования.

Для таких выводов нужны вызывающий код, SQL-запросы, определения моделей и схема SQLite. Здесь зафиксировано только поведение, непосредственно подтверждённое классом `SQLiteMaps`.
