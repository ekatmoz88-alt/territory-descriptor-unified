# Document Processing Workstation / АРМ обработки досье

- [Overview](/)

## 1. As-Specified
- Требования и спецификации
- ОКР «Reference Workstation Project»
  * [Контур ПОШ ВБД ↔ ВБД](specs/posh-vbd-gateway-spec.md)
- Технические требования
- Спецификации внутренних контуров
- ПМИ / Методика испытаний

## 2. Logical Architecture
- Архитектура и интеграции
- Контекст и границы АРМ
- Интеграции, файловый обмен и MRZ

## 3. As-Built
- Reverse Engineering
- Инвентаризация кода
  * [External Case Service SOAP Faults и исключения](as-built/umms-soap-faults.md)
- Адресная подсистема — модели, справочник типов и поиск ФИАС
- MRZ TD3 — структура и контрольные цифры
- Printer.exe — аудит формирования МЧЗ
- SQLite Data Access Layer
- DbStationary — реестр исходников и доказательств
- C# / SQLite Data Access Layer Review
- OCR и распознавание шрифтов
- SymbolAnalyzator — анализ признаков символа и хэширование
- Матрица трассировки

## 4. Verification
- Результаты испытаний
- Матрица ТЗ–МИ–реализация
- Реестр дефектов BUG-01–BUG-07
- Матрица доказательств исходного проекта

## 5. Data Model
- Модель данных
- ERD — 24 прикладные таблицы
- Oracle: сверка логического и физического каталогов
- Миграции и SQL-тесты
- Матрица трассировки SOAP ↔ БД

## Repository
  * Интерактивная карта ИБ (26 модулей)
  * Интерактивная ERD-схема (24 таблицы)
