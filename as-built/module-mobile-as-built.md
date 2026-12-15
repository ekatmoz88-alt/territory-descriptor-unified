# ModuleMobile 1.40 — As-Built: локальное хранение, SOAP и файловый обмен

**Статус:** As-Built / reverse engineering. Документ основан на статическом анализе локального комплекта версии 1.40 (21.11.2014), декомпиляции сборок и проверке одной локальной SQLite-БД. Он описывает подтверждённую реализацию клиента, а не гарантированное поведение сервера или всех установок.

## 1. Область и состав комплекта

В каталоге ModuleMobile обнаружены:

- ModuleMobile.exe и ModuleMobile.exe.config;
- DbMobile.dll, DbCommon.dll;
- Common.dll, Common.Data.dll, Common.Wpf.dll;
- Umms.dll;
- ModuleMobile.db3;
- библиотеки SQLite и NLog.

Для исследованного ModuleMobile.exe и связанных библиотек указана версия сборки 1.40.0.0; приложение рассчитано на .NET Framework 4.5.

### Роли сборок по проверенному коду

| Сборка | Подтверждённое назначение |
|---|---|
| ModuleMobile.exe | WPF-приложение, главное окно, пользовательские команды и ModuleMobile.UmmsClient.Service |
| Umms.dll | SOAP proxy NpWSService и типы запросов/ответов UMMS |
| Common.Data.dll | Модели досье, документов, адресов, дел, сценариев, пользователей и передачи |
| Common.dll | TransferManager, StringCipher, SecurityContext, FingerPrint, журналирование |
| Common.Wpf.dll | Общие элементы WPF-интерфейса, включая ввод пароля и адресный поиск |
| DbCommon.dll | ConnectionFactory, SQLite-команды и SecurityProvider |
| DbMobile.dll | В исследованном файле декомпиляция показала только атрибуты сборки; прикладные классы не обнаружены |

Последний пункт не доказывает, что DLL была лишней для всех вариантов сборки; он фиксирует результат декомпиляции именно исследованного бинарного файла.

## 2. Конфигурация и внешние адреса

ModuleMobile.exe.config содержит настройки:

- UmmsServiceUrl — базовый адрес SOAP-интеграции UMMS;
- FiasUrl — адрес локально настроенного сервиса ФИАС;
- максимальное количество результатов поиска;
- размер шрифта и параметры окна.

Клиентский GetUmmsServiceUrl() берёт сохранённую настройку и добавляет SOAP-путь /umms-web/soap/integration/np?wsdl, если URL не был переопределён внутри объекта клиента.

Фактические адреса окружений в публичной документации не приводятся. Наличие URL в конфигурации подтверждает настройку клиента, но не доступность сервера и не успешное выполнение запроса.\n\n### ФИАС: подтверждённый HTTP-вызов\n\nВ `Common.Wpf.dll` `AddressSearchControl` передаёт `FiasUrl` в `FiasClient.GetResult()`. `FiasClient` формирует поисковый URL для endpoint адресных объектов, создаёт `HttpWebRequest`, задаёт метод `POST`, заголовки `ContentType: text/xml` и `Accept: application/xml`, отправляет запрос и читает ответ через `GetResponse()`. Следовательно, ФИАС — не только сохранённая настройка: в клиентском коде есть реальный путь HTTP-поиска адресов. Это подтверждает реализацию вызова, но не успешную доступность конкретного сервера во время исследования.

## 3. Клиент UMMS и SOAP-вызовы

В ModuleMobile.exe находится ModuleMobile.UmmsClient.Service. В Umms.dll — generated proxy Umms.NpWSService : SoapHttpClientProtocol.

В proxy версии 1.40 обнаружены 15 операций:

- authorize;
- searchPersonFile;
- getPersonDocuments;
- getPersonAddresses;
- getPersonCasesInfo;
- getDocumentDetail;
- getAddressDetail;
- issueNewDocument;
- rollbackIssueNewDocument;
- processS2, rollbackS2;
- processS3, rollbackS3;
- processS4, rollbackS4.

Это перечень операций клиентского proxy, а не утверждение о полном составе серверного API.

### Подтверждённые клиентские цепочки

