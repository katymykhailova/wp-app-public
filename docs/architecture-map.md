---
status: current
mode: current
updated_at: "2026-11-20"
reflects_commit: "57df538"
language: "JavaScript (ES modules), Node.js 22"
build_cmd: "npm --prefix backend run build && npm --prefix frontend run build"
test_cmd: ""
lint_cmd: "npm --prefix backend run lint && npm --prefix frontend run lint"
migration_tool: ""
frontend: "React 19 + Vite 7 + SCSS Modules"
---

# Architecture map — app-agenticengineering

> Ist-Stand der Intranet- und Reporting-Anwendung. Die Karte dient als Referenz für die SDD-Folgeschritte. Bei Änderungen an den beschriebenen Modulen mit `survey` aktualisieren.

## Stack

- **Laufzeit und Backend.** JavaScript als ES-Module auf Node.js 22. Express ^5.1 stellt REST-Endpunkte bereit, Babel ^7.28 baut `src` nach `dist`, Nodemon startet die Entwicklungsumgebung. Belege: `backend/containers/api/Dockerfile:3`, `backend/package.json:7`, `backend/package.json:10`, `backend/package.json:39`, `backend/package.json:49`.
- **Frontend.** React ^19.1, React Router ^7.7, Redux Toolkit ^2.9.2 mit RTK Query, Recharts ^3.10.1, Vite ^7.0.4 und Sass ^1.89.2. Belege: `frontend/package.json:16`, `frontend/package.json:26`, `frontend/package.json:31`, `frontend/package.json:34`, `frontend/package.json:48`.
- **Build und Lint.** Beide Pakete definieren eigene npm-Skripte. Die Befehle im Frontmatter führen jeweils beide Skripte vom Repository-Stamm aus. Die Docker-Buildstufen verwenden `npm ci` und `npm run build`. Belege: `backend/package.json:8`, `backend/package.json:24`, `frontend/package.json:6`, `backend/containers/api/Dockerfile:71`, `frontend/Dockerfile:2`.

## C4 — system as it is

```mermaid
C4Context
    title Systemkontext
    Person(employee, "Mitarbeitende", "Nutzen Intranet, Dateien und freigegebene Berichte")
    System(intranet, "Intranet und Reporting", "Oberfläche und REST-API")
    System_Ext(directory, "LDAP-Verzeichnis", "Unternehmensanmeldung")
    SystemDb_Ext(db2, "IBM Db2 for i", "Operative Daten für Berichte")
    Rel(employee, intranet, "Verwendet im Browser")
    Rel(intranet, directory, "Prüft Anmeldung über LDAP")
    Rel(intranet, db2, "Liest Berichtsdaten über ODBC")
```

```mermaid
C4Container
    title Container und Datenzugriffe
    Person(employee, "Mitarbeitende", "Browser")
    System_Ext(directory, "LDAP-Verzeichnis", "Unternehmensanmeldung")
    SystemDb_Ext(db2, "IBM Db2 for i", "Operative Berichtsdaten")
    System_Boundary(intranet, "Intranet und Reporting") {
        Container(proxy, "Reverse Proxy", "Nginx", "Leitet Seiten- und API-Anfragen weiter")
        Container(web, "Weboberfläche", "React und Vite", "Liefert die SPA und lädt deren Daten per REST")
        Container(api, "REST-API", "Node.js und Express", "Anmeldung, Reporting, Stammdaten und Dokumente")
        ContainerDb(files, "Dateiverzeichnisse", "Dateisystem", "JSON-Stammdaten und Dokumente")
        ContainerDb(testdb, "Lokale Testdatenbank", "Db2 Community", "Alternative Datenquelle im Testbetrieb")
    }
    Rel(employee, proxy, "Ruft die Oberfläche auf")
    Rel(proxy, web, "Leitet Seiten und Assets weiter")
    Rel(web, proxy, "Sendet REST-Anfragen aus dem Browser an /api/")
    Rel(proxy, api, "Leitet REST-Anfragen ohne /api/ weiter")
    Rel(api, directory, "Authentifiziert gegen LDAP")
    Rel(api, db2, "Liest SQL-Berichtsdaten über ODBC")
    Rel(api, testdb, "Liest SQL-Berichtsdaten im Testbetrieb über ODBC")
    Rel(api, files, "Liest Stammdaten und Dokumente")
```

