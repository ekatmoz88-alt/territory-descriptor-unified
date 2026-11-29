# Адресная подсистема — модели, справочник типов и поиск ФИАС

## Область документа

Страница описывает три разных уровня адресной функциональности:

1. адресные данные UMMS;
2. локальную модель хранения XML-адреса в SQLite;
3. WPF-поиск адреса, справочник типов адресов и автодополнение ФИАС.

Эти уровни связаны предметной областью, но не должны считаться одним классом или единым механизмом преобразования. Прямой маппинг между ними подтверждён не полностью.

## 1. Модели адреса

### 1.1. Адресный блок UMMS

`Common.Data.Models.Umms.UmmsAddressModel` — модель адресного блока UMMS.

| Свойство | Тип |
|---|---|
| `Id` | `int` |
| `UmmsAddressId` | `string` |
| `AddressType` | `string` |
| `AddressFrom` | `string` |
| `AddressTo` | `string` |
| `Address` | `string` |
| `Signals` | `List<UmmsSignalModel>` |

Модель содержит идентификатор адреса UMMS, тип, временные границы `AddressFrom` и `AddressTo`, текстовое представление адреса и список `UmmsSignalModel`.

Публичная инвентаризация UMMS также перечисляет операции `getPersonAddresses` и `getAddressDetail`. Наличие одноимённой предметной модели само по себе не доказывает точную сигнатуру SOAP-ответа или то, что каждая из этих операций непосредственно возвращает `UmmsAddressModel`.

### 1.2. XML-модель локального SQLite-хранилища

`DbStationary.Models.AddressXmlModel` — отдельная модель локального слоя хранения.

| Свойство | Тип |
|---|---|
| `Id` | `int` |
| `DataXml` | `string` |
| `Created` | `DateTime` |

В `SQLiteMaps.AddressXmlModelMap` эта модель создаётся из текущей строки результата SQLite:

| Колонка SQLite | Свойство | Чтение |
|---|---|---|
| `ID` | `Id` | `GetInt` |
| `DataXml` | `DataXml` | `GetStringNullable` |
| `Created` | `Created` | `GetDateTime` |

Для `DataXml` используется `GetStringNullable`. По реализации `SQLiteDataReaderEx` значение SQL `NULL` при таком чтении превращается в пустую строку. Маппер не разбирает XML и не создаёт `UmmsAddressModel`.

Таким образом, `UmmsAddressModel` и `AddressXmlModel` имеют разное назначение: первая описывает адресный блок UMMS, вторая — запись с XML-данными в SQLite.

## 2. Справочник типов адресов

### 2.1. Модель AddressTypeModel

`Common.Data.Models.AddressTypeModel` содержит три строковых поля:

| Поле | Тип |
|---|---|
| `Id` | `string` |
| `Name` | `string` |
| `Code` | `string` |

### 2.2. AddressTypeProvider

`Common.Data.Providers.AddressTypeProvider` загружает справочник из CSV-файла:

`Dics\dict_rp_ApplicationPlace.csv`

Подтверждённое поведение чтения:

- загрузка выполняется лениво;
- разделитель полей — точка с запятой (`;`);
- первая строка пропускается как заголовок;
- двойные кавычки (`"`) удаляются при очистке значений.

Доступные сведения не устанавливают поведение при отсутствии файла, некорректном количестве столбцов, дублирующихся кодах или ошибках чтения. Эти сценарии здесь не специфицируются.

## 3. Поиск адресов и ФИАС

### 3.1. AddressSearchModel

`Common.Data.Models.AddressSearchModel` наследуется от `BaseModel` и содержит следующие поля:

| Группа | Поля |
|---|---|
| Тип адреса | `AddressTypeName`, `AddressTypeCode` |
| Адрес | `Locality`, `Building` |
| Дата актуальности | `ActualDate`, `IsActualDateSelected` |
| ФИАС | `FiasCode` |
| Страна | `CountryName`, `CountryId` |
| Корпуса и строения | `HousingCode1`–`HousingCode5`, `HousingValue1`–`HousingValue5` |

Типы отдельных свойств в переданном описании не указаны, поэтому они здесь не выводятся по именам.

### 3.2. AddressSearchViewModel и AddressSearchProvider

`Common.Wpf.ViewModels.AddressSearchViewModel` — ViewModel для UI-представления поиска адреса.

`Common.Wpf.Providers.AddressSearchProvider.GetModels()` в подтверждённой версии исходника возвращает пустую `ObservableCollection<AddressSearchViewModel>`. Тестовые заглушки в методе закомментированы.

Следовательно, по этому методу нельзя утверждать, что провайдер загружает сохранённые поисковые модели, получает их из БД или формирует начальный список. Фактически возвращается пустая коллекция.

### 3.3. AddressSearchControl

`Common.Wpf.AddressSearchControl` — WPF-контрол поиска адреса.

При загрузке контрол наполняет коллекции:

- `AddressTypes` — типы адресов;
- `Countries` — результат `CountryProvider.GetData()`;
- `Housings` — результат `HousingProvider.GetData()`.

При вводе текста в `FiasComboBox` контрол выполняет проверку настроек ФИАС:

1. Проверяет наличие `FiasUrl`.
2. Если URL не задан, выводит сообщение: «Заполните адрес ФИАС сервиса в настройках».
3. При наличии URL запускает запрос автодополнения через `_fiasClient.GetResult(...)`.
4. Запрос выполняется асинхронно с использованием `DispatcherPriority.Background`.

Подтверждённое описание не задаёт точный формат запроса, endpoint, параметры, debounce, отмену предыдущих запросов, обработку сетевых ошибок или формат ответа. Эти детали нельзя выводить только из факта вызова `GetResult(...)`.

### 3.4. Автогенерируемый файл

`AddressSearchControl.g.cs` создаётся WPF build tooling (`PresentationBuildTasks 4.0.0.0`). Это автогенерируемый файл. Он не рассматривается как отдельный источник бизнес-логики и не документируется вместо исходного `AddressSearchControl`.

## 4. Разделенерируемый файл

`AddressSearchControl.g.cs` создаётся WPF build tooling (`PresentationBuildTasks 4.0.0.0`). Это автогенерируемый файл. Он не рассматривается как отдельный источник бизнес-логики и не документируется вместо исходного `AddressSearchControl`.