- Authorise() создаёт NpWSService, задаёт URL и вызывает authorize. Метод читает файл certificate.crt и передаёт его байтовое содержимое в SOAP-запросе.
- SearchPerson() вызывает Authorize() перед searchPersonFile; при неуспешной авторизации возвращает пустой список результатов.
- GetPersonDocuments(personId) вызывает getPersonDocuments, затем при преобразовании каждого элемента с непустым вложенным документом вызывает getDocumentDetail(documentId).
- GetPersonAddresses(personId) вызывает getPersonAddresses, затем getAddressDetail(personAddressId) для получения подробностей адреса.
- GetPersonCases(personId) вызывает getPersonCasesInfo, отдельно преобразует declarantCaseInfo и nonDeclarantCaseInfo в две коллекции.

В исследованных реализациях GetPersonDocuments, GetPersonAddresses и GetPersonCases отдельный вызов Authorize() непосредственно перед запросом не обнаружен. Это наблюдение о локальных методах, а не вывод о серверной политике доступа или обо всех возможных уровнях авторизации.

### Сценарные операции

Клиентская служба формирует запросы для сценариев 1–4 и вызывает соответствующие SOAP-операции. Для сценариев 1–3 в коде присутствуют отдельные методы отката. Состав полей запросов и поведение локальных коллекций описаны в инвентаризации UMMS proxy и моделей и в документе о модели данных и обмене.

Наличие метода в proxy и вызов из клиентского кода подтверждают реализацию клиентского пути, но не доказывают успешный обмен с реальным сервером.

## 4. Локальная SQLite-БД ModuleMobile

Проверен локальный файл ModuleMobile.db3 из исследованного комплекта версии 1.40.

Фактические таблицы и количество строк в этой копии:

| Таблица | Строк |
|---|---:|
| User | 2 |
| UserRole | 2 |
| UserAction | 61 |

sqlite_sequence — служебная таблица SQLite.

В этой БД не обнаружены таблицы досье, документов, адресов или дел. Следовательно, проверенная копия ModuleMobile.db3 используется для локальных пользователей, ролей и журнала действий; рабочие досье в ней не хранятся.

ConnectionFactory в DbCommon.dll строит путь к БД из каталога сборки DbCommon и имени entry assembly с расширением .db3. Для запуска ModuleMobile.exe это имя ModuleMobile.db3.

DbMobile.dll в исследованном бинарном комплекте не содержит обнаруженных прикладных классов; подключение к SQLite и локальные пользовательские операции видны в DbCommon.dll.

Количество записей относится только к исследованному файлу БД и не является нормативным количеством для других установок.

## 5. Пользователи, роли и журнал

SecurityProvider выполняет локальные операции над таблицами User, UserRole и UserAction.

Подтверждены:

- AuthenticateUser(login, password) сравнивает переданные значения Login и Password в SQL-запросе;
- CreateUser() и UpdateUser() передают UserModel.Password в параметр записи без видимого преобразования;
- GetUserList() читает Login, Password и RoleCode;
- интерфейс входа устанавливает SecurityContext.CurrentUser по результату AuthenticateUser;
- операции управления пользователями и входа/ошибки входа формируют записи журнала через AddLogItem.

В исследованном пути перед записью и сравнением локального пароля не обнаружено хеширования или шифрования. Это вывод по декомпилированному коду, а не публикация содержимого пользовательской таблицы. Фактические значения паролей и персональные данные не приводятся.

## 6. Файловый обмен со стационарным модулем

В Common.dll реализован TransferManager. Для мобильного модуля подтверждены два направления обмена.

### Вход: datchanges.umms

1. TransferManager.LoadMm() обнаруживает съёмный носитель и читает файл datchanges.umms.
2. XML десериализуется в TransferDossierModel.
3. ModuleMobile.MainWindow.LoadMmCommandOnExecuted() запрашивает пароль.
4. Введённое значение сравнивается с TransferDossierModel.Pwd.
5. При совпадении список Dossier переносится в ImportedFromSmDossiers в памяти приложения.

### Выход: datsynch.umms

1. После обработки досье вызывается TransferManager.ExportSynchResults(models, pwd).
2. В TransferDossierModel помещаются список досье и введённое значение Pwd.
3. XmlSerializer сериализует модель в XML.
4. XML записывается в datsynch.umms на съёмном носителе.
5. При определённом условии обработчик очищает импортированную коллекцию и вызывает DeleteFileExportUmms() для удаления файла входного обмена datchanges.umms.