Der Reverse Proxy leitet API-Aufrufe an Port 3200 weiter. Die Oberfläche kommt im Entwicklungsbetrieb vom Vite-Server auf Port 5173 und im Produktionsbetrieb vom statischen Nginx-Container auf Port 3000. Die lokale Db2-Instanz wird über ein Compose-Overlay zugeschaltet. Belege: `nginx.dev.conf:10`, `nginx.prod.conf:31`, `frontend/Dockerfile:19`, `docker-compose.test.yml:1`.

## Module inventory

| Module                      | Path                                                                                                        | Layers                                                                                 | Wired at                                                                                                                                  | Responsibility                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Backend                     | `backend/`                                                                                                  | Prozessstart, Express-App, Router, Middleware, Controller, Dienste und Hilfsfunktionen | `backend/src/server.js:1`, `backend/src/app.js:62`                                                                                        | Stellt die REST-API bereit.                                                                        |
| Anmeldung und Zugriff       | `backend/src/controllers/auth/`, `backend/src/middleware/`, `backend/src/services/`                         | Login/Logout, JWT-Dienst, Authentifizierung und Rollenprüfung                          | `backend/src/app.js:62`, `backend/src/app.js:81`, `backend/src/controllers/auth/login.controller.js:11`                                   | LDAP-Anmeldung, JWT im Cookie und Zugriff auf Reporting-Routen.                                    |
| Reporting                   | `backend/src/routers/`, `backend/src/controllers/`, `backend/src/_helpers/sqlHelpers/`, `backend/src/util/` | Fachrouter und Controller, SQL-Erzeugung und ODBC-Ausführung                           | `backend/src/app.js:90`, `backend/src/_helpers/sqlHelpers/sqlHelpers.js:851`, `backend/src/util/db2.js:3`                                 | Umsatz-, Besucher-, Einkaufs- und Kundenberichte.                                                  |
| Intranetdaten und Dokumente | `backend/src/controllers/`, `backend/db_daten/`, `backend/network_data/`                                    | Router und Controller für Dateien, News, Personal, Lieferanten, Filialen und Standorte | `backend/src/app.js:83`, `backend/src/routers/fileSystem.routes.js:15`, `backend/src/controllers/branches/getAllBranches.controller.js:6` | Liefert Stammdaten und Intranet-Inhalte und stellt Dokumente zum Öffnen oder Herunterladen bereit. |
| Frontend                    | `frontend/`                                                                                                 | App-Einstieg, Routen und Layouts, Seiten, Widgets, gemeinsame UI und Store             | `frontend/src/main.jsx:1`, `frontend/src/router/index.jsx:28`, `frontend/src/store/store.js:1`                                            | Intranet-Navigation, Berichte mit Filtern, Tabellen und Diagrammen sowie Dokumentenansichten.      |
| Betrieb                     | `docker-compose*.yml`, `nginx*.conf`, `rundev.sh`                                                           | Container-Images, Service-Overlays, Proxy-Routing und Startskript                      | `docker-compose.yml:6`, `docker-compose.test.yml:1`, `rundev.sh:6`                                                                        | Stellt Entwicklungs-, Test- und Produktionskonfigurationen bereit.                                 |
| Db2-Testdaten               | `_sql/`                                                                                                     | DDL und Seed-Skripte                                                                   | `_sql/create_test_db2.sql:71`, `_sql/seed_test_db2_branches.sql:2`                                                                        | Legt Tabellen und Beispieldaten für lokale Berichte an.                                            |

## Conventions (cited — the rules a new feature must match)

