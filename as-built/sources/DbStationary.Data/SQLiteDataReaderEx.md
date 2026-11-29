# SQLiteDataReaderEx — чтение значений из SQLite DataReader

**Исходный файл:** `DbStationary.Data/SQLiteDataReaderEx.cs`  
**Класс:** `DbStationary.Data.SQLiteDataReaderEx`  
**Пространство имён:** `DbStationary.Data`  
**Базовый интерфейс:** `IEnumerable` (не generic)

## Назначение

`SQLiteDataReaderEx` — небольшая обёртка над ADO.NET `DbDataReader`. Она упрощает чтение значений по имени столбца и предоставляет методы для распространённых типов: `string`, `bool`, `int`, `decimal`, `Guid` и `DateTime`.

Класс не выполняет SQL-запрос и не создаёт соединение. Он получает уже созданный `DbDataReader` через конструктор и использует его для чтения текущей строки результата.

Основной сценарий использования — отображение строки запроса в объект модели через `SQLiteCommandEx<T>`:

1. `SQLiteCommandEx<T>` выполняет запрос методом `AsList`, `AsEnumerable` или `AsSingle`.
2. После `reader.Read()` создаётся `SQLiteDataReaderEx`, которому передаётся текущий `DbDataReader`.
3. Делегат `ResultMapDelegate`, установленный через `SetMap`, читает значения по именам столбцов и формирует объект типа `T`.

См. [SQLiteCommandEx<T> — выполнение команд и отображение результатов](SQLiteCommandEx.md) и [SQLiteCommandEx<T> — параметры](SQLiteCommandEx_Params.md).

## Получение номера столбца

### `GetColumn(string name)`

Возвращает ordinal столбца для переданного имени.

При первом обращении имя передаётся в `DbDataReader.GetOrdinal(name)`. Полученный номер сохраняется в словаре `_columnOrdinals`. При следующих обращениях к тому же ключу используется сохранённый ordinal.

Особенности реализации:

- кэш принадлежит экземпляру `SQLiteDataReaderEx`, а не всему приложению;
- ключи словаря сравниваются стандартным для `Dictionary<string, int>` способом;
- поиск столбца и поведение при неизвестном имени делегированы `DbDataReader.GetOrdinal`;
- отдельной проверки на пустое имя или отсутствие столбца в классе нет.

Если имя столбца указано неверно, исключение возникает при вызове `GetOrdinal`. Класс не подменяет отсутствующий столбец значением по умолчанию.

## Методы чтения

Все методы принимают имя столбца, а не его числовой индекс. Перед чтением они получают ordinal через `GetColumn`.

| Метод | Возвращаемый тип | Поведение |
|---|---|---|
| `GetValue<T>(string name)` | `T` | Получает объект через `DbDataReader.GetValue` и выполняет прямое приведение к `T`. |
| `GetBoolean(string name)` | `bool` | Вызывает `DbDataReader.GetBoolean`. |
| `GetBoolean(string name, bool defaultValue)` | `bool` | Возвращает nullable-значение, а при `DBNull` — переданный default. |
| `GetBooleanNullable(string name)` | `bool?` | Возвращает `null` для `DBNull`, иначе вызывает `GetBoolean`. |
| `GetString(string name)` | `string` | Вызывает `DbDataReader.GetString`; отдельной проверки на `DBNull` нет. |
| `GetStringNullable(string name)` | `string` | Возвращает `string.Empty` для `DBNull`, иначе вызывает `GetString`. |
| `GetInt(string name)` | `int` | Вызывает `DbDataReader.GetInt32`. |
| `GetInt(string name, int defaultValue)` | `int` | Возвращает nullable-значение, а при `DBNull` — переданный default. |
| `GetIntNullable(string name)` | `int?` | Возвращает `null` для `DBNull`, иначе вызывает `GetInt32`. |
| `GetDecimal(string name)` | `decimal` | Вызывает `DbDataReader.GetDecimal`. |
| `GetDecimal(string name, decimal defaultValue)` | `decimal` | Возвращает nullable-значение, а при `DBNull` — переданный default. |
| `GetDecimalNullable(string name)` | `decimal?` | Возвращает `null` для `DBNull`, иначе вызывает `GetDecimal`. |
| `GetGuid(string name)` | `Guid` | Вызывает `DbDataReader.GetGuid`; отдельной проверки на `DBNull` нет. |
| `GetDateTime(string name)` | `DateTime` | Вызывает `DbDataReader.GetDateTime`; отдельной проверки на `DBNull` нет. |
| `GetDateTimeNullable(string name)` | `DateTime?` | Возвращает `null` для `DBNull`, иначе вызывает `GetDateTime`. |

### Перегрузки со значением по умолчанию

В исходнике есть перегрузки со вторым аргументом только для трёх типов:

- `GetBoolean(name, defaultValue)`;
- `GetInt(name, defaultValue)`;
- `GetDecimal(name, defaultValue)`.

Каждая из них использует соответствующий nullable-метод и оператор `??`. Переданное значение применяется **только если значение столбца равно `DBNull`**. Оно не является запасным значением на случай ошибки преобразования, неверного имени столбца или ошибки чтения.

Для строки отдельная перегрузка со значением по умолчанию отсутствует: `GetStringNullable` возвращает пустую строку. Для `Guid` и `DateTime` перегрузок с default value в этом классе нет.

## Обработка NULL и DBNull

ADO.NET представляет SQL `NULL` в значениях reader как `DBNull.Value`. Для проверки класс использует `DbDataReader.IsDBNull(ordinal)`.

