# Адресная подсистема — модели, справочники и ФИАС

## Модели адреса

### UmmsAddressModel

`Common.Data.Models.Umms.UmmsAddressModel` — адресный блок UMMS.

| Свойство | Тип |
|---|---|
| `Id` | `int` |
| `UmmsAddressId` | `string` |
| `AddressType` | `string` |
| `AddressFrom` | `string` |
| `AddressTo` | `string` |
| `Address` | `string` |
| `Signals` | `List<UmmsSignalModel>` |

### AddressXmlModel

`DbStationary.Models.AddressXmlModel` — отдельная модель локального SQLite-хранилища.

| Свойство | Тип |
|---|---|
| `Id` | `int` |
| `DataXml` | `string` |
| `Created` | `DateTime` |

`SQLiteMaps.AddressXmlModelMap` читает `ID` через `GetInt`, `DataXml` через `GetStringNullable`, `Created` через `GetDateTime`. Для SQL `NULL` в `DataXml` метод `GetStringNullable` возвращает пустую строку. Маппер не разбирает XML и не создаёт `UmmsAddressModel`. Прямое преобразование между двумя моделями не подтверждено.

## Справочник типов адресов

`Common.Data.Models.AddressTypeModel` содержит строковые поля `Id`, `Name`, `Code`.

`Common.Data.Providers.AddressTypeProvider` лениво читает CSV `Dics\dict_rp_ApplicationPlace.csv`:
- разделитель — `;`;
- первая строка пропускается как заголовок;
- двойные кавычки удаляются при очистке значений.

Поведение при отсутствии файла, неверной структуре CSV и ошибках чтения не описывается.

## Поиск адресов и ФИАС

### AddressSearchModel

`Common.Data.Models.AddressSearchModel` наследуется от `BaseModel`. Поля:

- `AddressTypeName`, `AddressTypeCode`;
- `Locality`, `Building`;
- `ActualDate`, `IsActualDateSelected`;
- `FiasCode`;
- `CountryName`, `CountryId`;
- пять пар: `HousingCode1`–`HousingCode5` и `HousingValue1`–`HousingValue5`.

Типы этих свойств в переданном описании не указаны.

### AddressSearchViewModel и AddressSearchProvider

`Common.Wpf.ViewModels.AddressSearchViewModel` — ViewModel поиска. `Common.Wpf.Providers.AddressSearchProvider.GetModels()` возвращает пустую `ObservableCollection<AddressSearchViewModel>`; тестовые заглушки закомментированы. Метод не подтверждает загрузку сохранённых моделей или результатов.

### AddressSearchControl

`Common.Wpf.AddressSearchControl` — WPF-контрол. При загрузке заполняет `AddressTypes`, `Countries` через `CountryProvider.GetData()` и `Housings` через `HousingProvider.GetData()`.

При вводе в `FiasComboBox` контрол проверяет `FiasUrl`. Если URL отсутствует, показывает «Заполните адрес ФИАС сервиса в настройках». Если URL задан, запускает автодополнение через `_fiasClient.GetResult(...)` асинхронно с `DispatcherPriority.Background`.

Формат запроса и ответа, endpoint, debounce, отмена запросов и обработка сетевых ошибок не подтверждены.

### AddressSearchControl.g.cs

`AddressSearchControl.g.cs` — автогенерируемый WPF-файл (`PresentationBuildTasks 4.0.0.0`), а не отдельный источник бизнес-логики.

## Границы и связи

`UmmsAddressModel` описывает адресный блок UMMS; `AddressXmlModel` — XML-запись SQLite; `AddressTypeModel` — элемент справочника; `AddressSearchModel` — данные поиска; `AddressSearchControl` — UI. Эти сущности нельзя считать одним типом или автоматической цепочкой преобразования.

Операции UMMS `getPersonAddresses` и `getAddressDetail` перечислены в инвентаризации SOAP, но прямая связь каждой операции с `UmmsAddressModel` не утверждается.

Документ основан на предоставленном пакете подтверждённых сведений и фактическом коде `SQLiteMaps.cs`.

## Связанные страницы

- [UMMS Descriptor](umms-descriptor-inventory.md)
- [SQLiteMaps](sources/DbStationary.Data/SQLiteMaps.md)
- [SQLite Data Access Layer](sqlite-data-layer.md)
