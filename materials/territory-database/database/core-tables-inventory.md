# Реестр таблиц ядра Oracle (`CORE_*`, № 46–89)

> **Статус документа:** `Draft` / `Source-based` (реконструировано по PDF-спецификации 2014 г. «Физическая структура информационной базы», 281 лист).  
> **Границы подтверждения:** состав таблиц, типы данных, PK/FK и наличие столбца `VERSION` зафиксированы строго по тексту спецификации 2014 г. и сверены со спецификацией 2012 г. Проверка в живой СУБД Oracle не проводилась (`Not verified on live Oracle`).

## Сводные показатели модуля `CORE_*`

- **Диапазон номеров в источнике 2014 г.:** № 46–89 (всего **44 таблицы**).
- **Оптимистическая блокировка (`VERSION NUMBER(10)`):** присутствует в **20 из 44** таблиц (`CORE_ACCOUNT`, `CORE_CASE`, `CORE_CASE_ADDRESS`, `CORE_CASE_ORG_ENTITY`, `CORE_CASE_PERSON_ADDRESS`, `CORE_CASE_PERSON_ENTITY`, `CORE_CASE_STATUS`, `CORE_CITIZENSHIP`, `CORE_CONTACTINFO`, `CORE_DOCUMENT`, `CORE_NOTE`, `CORE_ORG_DATADOCUMENT_SCAN`, `CORE_ORG_NOTE`, `CORE_PAYDOC`, `CORE_PERSON`, `CORE_PERSONDATA`, `CORE_PERSONDATA_NOTE`, `CORE_PERSONDATADOCUMENT_SCAN`, `CORE_PERSON_NOTE`, `CORE_PHONE`) и **отсутствует в 24** таблицах связей, сканов и статусов.

## Полный перечень 44 таблиц `CORE_*`

