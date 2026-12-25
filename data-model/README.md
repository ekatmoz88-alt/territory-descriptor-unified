# Data Model & Database Verification

Раздел содержит реконструированную логическую модель PostgreSQL для анализа данных Document Workstation, миграции Flyway и SQL-интеграционные тесты.

- [ER-модель 24 прикладных таблиц](reconstructed-erd.md)
- [Миграции и тесты](db/README.md)
- [Отдельный репозиторий миграций PostgreSQL](https://github.com/ekatmoz88-alt/External Case Service-database-migrations)

**Статус:** локальное выполнение SQL-пакета через psql подтверждено сохранёнными протоколами. Flyway CLI и GitLab CI не считаются проверенными без соответствующего прогона.

**Граница:** модель является реконструированной логической схемой, а не физической схемой промышленной Oracle/SQLite-БД и не доказательством фактической реализации ВБД или шлюза в приложении.
- [Интерактивная карта ИБ Reference Platform (26 модулей, As-Specified 2014)](../explorer/territory-db-explorer.html :ignore)

> 📊 **[Открыть интерактивную карту ИБ Reference Platform (26 модулей) в отдельной вкладке](../explorer/territory-db-explorer.html)**

<iframe src="../explorer/territory-db-explorer.html" title="Интерактивная карта ИБ Reference Platform (26 модулей)" style="width:100%;height:780px;border:1px solid #e2e8f0;border-radius:12px;margin:16px 0;background:#f8fafc" loading="lazy"></iframe>
