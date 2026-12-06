import { useMemo, useState } from "react";

type Category = "module" | "integration" | "data" | "scenario" | "evidence";
type Entry = {
  id: string;
  category: Category;
  title: string;
  description: string;
  status: "confirmed" | "partial" | "verify";
  statusText: string;
  source: string;
};

const entries: Entry[] = [
  {
    id: "stationary",
    category: "module",
    title: "Стационарный контур",
    description: "Рабочее место обработки и редактирования досье. В исходниках встречается ModuleStationary; его соответствие историческим названиям требует отдельной проверки.",
    status: "partial",
    statusText: "Частично подтверждено",
    source: "Документация и исходники модулей",
  },
  {
    id: "mobile",
    category: "module",
    title: "Мобильный контур",
    description: "Отдельный контур приложения. В нём найден клиент UMMS SOAP, создающий UmmsNpImplService и читающий адрес сервиса из UmmsServiceUrl.",
    status: "confirmed",
    statusText: "Подтверждено исходниками",
    source: "ModuleMobile/UmmsClient/UmmsClient.cs",
  },
  {
    id: "gateway",
    category: "module",
    title: "Шлюзовой контур",
    description: "Самостоятельная логическая область взаимодействия с внешней ведомственной БД. Не объединять со стационарным и мобильным контурами.",
    status: "partial",
    statusText: "Подтверждено на уровне документации",
    source: "README и архитектурные материалы",
  },
  {
    id: "umms-new",
    category: "integration",
    title: "UmmsNpImplService",
    description: "SOAP-клиент .NET с девятью операциями: поиск, получение сведений, выдача и откат выдачи документа, справочник стран и другие операции.",
    status: "confirmed",
    statusText: "Подтверждено C# proxy",
    source: "Сгенерированный proxy UmmsNpImplService",
  },
  {
    id: "umms-old",
    category: "integration",
    title: "NpWSService · исторический SOAP",
    description: "В журнале 2014 года встречаются authorize, processS2, rollbackS3 и getDocumentDetail. Полный контракт старого сервиса не восстановлен.",
    status: "partial",
    statusText: "Частично подтверждено логами",
    source: "UmmsLog.txt, 19.11.2014",
  },
  {
    id: "logical-model",
    category: "data",
    title: "Реконструированная модель данных",
    description: "Логическая модель PostgreSQL на 24 таблицы — результат реконструкции. Она не является физической схемой промышленной Oracle- или SQLite-базы.",
    status: "partial",
    statusText: "Реконструкция, не физическая схема",
    source: "README.md · Governance disclaimers",
  },
  {
    id: "search",
    category: "scenario",
    title: "Поиск досье",
    description: "Историческая цепочка вызовов: StartSearchCommandOnExecuted → GetDossiers → SearchPerson → Authorize → NpWSService.authorize.",
    status: "confirmed",
    statusText: "Подтверждено журналом вызовов",
    source: "UmmsLog.txt, 19.11.2014",
  },
  {
    id: "process-s2",
    category: "scenario",
    title: "processS2",
    description: "В журнале зафиксирован SOAP Fault: сервер не обнаружил или не получил изменённые новые данные, необходимые для сценария замены документа. Успех операции не подтверждён.",
    status: "confirmed",
    statusText: "Подтверждена ошибка, не успех",
    source: "UmmsLog.txt, 19.11.2014",
  },
  {
    id: "rollback-s3",
    category: "scenario",
    title: "rollbackS3",
    description: "Зафиксирована ошибка XML Schema Validation: элемент series встретился там, где ожидался core:user или core:type. Точная причина не установлена.",
    status: "confirmed",
    statusText: "Подтверждена ошибка XML",
    source: "UmmsLog.txt, 19.11.2014",
  },
  {
    id: "proxy-evidence",
    category: "evidence",
    title: "Контракт UmmsNpImplService",
    description: "Proxy подтверждает binding, три пространства имён, пустые SOAPAction и состав девяти операций. Endpoint по умолчанию не доказывает доступность сервера.",
    status: "confirmed",
    statusText: "Прямое свидетельство исходника",
    source: "C# proxy и атрибуты WebService",
  },
  {
    id: "log-evidence",
    category: "evidence",
    title: "Журнал UMMS",
    description: "Лог подтверждает попытки вызовов, SOAP Fault, транспортные ошибки и ошибки XML validation. Он не подтверждает успешное завершение бизнес-операций.",
    status: "confirmed",
    statusText: "Прямое свидетельство журнала",
    source: "UmmsLog.txt, 19.11.2014",
  },
  {
    id: "open-questions",
    category: "evidence",
    title: "Открытые вопросы реконструкции",
    description: "Точная топология, все связи компонентов, полный контракт NpWSService и соответствие некоторых исторических названий модулям требуют дополнительной проверки.",
    status: "verify",
    statusText: "Требует проверки",
    source: "Реестр ограничений документации",
  },
];

const labels: Record<Category | "all", string> = {
  all: "Все",
  module: "Модули",
  integration: "Интеграции",
  data: "Данные",
  scenario: "Сценарии",
  evidence: "Доказательства",
};