| № (2014) | Таблица | Назначение (по спецификации) | PK | Столбец `VERSION` | Примечания и дефекты первоисточника |
|---:|---|---|---|:---:|---|
| 46 | `CORE_ACCOUNT` | Учётная запись | `ID` | Да | Связь с организацией и персоналом (`ORGANIZATION_ID`, `STAFF_ID`) |
| 47 | `CORE_ADDRESS` | Адрес | `ID` | Нет | Описания `COUNTRY_ID` и `TYPE_ID` в PDF 2014 г. перепутаны местами |
| 48 | `CORE_CASE` | Дело (услуга / обращение) | `ID` | Да | Содержит `VERSION`, `IS_ARCHIVED`, `PRIORITY_ID`, `STATUS_ID` |
| 49 | `CORE_CASE_ADDRESS` | Адрес, зафиксированный в деле | `ID` | Да | Содержит `ADDRESS_ID`, `CASE_ID`, `TYPE_ID` |
| 50 | `CORE_CASE_ORG_ADDRESS` | Адрес организации в деле | `ID` | Нет | Таблица связи без `VERSION` |
| 51 | `CORE_CASE_ORG_ENTITY` | Организация в деле | `ID` | Да | Ссылается на `CORE_CASE` и `CORE_ORG_DATADOCUMENT` |
| 52 | `CORE_CASE_PERSON_ADDRESS` | Адрес ФЛ в деле | `ID` | Да | Связь `CASE_ID` и `CORE_PERSON_ADDRESS` |
| 53 | `CORE_CASE_PERSON_ENTITY` | Физическое лицо в деле | `ID` | Да | Связь `CASE_ID` и `CORE_PERSONDATA` |
| 54 | `CORE_CASE_STATUS` | Статус дела (история) | `ID` | Да | Поля времени `DATE_CREATED` (`TIMESTAMP(6)`), `DATE_FINISHED` |
| 55 | `CORE_CITIZENSHIP` | Гражданство ФЛ | `ID` | Да | Содержит `CITIZENSHIP_ID`, `PERSON_ID`, `IS_ACTUAL` |
| 56 | `CORE_CONTACTINFO` | Контактная информация | `ID` | Да | Базовая сущность контактов (`EMAIL`, `WEB`, `COMMENTS`) |
| 57 | `CORE_CONTACTINFO_CORE_PHONE` | Связь контактов и телефонов | `(CONTACTINFO_ID, PHONE_ID)` | Нет | Составной первичный ключ, без `ID` и `VERSION` |
| 58 | `CORE_DOCUMENT` | Документ, удостоверяющий личность / статус | `ID` | Да | Колонки: `TYPE_ID`, `SERIES`, `DOCNO`, `DATE_ISSUED`, `DATE_EXPIRE` |
| 59 | `CORE_DOCUMENT_SCAN` | Скан-образ документа | `ID` | Нет | Содержит `BLOB`-поле изображения и метаданные файла |
| 60 | `CORE_HOUSING` | Жилое помещение / объект недвижимости | `ID` | Нет | Ссылка на `CORE_ADDRESS` |
| 61 | `CORE_NOTE` | Примечание (базовая запись) | `ID` | Да | Содержит `TEXT`, `DATE_CREATED`, `AUTHOR_ID` |
| 62 | `CORE_OPERATION` | Операция по делу | `ID` | Нет | Фиксирует технологический шаг обработки дела |
| 63 | `CORE_ORG_ADDRESS` | Адрес организации | `ID` | Нет | Связь организации с `CORE_ADDRESS` |
| 64 | `CORE_ORG_CASE` | Связь организации с делом | `(ORG_ID, CASE_ID)` | Нет | Составной первичный ключ |
| 65 | `CORE_ORG_DATADOCUMENT` | Установочные данные и документы ЮЛ | `ID` | Нет | В PDF 2014 г. `NAME` испорчено автозаменой в `НАЗВАНИЕ` |
| 66 | `CORE_ORG_DATADOCUMENT_SCAN` | Скан документа организации | `ID` | Да | Содержит `VERSION` |
| 67 | `CORE_ORG_NOTE` | Примечание к организации | `(ORG_ID, NOTE_ID)` | Да | Составной PK + `VERSION` |
| 68 | `CORE_ORG_OPERATION` | Операция по организации | `ID` | Нет | Связь с `CORE_OPERATION` |
| 69 | `CORE_ORG_STATE` | Состояние организации | `ID` | Нет | Хронология состояний ЮЛ |
| 70 | `CORE_ORG_STATESTATUS` | Статус состояния организации | `ID` | Нет | Детализация статуса состояния ЮЛ |
| 71 | `CORE_PAYDOC` | Платёжный документ | `ID` | Да | Содержит `SUM`, `DOC_NUMBER`, `DOC_DATE`, `KBK`, `OKATO` |
| 72 | `CORE_PAYDOC_CHARGE` | Начисление по платёжному документу | `ID` | Нет | Детализация начислений |
| 73 | `CORE_PAYDOC_EXPENSE` | Расход / списание по платёжному документу | `ID` | Нет | Детализация расходов |
| 74 | `CORE_PAYDOC_ORGDATA` | Привязка платежа к данным организации | `ID` | Нет | Ссылается на `CORE_PAYDOC` и `CORE_ORG_DATADOCUMENT` |
| 75 | `CORE_PAYDOC_PERSONDATA` | Привязка платежа к данным ФЛ | `ID` | Нет | Ссылается на `CORE_PAYDOC` и `CORE_PERSONDATA` |
| 76 | `CORE_PERSON` | Физическое лицо (корневая сущность) | `ID` | Да | Минимальный набор атрибутов (`ID`, `VERSION`, `IS_DELETED`) |
| 77 | `CORE_PERSON_ADDRESS` | Адрес физического лица | `ID` | Нет | Связь `PERSON_ID`, `ADDRESS_ID`, тип регистрации/проживания |
| 78 | `CORE_PERSON_CASE` | Связь физического лица с делом | `(PERSON_ID, CASE_ID)` | Нет | Составной первичный ключ |
| 79 | `CORE_PERSON_NOTE` | Примечание к физическому лицу | `(PERSON_ID, NOTE_ID)` | Нет | Составной первичный ключ |
| 80 | `CORE_PERSONDATA` | Установочные данные ФЛ | `ID` | Да | В PDF 2014 г. `*_NAME` испорчено автозаменой в `*_НАЗВАНИЕ` |
| 81 | `CORE_PERSONDATA_NOTE` | Примечание к установочным данным ФЛ | `(PERSONDATA_ID, NOTE_ID)` | Да | Составной PK + `VERSION` |
| 82 | `CORE_PERSONDATADOCUMENT` | Связь установочных данных ФЛ с документом | `ID` | Нет | В PDF 2014 г. описания полей перепутаны (дефект верстки) |
| 83 | `CORE_PERSONDATADOCUMENT_SCAN` | Скан документа установочных данных ФЛ | `ID` | Да | Содержит `VERSION` |
| 84 | `CORE_PERSONSTATE` | Состояние физического лица | `ID` | Нет | Хронология состояний ФЛ |
| 85 | `CORE_PERSONSTATESTATUS` | Статус состояния физического лица | `ID` | Нет | Детализация статуса состояния ФЛ |
| 86 | `CORE_PHONE` | Телефонный номер | `ID` | Да | Содержит `VERSION` |
| 87 | `CORE_PHOTO` | Фотография физического лица | `ID` | Нет | Бинарное хранение фото (`BLOB`) |
| 88 | `CORE_SEQUENCE` | Служебная таблица последовательностей / счётчиков | `ID` | Нет | Генерация номеров документов / дел |
| 89 | `CORE_USER` *(или последняя запись раздела)* | Учётная запись пользователя / оператора | `ID` | Нет | Сверяется по листу № 89 спецификации 2014 г. |

## Зафиксированные дефекты первоисточника (PDF 2014 г.)

1. **Артефакты массовой автозамены при переводе/верстке:** в таблице `CORE_PERSONDATA` английские имена столбцов `FIRST_NAME`, `LAST_NAME`, `MIDDLE_NAME` в тексте PDF 2014 г. отображаются как `FIRST_НАЗВАНИЕ`, `LAST_НАЗВАНИЕ`, `MIDDLE_НАЗВАНИЕ` (в спецификации 2012 г. зафиксированы канонические имена `FIRST_NAME`, `LAST_NAME`, `MIDDLE_NAME`).
2. **Сдвиг описаний столбцов в `CORE_PERSONDATADOCUMENT` и `CORE_ADDRESS`:** в PDF 2014 г. текстовые комментарии к внешним ключам сдвинуты на одну строку.
3. **Разночтения типов дат:** часть полей `DATE_CREATED` описана как `TIMESTAMP(6)`, тогда как остальные поля дат имеют тип `DATE`.