- **Module wiring / registration.** Express registriert Fachrouter zentral in `app.js`. Ein Fachrouter bindet seine Controller direkt ein. `/app/` durchläuft die Authentifizierungs- und Rollenprüfung. Belege: `backend/src/app.js:62`, `backend/src/app.js:72`, `backend/src/app.js:91`, `backend/src/routers/visitors.router.js:1`.
- **Error handling.** Reporting-Controller senden bei einem abgefangenen Fehler HTTP 500 mit `{ error }`. Der globale Express-Handler sendet HTTP 500 mit `{ message, error }`. RTK-Query-Fehler laufen durch eine Middleware des Frontend-Stores. Belege: `backend/src/controllers/visitors/getAllVisitors.controller.js:121`, `backend/src/app.js:98`, `frontend/src/store/store.js:1`.
- **IDs.** Der Filialbericht übernimmt fachliche Filial-IDs aus dem Feld `id` der JSON-Stammdaten. Der Db2-Seed verwendet die fachliche Filialnummer. Eine projektweite ID-Konvention ist nicht belegt. Belege: `backend/src/controllers/sales/getSalesByBranch.controller.js:96`, `_sql/seed_test_db2_branches.sql:2`.
- **Persistence / DB access.** Reporting-Controller beschreiben Felder und Filter und übergeben die Abfragekonfiguration an `sqlHelpers`. `getQueryData()` führt eine Abfrage aus. `getSequentialQueryData()` bereitet benannte Einzelabfragen vor, die `queryMultiple()` nacheinander auf einer ODBC-Verbindung absetzt. Der Adapter schließt die Verbindung im `finally`-Block. Belege: `backend/src/controllers/visitors/getAllVisitors.controller.js:9`, `backend/src/_helpers/sqlHelpers/sqlHelpers.js:851`, `backend/src/_helpers/sqlHelpers/sqlHelpers.js:888`, `backend/src/util/db2.js:30`.
- **Migrations.** Testtabellen und Beispieldaten liegen als manuell ausführbare DDL- und Seed-Dateien vor. Ein versionierter Migrationsrunner ist nicht belegt. Belege: `_sql/create_test_db2.sql:71`, `_sql/seed_test_db2_branches.sql:2`, `backend/package.json:8`.
- **Tests.** Compose bietet eine lokale Db2-Testumgebung. Ein Testskript oder ein Test-Runner für Unit- oder Integrationstests ist in den Paketmanifesten nicht definiert. Belege: `docker-compose.test.yml:1`, `backend/package.json:8`, `frontend/package.json:6`.
- **Inter-module communication.** Die SPA ruft die REST-API mit relativer Basis-URL und Cookie-Übertragung auf. Die Reporting-Module teilen sich direkt importierte SQL- und ODBC-Helfer. Belege: `README.md:42`, `frontend/src/store/api/baseApi.js:1`, `backend/src/controllers/sales/getSalesByBranch.controller.js:1`, `backend/src/_helpers/sqlHelpers/sqlHelpers.js:1`.
- **UI / styling.** Gemeinsame UI-Bausteine liegen unter `shared/ui`. Komponenten und Widgets binden lokale SCSS-Module ein. Belege: `frontend/src/shared/ui/Button/Button.jsx:1`, `frontend/src/widgets/Report/Report.jsx:7`.

## Datastores

| Store                | Engine                  | Accessed via                              | Notes                                                                                                                                                       |
| -------------------- | ----------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Berichtsdaten        | IBM Db2 for i           | ODBC über `query()` und `queryMultiple()` | Der reguläre Backend-Container bringt den IBM-i-Treiber mit. Belege: `backend/containers/api/Dockerfile:17`, `backend/src/util/db2.js:3`.                   |
| Lokale Berichtsdaten | IBM Db2 Community (LUW) | ODBC mit Db2 CLI im Test-Image            | Compose nutzt das persistente Volume `db2_data`. Belege: `docker-compose.test.yml:2`, `docker-compose.test.yml:21`, `backend/containers/api/Dockerfile:48`. |
| Stammdaten           | JSON-Dateien            | Dateizugriff aus Controllern              | Unter anderem Personal- und Filialdaten. Belege: `README.md:229`, `backend/src/controllers/branches/getAllBranches.controller.js:6`.                        |
| Dokumente            | Dateisystem             | Datei-Controller und Bind-Mounts          | Im Testbetrieb liegen Beispieldokumente unter `/app/daten/`. Belege: `backend/src/routers/fileSystem.routes.js:15`, `docker-compose.test.yml:30`.           |

Ein MySQL-Pooladapter ist vorhanden. Ein aufrufender Fachpfad ist in `backend/src` nicht belegt. Beleg: `backend/src/util/mysql.js:1`.

## Frontend / UI foundation