function App() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");

  const visible = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("ru");
    return entries.filter((entry) => {
      const matchesCategory = category === "all" || entry.category === category;
      const haystack = [entry.title, entry.description, entry.source, entry.statusText].join(" ").toLocaleLowerCase("ru");
      return matchesCategory && (!normalized || haystack.includes(normalized));
    });
  }, [query, category]);

  const counts = useMemo(() => ({
    total: entries.length,
    confirmed: entries.filter((item) => item.status === "confirmed").length,
    partial: entries.filter((item) => item.status === "partial").length,
    verify: entries.filter((item) => item.status === "verify").length,
  }), []);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Комплекс обработки документов — Explorer">
          <span className="brand-mark">К</span>
          <span>Комплекс обработки документов <b>Explorer</b></span>
        </a>
        <span className="topbar-note">DOCUMENTATION WORKSPACE / PROTOTYPE</span>
      </header>

      <main id="top">
        <section className="hero">
          <div className="eyebrow"><span className="pulse" /> SYSTEM KNOWLEDGE BASE</div>
          <h1>Комплекс обработки<br /><span>документов</span></h1>
          <p className="hero-copy">
            Обозреватель архитектуры и документации рабочего комплекса обработки досье.
            Внутренние контуры и внешние системные границы показаны раздельно.
          </p>
          <div className="hero-meta">
            <span>REVERSE ENGINEERING</span><i /> <span>AS-BUILT KNOWLEDGE</span><i /> <span>RU</span>
          </div>
        </section>

        <section className="metrics" aria-label="Сводка каталога">
          <div className="metric"><span>Элементов каталога</span><strong>{counts.total.toString().padStart(2, "0")}</strong></div>
          <div className="metric"><span>Подтверждено</span><strong className="green">{counts.confirmed.toString().padStart(2, "0")}</strong></div>
          <div className="metric"><span>Частично</span><strong className="amber">{counts.partial.toString().padStart(2, "0")}</strong></div>
          <div className="metric"><span>Нужно проверить</span><strong className="muted">{counts.verify.toString().padStart(2, "0")}</strong></div>
        </section>

        <section className="section">
          <div className="section-heading">
            <div><div className="eyebrow">01 / LOGICAL VIEW</div><h2>Границы комплекса</h2></div>
            <span className="section-caption">Логическая модель · не схема развёртывания</span>
          </div>
          <div className="system-boundary">
            <div className="boundary-heading"><span>INTERNAL SYSTEM BOUNDARY</span><b>Рабочая станция обработки досье</b></div>
            <div className="architecture">
              <div className="architecture-node"><span className="node-index">AREA 01</span><span className="node-icon">▦</span><h3>Стационарный контур</h3><p>Обработка и редактирование досье</p></div>
              <div className="architecture-node active-node"><span className="node-index">AREA 02</span><span className="node-icon">⌘</span><h3>Мобильный контур</h3><p>Поиск и обмен досье</p></div>
              <div className="architecture-node"><span className="node-index">AREA 03</span><span className="node-icon">⇥</span><h3>Шлюзовой контур</h3><p>Взаимодействие с внешней ведомственной БД</p></div>
            </div>
          </div>
          <div className="external-boundaries">
            <div className="external-node"><span className="node-index">EXTERNAL SYSTEM 01</span><h3>External Integration Service</h3><p>Внешняя интеграционная система или сервис</p></div>
            <div className="external-node"><span className="node-index">EXTERNAL SYSTEM 02</span><h3>External Data Service</h3><p>Внешняя ведомственная база данных</p></div>
          </div>
          <div className="notice"><span className="notice-icon">i</span><p><b>Важно:</b> внешние системы показаны как отдельные границы. Линии взаимодействия намеренно не нарисованы: точные маршруты и протоколы для всех связей пока не подтверждены.</p></div>
        </section>

        <section className="section catalog-section">
          <div className="section-heading">
            <div><div className="eyebrow">02 / KNOWLEDGE CATALOG</div><h2>Каталог системы</h2></div>
            <span className="section-caption">{visible.length} / {entries.length} записей</span>
          </div>
          <div className="controls">
            <label className="search-box"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Найти модуль, метод, сценарий..." /></label>
            <div className="filters" aria-label="Категории">
              {(Object.keys(labels) as Array<Category | "all">).map((key) => (
                <button key={key} className={category === key ? "filter active-filter" : "filter"} onClick={() => setCategory(key)}>{labels[key]}</button>
              ))}
            </div>
          </div>
          <div className="catalog-grid">
            {visible.map((entry) => (
              <article className="entry-card" key={entry.id}>
                <div className="card-topline"><span className="category-label">{labels[entry.category]}</span><span className={`status-dot status-${entry.status}`} title={entry.statusText} /></div>
                <h3>{entry.title}</h3>
                <p>{entry.description}</p>
                <div className="card-bottom"><span className={`status-label text-${entry.status}`}>{entry.statusText}</span><span className="source-label">SOURCE: {entry.source}</span></div>
              </article>
            ))}
            {visible.length === 0 && <div className="empty-state"><span>⌕</span><b>Ничего не найдено</b><p>Попробуй изменить запрос или выбрать другую категорию.</p></div>}
          </div>
        </section>

        <section className="section">
          <div className="section-heading"><div><div className="eyebrow">03 / EVIDENCE POLICY</div><h2>Как читать статусы</h2></div></div>
          <div className="status-guide">
            <div><span className="guide-mark confirmed-mark" /><b>Подтверждено</b><p>Есть прямое свидетельство в исходнике, спецификации или журнале.</p></div>
            <div><span className="guide-mark partial-mark" /><b>Частично подтверждено</b><p>Известна часть поведения, но полного контракта или результата нет.</p></div>
            <div><span className="guide-mark verify-mark" /><b>Требует проверки</b><p>Связь или назначение нельзя считать установленным фактом.</p></div>
          </div>
        </section>

        <footer>
          <div className="footer-brand"><span className="brand-mark">К</span><b>Комплекс обработки документов · Explorer</b></div>
          <p>Самостоятельный исследовательский прототип. Не является оригинальной ППО «Территория» и не подключается к ведомственным системам.</p>
          <p className="footer-small">Публичная версия содержит только структурированные безопасные сведения. Первичные исходники и внутренние материалы остаются в приватном архиве.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;