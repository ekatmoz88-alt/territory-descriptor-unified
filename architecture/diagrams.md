# Technical Documentation Portfolio — Architecture Catalogue

> **Interactive bilingual version:** [Open the EN/RU HTML architecture catalogue](../materials/architecture/architecture.html). It renders the same 10 Mermaid diagrams as this Markdown source. Seven additional component-level diagrams are maintained in [component-maps.md](./component-maps.md).
>
> **Reusable Mermaid fragments:** [Open the Mermaid Patterns Library](./mermaid-patterns.md). It provides copy-and-adapt starting points for system context, deployment, component, data-flow, sequence, ER and state diagrams. These are reusable source snippets, not native Mermaid macros.
>
> **System context and scope:** [Русская версия](./system-context-and-scope.ru.md) · [English version](./system-context-and-scope.en.md). These companion documents explain the unified ARM boundary, its internal contours, external External Integration Service/External Data Service boundaries, and the limitations of historical three-tier/deployment descriptions.
>
> **Source-based reconstruction of supplied Visio diagrams:** [legacy application source и АРМ обработки досье](./deshifrator-14-source-reconstruction.ru.md) — component topology, functional and software-module inventories, federal SАПД/SЗД/FХД architecture, sequence and conflict workflows, trust-level views, and information-exchange lifecycle.
>
> **Data exchange and administration:** [Русская версия](./data-exchange-and-administration.ru.md) · [English version](./data-exchange-and-administration.en.md). Covers historical export/import workflows, file-based locking, user permissions, LOG records and technical identity links.
>
> **Access control:** [Русская версия](./access-control.ru.md) · [English version](./access-control.en.md). Includes the documented “Разрешить выгрузку / Allow data export” permission, its scope, limits and verification tests.

> **Evidence-based documentation.** This catalogue describes one workstation: Demonstration Records Processing Workstation. POSS, POMS and POSH External Data Service are internal contours; External Integration Service and External Data Service are external system boundaries. Historical diagrams that use the label legacy application source are retained as source-context views and do not establish another application identity.

## How to read these diagrams

- **Documented** — directly stated in the available project documentation or visible in inspected source excerpts.
- **Derived view** — a logical grouping of documented elements for readability; it is not a recovered deployment configuration.
- **Not reproduced in the public catalogue** — restricted endpoint paths, internal ownership details and installation-specific topology may be omitted. The underlying systems and their API operations are real; an omitted route or configuration detail is not evidence that the interface did not exist.
- The 17-module count for PPO PAK is mentioned in historical source materials. A complete authoritative list of all 17 modules has not been reconstructed; unknown modules are intentionally not invented. The historical label is retained as source context and does not, by itself, establish a separate application boundary.
- Demonstration Workstation, ARM Demonstration Workstation, R&D “Demo-Workstation” and Dossier Processing Workstation are treated in this catalogue as names for the same software workstation. They must not be modelled as separate application boundaries without evidence of separate implementations.
- ARM PPZ/PVK operational guidance belongs to the same overall project documentation set but is maintained as a separate supplementary reference area. AS Passport RF and MSKTs materials are also indexed separately in [Supplementary source systems](../materials/reference-systems/README.md). These reference areas are not modelled as core workstation modules without implementation evidence.

---

## 1. Unified workstation and external boundaries

```mermaid
flowchart TB
  subgraph ARM["Единый программный комплекс АРМ"]
    POSS["Stationary contour — стационарный контур"]
    POMS["Mobile contour — мобильный контур"]
    POSH["Internal integration gateway — внутренний шлюз"]
    CIT["«Граждане» — функциональная область"]
    POSS --- POMS
    POMS --- POSH
    POSS --- CIT
    POMS --- CIT
  end

  EIS["External Integration Service<br/>внешняя интеграционная система / сервис"]
  EDS["External Data Service<br/>внешняя ведомственная БД"]
  SUP["Supplementary reference materials:<br/>ARM PPZ/PVK · AS Passport RF · MSKTs"]
  ANALYTICS["Independent analytics project"]
  HARDWARE["Separate hardware project"]

  POSH <-->|"доступ к External Data Service; протокол требует проверки"| EDS
  ARM -.->|"внешний интеграционный контракт; маршрут требует проверки"| EIS
  SUP -.->|"дополнительные материалы; не включены в модель АРМ"| ARM
  ANALYTICS -.->|"отдельный проект; не часть модели АРМ"| ARM
  HARDWARE -.->|"отдельный проект; интеграция не установлена"| ARM
```