- **Component library / design system.** Eigene React-Komponenten in `frontend/src/shared/ui/`, ergänzt um Layouts und zusammengesetzte Widgets. Recharts liefert Diagramme. Belege: `frontend/src/widgets/Report/Report.jsx:7`, `frontend/package.json:34`.
- **Design tokens.** `variables.scss` definiert Inter und 14 px als Basis, Hintergrund-, Text- und Akzentfarben, Schatten, Übergänge, Breakpoints und den Container-Innenabstand. Beleg: `frontend/src/styles/variables.scss:1`.
- **Styling approach.** Globale SCSS-Einstiege werden in der App-Hülle geladen. Komponenten und Widgets kapseln ihre Stile als `*.module.scss`. Belege: `frontend/src/main.jsx:1`, `frontend/src/shared/ui/Button/Button.jsx:1`, `frontend/src/widgets/Report/Report.jsx:16`.
- **Shared primitives.** `Button`, `Grid`, `Dropdown`, `Actions`, `Spinner`, `SearchForm`, `Tooltip` und `Section`. `Report` kombiniert `Grid`, `Dropdown` und `Actions` mit Datumswahl, Berichtsfiltern und Diagrammen. Belege: `frontend/src/shared/ui/`, `frontend/src/widgets/Report/Report.jsx:7`.
- **State / data-fetching.** Der Redux-Store verbindet `appSlice`, RTK Query und die API-Fehler-Middleware. Fachservices registrieren Endpunkte über `baseApi`. Lokaler Anzeigezustand liegt im jeweiligen Widget. Belege: `frontend/src/store/store.js:1`, `frontend/src/store/services/salesService.js:4`, `frontend/src/widgets/Report/Report.jsx:57`.
- **Closest UI precedent.** `Report` ist der vorhandene Aufbau für Datumsauswahl, Filter, Tabelle, Diagramm und CSV-Export. Beleg: `frontend/src/widgets/Report/Report.jsx:1`.

## Where things live / closest precedents

| Anwendungsfall                                              | Vorbild                                                                                                                                                                                                                                                                                                                     |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Bericht mit einer generierten Abfrage                       | Besucherzahlen. Router, Controller und Fachservice zeigen eine Abfrage mit Zeitgranularität und aus Ergebniszeilen abgeleiteten Filialoptionen. Belege: `backend/src/routers/visitors.router.js:6`, `backend/src/controllers/visitors/getAllVisitors.controller.js:90`, `frontend/src/store/services/visitorsService.js:6`. |
| Bericht mit separaten Abfragen für Daten und Filteroptionen | Umsatz nach Filiale kombiniert Berichtsdaten mit einer separaten Filialabfrage. Der Newsletter-Bericht ergänzt CTEs, einen Quellfilter und Warengruppenoptionen. Belege: `backend/src/controllers/sales/getSalesByBranch.controller.js:181`, `backend/src/controllers/customers/getAllNewsletter.controller.js:157`.        |
| JSON-Stammdaten in der Oberfläche                           | Filialen. Fachrouter und Controller liefern Daten an einen RTK-Query-Endpunkt. Belege: `backend/src/routers/branches.router.js:1`, `backend/src/controllers/branches/getAllBranches.controller.js:6`, `frontend/src/store/services/branchesService.js:1`.                                                                   |

## Constraints & known tech-debt

- Der reguläre Container verwendet IBM-i-ODBC, der Test-Container den Db2-CLI-Treiber. SQL-Verhalten auf Db2 LUW und auf Db2 for i ist je relevantem Abfragemuster separat zu prüfen. Der lokale Db2-Container benötigt in Compose `linux/amd64` und privilegierten Betrieb. Belege: `backend/containers/api/Dockerfile:17`, `backend/containers/api/Dockerfile:48`, `docker-compose.test.yml:2`.
- Der Entwicklungsmodus setzt für Requests eine Admin-Identität. Eine Prüfung der produktiven Rollenlogik benötigt einen Start ohne diesen Entwicklungspfad. Beleg: `backend/src/app.js:62`.
- Die vorhandene ESLint-Konfiguration meldete beim direkten Aufruf mit Node.js 22.13.0 sieben Fehler für das Backend und vierzehn für das Frontend. In der Login-Shell brach der npm-Aufruf zuvor mit `structuredClone is not defined` ab. Belege für die Skripte: `backend/package.json:24`, `frontend/package.json:9`.

## Reconciliation with the authored architecture doc

Die Architekturabschnitte der `README.md` stimmen mit dem Drei-Container-Aufbau, der Weiterleitung von `/api/` und den drei beschriebenen Betriebsmodi überein. Die Dateipfade für die Testumgebung sind dort veraltet. Im Arbeitsstand liegen die SQL-Dateien unter `_sql/`, und `rundev.sh` verwendet `docker-compose.test.yml`. Belege: `README.md:29`, `README.md:66`, `README.md:158`, `README.md:182`, `rundev.sh:6`.
