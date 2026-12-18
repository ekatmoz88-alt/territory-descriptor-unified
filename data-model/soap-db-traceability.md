# Сводная матрица трассировки: SOAP-операции ↔ Таблицы БД ↔ Компоненты АРМ

Матрица связывает методы внешнего SOAP-контракта (`UmmsNp`), прикладные сущности локальной БД SQLite / каталога Oracle и модули C# (`as-built`), подтверждённые по исходному коду.

## 1. Трассировка операций и структур данных

| SOAP-операция (`UmmsNp`) | Назначение в процессе | Ключевые сущности / модели XML | Связанные контуры БД (SQLite / Oracle) | Модуль АРМ (`as-built`) |
| :--- | :--- | :--- | :--- | :--- |
| `searchPersonFile` | Поиск досье физического лица по реквизитам | `PersonInfoType`, `SearchCriteria` | Таблицы персон и поисковых индексов досье | `UMMS client` / поиск |
| `getPersonDocuments` | Получение перечня документов персоны | `DocumentType`, `document.type`, `statusId` | Таблицы документов персоны и справочник типов | `UMMS client` / карточка |
| `getDocumentDetail` | Детальные реквизиты и штампы документа | `previusDocumentStampInfo`, `issuerId` | Детализация документа и реквизиты органа выдачи | `UMMS client` / просмотр |
| `getPersonAddresses` | Получение адресов регистрации и пребывания | `russianAddressAddressObject`, `foreignAddress` | Адресные таблицы и связка с ФИАС (`addressObjectUid`) | `Address Subsystem` |
| `getAddressDetail` | Детализация адресного объекта | `AddressType`, `addressTypeId` | Классификатор адресных элементов | `Address Subsystem` |
| `getCountryDictionary` | Получение справочника стран | `dictionary[]` (`type`, `element`, `value`) | Справочник стран и гражданства (`citizenship`) | `Dictionary loader` |
| `getPersonCasesInfo` | Сведения об административных и учётных делах | `caseInfo`, `OperationCase.type`, `caseStatus` | Таблицы дел и статусов производства | `UMMS client` / дела |
| `issueNewDocument` | Регистрация выдачи нового документа | `DocumentType`, `applicationPlace` | Журнал операций и статусов выдачи | `UMMS client` / оформление |
| `rollbackIssueNewDocument` | Откат операции выдачи документа | `OperationCase`, `reasonId` | Журнал транзакций и отменённых операций | `UMMS client` / оформление |

## 2. Поток данных между слоями

```mermaid
flowchart TD
    A["Вход: MRZ TD3 / Ручной ввод"] --> B["Модели персоны и документа (C#)"]
    B --> C{"Контур хранения и обмена"}
    C -->|"Локальное кэширование"| D["SQLite (SQLiteMaps / 24 таблицы)"]
    C -->|"Внешний запрос"| E["SOAP 1.1 Envelope (UmmsNp)"]
    E -->|"Синхронизация справочников"| D
    D -.->|"Сверка схем"| F["Каталог Oracle (Logical vs Physical)"]
```

## Границы подтверждения
* Матрица отражает структурные связи между контрактом `UmmsNp.cs`, локальным слоем `DbStationary.Data` и реконструированной ERD-моделью.
* Прямая сетевая доступность исторических серверов в публичном репозитории не используется и не проверяется.