**Boundary note.** All four names identify one ARM. The three contours shown inside it are internal. External Integration Service and External Data Service are external boundaries. The independent analytics project, the separate hardware project and supplementary source collections retain separate project boundaries; no integration with them is established.


## 2. Functional-area inventory in historical PPO PAK source materials

```mermaid
flowchart TB
  subgraph TERR["АРМ — функциональные области (историческая метка источника: legacy application source)"]
    CORE["CORE domain<br/>persons, identity data, documents,<br/>cases, addresses, payments"]
    DICT["DICT domain<br/>reference data"]
    RP["RP<br/>Russian passport"]
    FP["FP<br/>foreign passport"]
    REG["REG<br/>registration accounting"]
    MIG["MIG<br/>migration accounting"]
    OTHER["Other subject-area tables<br/>207 tables in the described DB inventory"]
    OTHERDOM["Named areas in available materials:<br/>citizenship, invitations, visas,<br/>asylum, labour migration"]
    MODCOUNT["17 functional modules are mentioned;<br/>full verified module-by-module inventory<br/>is not available yet"]
    CORE --> RP
    CORE --> FP
    CORE --> REG
    CORE --> MIG
    DICT --> RP
    DICT --> FP
    DICT --> REG
    DICT --> MIG
    OTHER --> OTHERDOM
    MODCOUNT -.->|inventory gap| OTHER
  end
```

**Inventory notes.** The database overview reports 401 tables: 44 `ENTITY_*`, 104 `REFERENCE_*`, 11 `DOC_*`, 10 `TRAVEL_DOC_*`, 17 `REGISTRATION_*`, 8 `MIGRATION_*`, and 207 in other subject areas. A separate physical specification contains 381 numbered entries. These figures come from different source documents and have not been reconciled; neither should be silently substituted for the other. The named subject areas above are not a verified one-to-one list of the 17 functional modules. Table counts are database inventory data, not module counts. The mapping of this historical source inventory to the internal contours of the unified ARM requires verification; it is not evidence of a separate application boundary.

## 3. Database technology and logical data architecture in historical source materials

### 3.1 What is established

The historical database overview labelled legacy application source identifies Oracle as the DBMS and reports an inventory of 401 tables grouped by naming prefixes. The physical mapping of this database inventory to the internal contours of the ARM is not established by the reviewed evidence. This is not the separate independent analytics project. A separate physical specification lists 381 numbered entries. The two counts belong to different documents and have not been reconciled. This is evidence of database technology and source-specific inventories; it is **not** evidence of Oracle instance topology, physical storage layout, schema ownership, or application deployment.

```mermaid
flowchart TB
  DBMS["Oracle DBMS<br/>database technology identified in source materials"]
  subgraph INVENTORY["Reported table inventory — 401 tables"]
    CORE["ENTITY_* — 44 tables"]
    DICT["REFERENCE_* — 104 tables"]
    RP["DOC_* — 11 tables"]
    FP["TRAVEL_DOC_* — 10 tables"]
    REG["REGISTRATION_* — 17 tables"]
    MIG["MIGRATION_* — 8 tables"]
    OTHER["Other subject areas — 207 tables"]
  end
  DBMS --- INVENTORY
  NOTE["Inventory grouping only<br/>Not an owner/schema map or physical ERD"]
  INVENTORY -.-> NOTE
```

The prefix groups are an inventory classification from the available overview. They must not be treated as Oracle schema owners, tablespaces, application modules, or one-to-one functional module mappings unless Oracle metadata confirms that interpretation.

### 3.2 Conceptual entity relationships — provisional

```mermaid
erDiagram
  ENTITY_PERSON ||--o{ ENTITY_PERSONDATA : has_identity_versions
  ENTITY_PERSONDATA ||--o{ ENTITY_PERSONDATADOCUMENT : links
  ENTITY_DOCUMENT ||--o{ ENTITY_PERSONDATADOCUMENT : referenced_by
  ENTITY_PERSON ||--o{ ENTITY_PERSON_ADDRESS : has
  ENTITY_PERSON ||--o{ ENTITY_CITIZENSHIP : has
  ENTITY_PERSON ||--o{ ENTITY_PERSON_STATE : has
  ENTITY_CASE ||--o{ ENTITY_PERSON_CASE : specializes
  ENTITY_CASE ||--o{ ENTITY_OPERATION : records
  ENTITY_CASE ||--o{ ENTITY_CASE_PERSON_ENTITY : contains
  ENTITY_CASE ||--o{ ENTITY_CASE_PERSON_ADDRESS : records
  ENTITY_PERSON ||--o{ ENTITY_PERSON_CASE : subject_of
  ENTITY_DOCUMENT ||--o{ ENTITY_DOCUMENT_SCAN : has_scans
  ENTITY_CASE ||--o{ ENTITY_PAYDOC : may_reference
  REFERENCE_REFERENCE ||--o{ ENTITY_DOCUMENT : classifies
```