Фактическое поведение методов различается:

| Группа | Метод | Если значение — `DBNull` |
|---|---|---|
| Nullable value types | `GetBooleanNullable`, `GetIntNullable`, `GetDecimalNullable`, `GetDateTimeNullable` | Возвращают C# `null`. |
| Значение по умолчанию | Перегрузки `GetBoolean`, `GetInt`, `GetDecimal` с default value | Возвращают переданный аргумент `defaultValue`. |
| Строка | `GetStringNullable` | Возвращает `string.Empty`, а не C# `null`. |
| Прямое чтение | `GetBoolean`, `GetString`, `GetInt`, `GetDecimal`, `GetGuid`, `GetDateTime` | Проверка `IsDBNull` отсутствует; результат зависит от поведения соответствующего getter провайдера. |
| Обобщённое чтение | `GetValue<T>` | Получает значение через `GetValue` и приводит его к `T`; преобразования `DBNull` в nullable или default не реализовано. |

Практический выбор:

- если SQL `NULL` должен сохраняться как отсутствие значения — использовать nullable-метод, если он предусмотрен;
- если для `NULL` требуется конкретное значение — использовать перегрузку с default для `bool`, `int` или `decimal`;
- если для строкового поля отсутствие значения в модели представляется пустой строкой — использовать `GetStringNullable`;
- прямые методы использовать, когда столбец гарантированно содержит значение подходящего типа.

Название `GetStringNullable` может ввести в заблуждение: метод возвращает обычный `string` и преобразует `DBNull` в пустую строку, а не в `null`.

## Приведение типов и ограничения

Класс не содержит общего механизма преобразования через `Convert.ChangeType` и не выполняет нормализацию значений самостоятельно.

- `GetValue<T>` делает прямое приведение результата `GetValue` к `T`. Оно не равно универсальному преобразованию между числовыми типами или строкой и числом.
- Типизированные методы вызывают соответствующие методы `DbDataReader`: например, `GetInt32`, `GetDecimal`, `GetGuid`, `GetDateTime`.
- Если фактический тип значения не поддерживается getter-ом провайдера, чтение может завершиться исключением. Класс не перехватывает и не заменяет такие исключения.
- `GetGuid` не пытается разобрать строку через `Guid.Parse`; он делегирует чтение `DbDataReader.GetGuid`.
- `GetInt` использует именно `GetInt32`, а не произвольное преобразование к `int`.

Поэтому типы столбцов и выражений в SQL-запросе должны соответствовать используемому методу чтения. Если запрос возвращает вычисляемое выражение или значение иного типа, совместимость необходимо проверять с конкретным провайдером и запросом.

## Перечисление строк

Класс реализует негeneric-интерфейс `IEnumerable`. Метод `GetEnumerator()` напрямую возвращает `_reader.GetEnumerator()`.

Это не создаёт отдельную коллекцию и не копирует строки. Перечисление выполняется underlying reader и зависит от его текущего состояния и правил провайдера. В самом `SQLiteDataReaderEx` нет методов `Read`, `NextResult` или собственного управления курсором.

## Жизненный цикл и ошибки

- Конструктор принимает `DbDataReader` и сохраняет ссылку в поле `_reader`.
- Проверка аргумента на `null` в конструкторе отсутствует. При передаче `null` ошибка проявится при первом обращении к reader.
- Класс не реализует `IDisposable` и не закрывает переданный reader.
- Владелец reader должен управлять его временем жизни. В типовых сценариях это делает вызывающий код или `SQLiteCommandEx<T>` через свои `using`-блоки.
- Ошибки поиска столбца, чтения и приведения типов не перехватываются и передаются вызывающему коду.

Важно учитывать жизненный цикл в `SQLiteCommandEx<T>`: методы `AsList`, `AsEnumerable` и `AsSingle` создают `SQLiteDataReaderEx` поверх reader, который открывают сами. `SQLiteDataReaderEx` не продлевает срок жизни reader и не может использоваться после его закрытия.

## Пример отображения строки в модель

Ниже — схематичный пример использования методов класса в делегате `SetMap`. Имена столбцов и модели должны соответствовать конкретному SQL-запросу и проектному исходнику.

```csharp
var command = new SQLiteCommandEx<CaseModel>(sql)
    .SetMap(reader => new CaseModel
    {
        Id = reader.GetInt("ID"),
        Comments = reader.GetStringNullable("Comments"),
        Status = reader.GetInt("Status", 0),
        ImportedDate = reader.GetDateTime("ImportedDate")
    });

IList<CaseModel> cases = command.AsList();
```

В примере:

- `ID` читается как обязательный `Int32`;
- `Comments` преобразуется из SQL `NULL` в пустую строку;
- `Status` получает значение `0`, если в reader находится `DBNull`;
- `ImportedDate` читается напрямую и предполагает непустое значение подходящего типа.

## Сводка API и границы подтверждения

Описание основано на исходном файле `SQLiteDataReaderEx.cs` в репозитории. В документе зафиксированы вызовы и ветвления, непосредственно присутствующие в коде. Поведение преобразований внутри `DbDataReader` зависит от реализации ADO.NET провайдера и не расширяется предположениями.

Связанные страницы:

- [ConnectionFactory — SQLite connection](ConnectionFactory.md);
- [SQLiteCommandEx<T> — command execution and result mapping](SQLiteCommandEx.md);
- [SQLiteCommandEx<T> — parameter helpers](SQLiteCommandEx_Params.md).
