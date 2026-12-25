# Logical Architecture & Integration

Архитектурный раздел описывает единый комплекс АРМ и его внутренние контуры. External Case Service (`External Case Service-web`) рассматривается как внешняя система / интеграционный сервис, а «Граждане» — как функциональная область обработки досье физических лиц внутри АРМ.

## Единая точка входа

- [Единая архитектура системы — проектные схемы, подтверждённая реализация и открытые вопросы](overall-system-architecture.ru.md)

## Архитектурные схемы

Существующие Mermaid-источники сохранены по прежним путям и подключены ссылками, чтобы не создавать вторые копии диаграмм:

- [Каталог основных архитектурных схем — 10 диаграмм](diagrams.md)
- [Компонентные карты](component-maps.md). В исходном файле 10 Mermaid-блоков: 7 относятся к архитектуре АРМ/его интеграций (рабочее место, функциональные области, application suite, SQLite DAL, External Case Service workflow, component inventory, API-to-database traceability); ещё 3 описывают смежные представления PPO PAK / Reference Identity Platform и сохранены в исходном каталоге отдельно.
- [Системный контекст и границы — RU](system-context-and-scope.ru.md)
- [Системный контекст и границы — EN](system-context-and-scope.en.md)
- [Архитектура и исходная реконструкция ОКР](deshifrator-14-source-reconstruction.ru.md)

## Обмен и интеграции

- [Обмен данными и администрирование — RU](data-exchange-and-administration.ru.md)
- [Обмен данными и администрирование — EN](data-exchange-and-administration.en.md)
- [Управление доступом — RU](access-control.ru.md)
- [Управление доступом — EN](access-control.en.md)
- [Обмен файлами и MRZ](data-exchange-and-mrz.md)

## Границы и governance

- ПОСС, ПОМС, ПОШ ВБД — внутренние контуры одного АРМ.
- `StationaryClient` / `MobileClient` — имена программных компонентов в исходниках; соответствие внутренним контурам требует подтверждения.
- External Case Service / `External Case Service-web` — внешняя система/сервис. Не смешивать с доменом «Граждане».
- Схемы описывают логическую архитектуру; не все связи подтверждены развернутой промышленной топологией.


## Интерактивные схемы архитектуры (C4 & Sequence)

### 1. Контекст и границы АРМ обработки досье (C4 Context)

```mermaid
flowchart LR
    Operator(["Оператор АРМ"]) --> UI["Desktop UI (.NET / WinForms)"]
    Scanner(["Сканер / Камера"]) --> OCR["Модуль OCR и MRZ TD3<br/>(SymbolAnalyzator)"]
    OCR --> UI
    UI --> DAL["SQLite Data Access Layer<br/>(ConnectionFactory / SQLiteMaps)"]
    DAL --> LocalDB[("Локальная БД SQLite<br/>(24 прикладные таблицы)")]
    UI --> SoapClient["External Case Service SOAP Client<br/>(External Case ServiceNp proxy)"]
    SoapClient -. "SOAP 1.1 / XML" .-> ExternalExternal Case Service["Внешний сервис External Case Service<br/>(интеграционный контур)"]
    LocalDB -. "Репликация / сверка" .-> CentralOracle[("Центральный каталог Oracle")]
```

### 2. Последовательность обработки досье и обращения к SOAP (Sequence)

```mermaid
sequenceDiagram
    autonumber
    actor Op as Оператор АРМ
    participant OCR as OCR / MRZ TD3
    participant App as Ядро АРМ
    participant DB as SQLite (Локальная БД)
    participant SOAP as External Case Service SOAP Proxy

    Op->>OCR: Сканирование документа (MRZ)
    OCR-->>App: Распознанные реквизиты и контрольные суммы
    App->>DB: Поиск локального досье (SQLiteCommandEx)
    DB-->>App: Статус и локальные записи
    App->>SOAP: searchPersonFile / getPersonDocuments (XML)
    SOAP-->>App: Ответ реестра (PersonInfo / DocumentType)
    App->>DB: Сохранение обновлений в таблицы досье
    App-->>Op: Отображение карточки и статуса проверки
```