**Model scope.** This is a conceptual ER model: it expresses logical entity relationships and is not the physical Oracle data model. The labels in the diagram identify conceptual data objects; they do not by themselves establish physical table names or database constraints. `REFERENCE_REFERENCE` is a logical placeholder for dictionary data, not a confirmed Oracle table name.

### 3.3 Physical Oracle schema and dependency metadata

The physical Oracle model is a separate artefact. It describes actual database objects, columns, keys, constraints, ownership and object dependencies. To derive or verify it, use permitted Oracle metadata or a DDL-only export, subject to the database account's permissions:

- schema users and object inventory: `ALL_USERS`, `ALL_OBJECTS`;
- physical tables and columns: `ALL_TABLES`, `ALL_TAB_COLUMNS`;
- primary, foreign, unique and check constraints: `ALL_CONSTRAINTS`, `ALL_CONS_COLUMNS`;
- views, source code and triggers: `ALL_VIEWS`, `ALL_SOURCE`, `ALL_TRIGGERS`;
- object dependencies: `ALL_DEPENDENCIES`;
- grants and role privileges, where permitted: `ALL_TAB_PRIVS`, `ALL_ROLE_PRIVS`.

These Oracle views are metadata sources for the physical model; they are not part of the conceptual ER model. Use a permitted metadata-only or DDL-only export. Do not provide production table rows, personal data, passwords, connection strings, keys, or other production secrets.

## 4. Historical deployment variants — applicability to the ARM requires verification

Historical operational documentation describes centralized and distributed operating modes and separate or combined application/database server placement. Their applicability to the unified ARM and to its internal contours must be verified against the primary specification; this diagram is retained as source-context evidence, not as a second application boundary.

```mermaid
flowchart TB
  subgraph CENTRAL["Centralized operating mode"]
    C_OFFICES["Territorial offices"]
    C_THIN["Thin clients"]
    C_APP["Single regional ARM deployment instance (historical source label: legacy application source)"]
    C_DB[("Regional database")]
    C_OFFICES --> C_THIN --> C_APP --> C_DB
  end

  subgraph DISTRIBUTED["Distributed operating mode"]
    R_OFFICES["Offices with high-speed connectivity"]
    R_THIN["Thin clients"]
    R_APP["Regional application"]
    R_DB[("Regional database")]
    L_OFFICE["Office with unstable / unavailable link"]
    L_THIN["Local thin clients"]
    L_APP["Local application server"]
    L_DB[("Local database")]
    R_OFFICES --> R_THIN --> R_APP --> R_DB
    L_OFFICE --> L_THIN --> L_APP --> L_DB
    L_DB -->|Batch transfer or removable media; replication details to verify| R_DB
    R_DB -->|Batch transfer or removable media; replication details to verify| L_DB
  end
```

The documentation also specifies two server-placement alternatives: separate application and database servers, or a combined server. A distinct lower-capacity dedicated-server profile is described separately. See [Deployment Architecture](../materials/territory/docs/03-deployment-architecture.md) and [Historical Platform Requirements](../materials/territory/docs/05-platform-requirements.md).

The source does not establish actual regional topology, number of installed instances, replication protocol, conflict-resolution policy, failover nodes, or disaster-recovery arrangements. This is a documented-variants diagram, not a site-specific as-built deployment.

## 5. External integration landscape in historical source materials