Таким образом, для этих двух потоков подтверждён файловый обмен через съёмный носитель. Этот путь сам по себе не доказывает постоянное сетевое соединение между стационарным и мобильным модулями.\n\n### Чтение и запись XML\n\n`WriteToStream()` возвращает `MemoryStream` в начало, читает его как текст и записывает через `StreamWriter`. До этого `XmlSerializer` сериализует объект в `MemoryStream`. `ReadModel()` читает весь входной поток в строку и передаёт её `XmlSerializer.Deserialize()`. В этой цепочке не обнаружено преобразования XML в шифротекст или обратной расшифровки.\n\nДля отдельного потока `dat.umms` метод `TransferExport()` также помещает `CaseModel` и `Pwd` в `TransferModel`, сериализует модель через `XmlSerializer` и вызывает тот же `WriteToStream()`. Поэтому вывод о текстовой XML-записи относится и к `dat.umms` в проверенной реализации.

### Шифрование файлов

Проверка Pwd при загрузке — сравнение значения поля модели с введённым паролем. В показанном коде это не расшифровка файла.

StringCipher в Common.dll реализует методы Encrypt и Decrypt с использованием RijndaelManaged и получения ключевого материала через Rfc2898DeriveBytes. В повторной проверке `Common.dll` найдены только объявления этих методов; вызовов `StringCipher.Encrypt()` или `StringCipher.Decrypt()` из `TransferManager` не обнаружено. `TransferManager` передаёт сериализованный XML напрямую в `WriteToStream()`, а `ReadModel()` передаёт прочитанный текст прямо в `XmlSerializer.Deserialize()`.

**Вывод:** наличие криптографического класса подтверждено; его применение к datchanges.umms или datsynch.umms не установлено. Нельзя описывать эти файлы как зашифрованные на основании одной проверки пароля.

## 7. Границы и открытые вопросы

| Вопрос | Статус |
|---|---|
| Состав клиентских сборок и основные классы | Подтверждено комплектом 1.40 и декомпиляцией |
| Локальная БД пользователей/ролей/журнала | Подтверждено DDL и проверкой файла ModuleMobile.db3 |
| Хранение рабочих досье в ModuleMobile.db3 | Не обнаружено |
| Клиентские SOAP-операции и вызовы | Подтверждено proxy и кодом Service |\n| HTTP-поиск ФИАС | Подтверждён вызов из AddressSearchControl через FiasClient и HttpWebRequest POST |
| Чтение сертификата и вызов authorize | Подтверждено кодом |
| Файловые потоки dat.umms, datchanges.umms и datsynch.umms | Подтверждены кодом TransferManager; сериализация/запись XML проверена |
| Проверка пароля при чтении входного файла | Подтверждено кодом |
| Шифрование файлов обмена | В исследованном TransferManager не обнаружено; файлы записываются как XML-текст |
| Хеширование локальных паролей | Не обнаружено в проверенном пути |
| Успешная работа с реальным SOAP-сервером | Не проверялась в этом исследовании |
| Полный маршрут через ПОМС, ПОСС, ВБД или шлюз | Не установлен |

## 8. Источники и воспроизводимость

Исследование выполнено по локальному комплекту версии 1.40 (21.11.2014), включая ModuleMobile.exe, Umms.dll, Common.dll, Common.Data.dll, Common.Wpf.dll, DbCommon.dll, DbMobile.dll, конфигурационные файлы и локальную БД ModuleMobile.db3.

Ключевые точки декомпиляции:

- ModuleMobile.exe: ModuleMobile.UmmsClient.Service, MainWindow, LoadMmCommandOnExecuted, ExportToUmmsCommandOnExecuted;
- Umms.dll: NpWSService и SOAP DTO;
- Common.dll: TransferManager, StringCipher;\n- Common.Wpf.dll: AddressSearchControl, FiasClient (HTTP POST);
- DbCommon.dll: ConnectionFactory, SecurityProvider.

Локальные пути к исследовательским каталогам, реальные адреса окружений, сертификаты, пароли, персональные данные и содержимое рабочих файлов обмена в репозиторий не включаются.

## 9. Связанные материалы

- [UMMS: модель данных, идентификаторы, SQLite и файловый обмен](./umms-data-model-storage-and-transfer.md)
- [UMMS proxy: инвентаризация операций и клиентских интеграционных путей](./umms-descriptor-inventory.md)
- [SQLite Data Access Layer](./sqlite-data-layer.md)
- [Границы UMMS-клиента и модели персоны](./umms-client.md)