```mermaid
flowchart LR
  APP["Unified ARM<br/>external exchange boundary to verify"]
  IF["External exchange interfaces<br/>technical contracts not verified"]
  APP --- IF
  IF --- UIG["External Authority A<br/>visa / expulsion / deportation data<br/>direction not specified"]
  IF --> VYB["External Authority B<br/>export / form 1.1 РИУР"]
  GIAC["External Authority C<br/>responses / Криминал-И / offences"] --> IF
  IF --- ROS["External Authority D<br/>forms 12-П and 12-В<br/>direction not specified"]
  ZAGS["External Authority E<br/>birth / death records"] --> IF
  IF --- RP["External Authority F<br/>export path normalization<br/>direction not specified"]
  IF --- SK["External Integration Hub<br/>СМЭВ / ЕПГУ / ФНС / ДКС МИД<br/>direction not specified"]
```

The diagram shows seven documented **external exchange areas**. Direction is explicit in the reviewed source only for three: export to External Authority B, and incoming information from External Authority C and External Authority E. The remaining four links are neutral because their direction is not established. These are not claims of verified live integrations. Protocols, endpoints, authentication, message schemas, ownership of each adapter, and current operational status are not established.

## 6. Dossier Processing Workstation — hardware/software boundary

```mermaid
flowchart TB
  OP["Operator"]
  STUI["Stationary station — workstation software"]
  STDATA["Stationary station — data / processing"]
  MOBUI["Mobile station — workstation software"]
  MOBDATA["Mobile station — data / processing"]
  EXCHANGE["Data exchange between stations<br/>details follow source specification"]
  HW["Peripheral equipment<br/>keyboard, pointing device, scanner,<br/>printer, laminator and other listed devices"]
  UNK["Exact component ownership, interfaces,<br/>message formats and deployment constraints<br/>must be verified against the complete specification"]
  OP --> STUI
  OP --> MOBUI
  STUI --> STDATA
  MOBUI --> MOBDATA
  STDATA --> EXCHANGE
  EXCHANGE --> STDATA
  EXCHANGE --> MOBDATA
  MOBDATA --> EXCHANGE
  HW --- STUI
  HW --- MOBUI
  EXCHANGE -.-> UNK
```

This is a system decomposition of the Dossier Processing Workstation from its specification: stationary and mobile stations, user interaction, peripherals, and an exchange boundary. It does not assert a specific network protocol or a particular physical connection for every peripheral.

## 7. Dossier Processing Workstation — application suite and component architecture

```mermaid
flowchart TB
  subgraph SUITE["Dossier Processing Workstation — application suite"]
    OCRAPP["OCR component"]
    MOBILE["MobileModule.exe"]
    STATIONARY["DesktopModule.exe"]
    PRINT["Printer / DocumentRenderer"]
  end
  subgraph OCRPARTS["OCR component — documented implementation"]
    OCR["Tesseract OCR 3.02"]
  end
  subgraph MOBILEPARTS["MobileModule — documented components"]
    MUI["WPF user interface"]
    MOBDB[("MobileModule.db3")]
    SOAP["External Integration Service SOAP client configuration"]
    FILEOUT["File exchange / removable media"]
  end
  subgraph STPARTS["DesktopModule — documented components"]
    SUI["WPF user interface"]
    STDB[("DesktopModule.db3")]
    SQLITE["SQLite data access"]
    AddressReferenceService["AddressReferenceService endpoint configuration"]
    ELASTIC["Elasticsearch search service"]
  end
  subgraph PRINTPARTS["Printer / DocumentRenderer — document output"]
    LAYOUT["Passport / document layouts"]
    MRZ["MRZ and print formatting"]
    OUTPUT["Print-view / output generation"]
  end
  OCRAPP --> OCR
  MOBILE --> MUI
  MOBILE --> MOBDB
  MOBILE --> SOAP
  MOBILE --> FILEOUT
  STATIONARY --> SUI
  STATIONARY --> STDB
  STATIONARY --> SQLITE
  MOBILE -.->|AddressReferenceService endpoint configured| AddressReferenceService
  STATIONARY -.->|AddressReferenceService endpoint configured| AddressReferenceService
  AddressReferenceService --> ELASTIC
  PRINT --> LAYOUT
  LAYOUT --> MRZ --> OUTPUT
```

**Boundary warning.** The diagram distinguishes the OCR component, `MobileModule.exe`, `DesktopModule.exe` and `Printer / DocumentRenderer`. Tesseract OCR 3.02 is assigned to the OCR component; MRZ and print formatting are grouped under `Printer / DocumentRenderer`. The two SQLite databases and External Integration Service SOAP client configuration are shown under their documented applications. AddressReferenceService endpoint configuration is associated with both mobile and stationary applications. A direct runtime call from `DesktopModule` to `Printer / DocumentRenderer` is not established by the reviewed excerpts and is therefore not drawn.

## 8. Dossier Processing Workstation — SQLite data-access components

```mermaid
flowchart LR
  APP["Application code"]
  CMD["SQLiteCommandEx&lt;T&gt;<br/>command execution / result mapping"]
  PARAM["SQLiteCommandEx_Params<br/>typed parameter helpers"]
  FACTORY["ConnectionFactory<br/>shared SQLiteConnection"]
  READER["SQLiteDataReaderEx<br/>column access / ordinal cache"]
  MAP["SQLiteMaps<br/>row-to-model mapping"]
  MODEL["Application models"]
  DB[("DemoDB.sqlite")]
  APP --> CMD
  APP --> PARAM
  CMD --> FACTORY
  FACTORY --> DB
  CMD --> READER
  READER --> MAP
  MAP --> MODEL
```

The component names and responsibilities are based on reviewed C# excerpts. Connection lifetime, concurrency, disposal, null handling, and reader behavior are recorded as review findings in the data-access review; this diagram does not imply those risks have been resolved.

## 9. External Integration Service — client and SOAP service boundary

```mermaid
flowchart LR
  CLIENT_UI["External Integration Service client — UI / workflow"]
  PERSON_SEARCH["Person and dossier search"]
  CASE_HANDLING["Case and dossier handling"]
  DOC_WORKFLOW["Document issue / rollback workflow"]
  LOCAL_STORAGE["Local case and dossier storage"]
  SOAP_CLIENT["External Integration Service SOAP client"]
  External Integration Service_SERVICE["External Integration Service SOAP service"]
  SERVICE_OPERATIONS["Operations:<br/>searchRecords<br/>listRelatedDocuments<br/>getRecordDetails<br/>listRelatedCases<br/>getDocumentDetails<br/>getAddressDetails<br/>listReferenceValues<br/>applyChange<br/>revertChange"]
  CLIENT_UI --> PERSON_SEARCH
  CLIENT_UI --> CASE_HANDLING
  CLIENT_UI --> DOC_WORKFLOW
  CASE_HANDLING --> LOCAL_STORAGE
  LOCAL_STORAGE --> CASE_HANDLING
  PERSON_SEARCH --> SOAP_CLIENT
  DOC_WORKFLOW --> SOAP_CLIENT
  SOAP_CLIENT -->|SOAP XML contract| External Integration Service_SERVICE
  External Integration Service_SERVICE -->|SOAP XML response| SOAP_CLIENT
  External Integration Service_SERVICE --> SERVICE_OPERATIONS
```

The operation names are taken from the public API description and source-review notes. Exact SOAP envelopes, namespaces, SOAPAction values, schemas, authentication, error contracts, and endpoint details must be verified against the WSDL and approved integration documentation.

---

## 10. Coverage and remaining verification

| System / area | Architecture views included | Remaining evidence needed |
|---|---|---|
| Historical source notation “legacy application source” | Functional domains, conceptual data model, deployment variants, server placement and seven external exchange areas; mapping to the ARM contours requires verification | Authoritative list of all 17 modules; complete physical ERD; adapter contracts; actual regional topology; synchronization rules |
| ПО — workstation specification | Stationary/mobile workstation decomposition, peripherals, exchange boundary | Full component inventory, hardware mapping, interface/control descriptions, verified data-flow details |
| ПО | OCR component (Tesseract OCR 3.02), MobileModule.exe, DesktopModule.exe, Printer/DocumentRenderer (MRZ and printing), separate SQLite databases | Complete source tree, project references, executable ownership per feature, full schema and runtime configuration |
| External Integration Service | Client/service boundary, SOAP operations, search sequence | WSDL/XSD, exact service contract, full client source, deployment and security configuration |
| Supplementary systems | Separate source notes for ARM PPZ/PVK, AS Passport RF and MSKTs | Original covers, version/revision, ownership and any actual integration evidence |

## 11. Evidence and change policy

- Keep documented facts separate from derived views and explicitly label provisional models.
- Preserve conflicting source inventories with their provenance; do not reconcile counts without authoritative evidence.
- Do not infer deployment topology, integration direction, protocol, ownership or runtime behaviour from a neutral relationship or an omitted detail.
- Update a diagram only when a source document, inspected source excerpt or verified metadata supports the change.
- Record unresolved questions in the relevant section and in the coverage table instead of filling gaps with assumptions.
