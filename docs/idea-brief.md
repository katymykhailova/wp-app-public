---
status: Draft
owner: "Ideengeberin oder Ideengeber (Name nicht angegeben)"
updated_at: "2026-11-20"
depth: "medium"
---

# Idea brief — app-modernization

## 1. Raw idea

Я хочу модернизировать существующее Fullstack-приложение `app-agenticengineering`.

Основные цели:

- Анализ архитектуры и выявление потенциальных ошибок.
- Автоматизация тестирования и Code Review.
- Рефакторинг и оптимизация существующего кода.
- Постепенная миграция с JavaScript на TypeScript.
- Расширение SQL-helper для поддержки многоуровневой группировки и агрегации данных.
- Реализация интерактивных иерархических отчётов на фронтенде с раскрытием и сворачиванием вложенных групп.

Хочу развивать приложение постепенно, сохраняя существующую функциональность. Первый этап — анализ, отладка и тестирование существующего кода перед рефакторингом.

## 2. Problem

`owner-reported`: Die erste Etappe liefert eine Architekturanalyse, eine priorisierte Liste der Befunde und automatisierte Tests für zentrale Szenarien. Im Fokus stehen der SQL-Helper, die Abfragegenerierung, die Parameterverarbeitung, Filterung, Sortierung und Aggregation.

## 3. Users

`unknown`: Betroffene Nutzergruppen und Verantwortliche für die Prüfungen sind noch offen.

## 4. Why now

`owner-reported`: Die Bestandsaufnahme soll den geplanten schrittweisen Umbau vorbereiten. Ein Termin wurde nicht genannt.

## 5. Out of scope

`owner-reported`: Größeres Refactoring und Restrukturierungen folgen in einer späteren Etappe. Fehlerkorrekturen erfordern eine vorherige Abstimmung. Bestehende Funktionalität soll während der Modernisierung erhalten bleiben.

## 6. Risks

- `source-verified`: `backend/package.json` und `frontend/package.json` definieren kein Testskript. Das belegt nicht, dass es keine weiteren Prüfungen gibt.
- `source-verified`: `docker-compose.test.yml` beschreibt einen Db2-Dienst für die Testumgebung. Die README nennt dafür einen abweichenden Dateinamen.
- `source-verified`: `backend/src/_helpers/sqlHelpers/sqlHelpers.js` enthält bereits Logik für hierarchische Gruppierung und Gruppierungssätze. Ihr tatsächlicher Funktionsumfang ist im Audit zu prüfen.
- `owner-reported`: Die Produktionsdatenbank ist IBM Db2 for i. Die Integrationstests sollen, sofern verfügbar, Db2 LUW in Docker verwenden. Dialektunterschiede müssen dokumentiert werden.
- `source-verified`: `buildQuery` wählt für rekursive Abfragen bei `DB_DIALECT=db2i` die Schreibweise `WITH RECURSIVE`, sonst `WITH`. Das beschreibt die Implementierung. Die Ausführung auf Db2 for i wurde nicht geprüft.
- `source-verified`: Docker meldete Serverversion 29.1.3. Erreichbarkeit und Initialisierung der Testdatenbank sind weiterhin offen.

## 7. Recommendation

Bestätigte Richtung: Architekturanalyse und priorisierte Befunde mit automatisierten Tests für zentrale Szenarien verbinden. Integrationstests gegen eine Testinstanz von Db2 sind erwünscht, sofern die Testumgebung nutzbar ist.

Bestätigter Testumfang: SQL-Erzeugung mit `GROUP BY`, `GROUPING SETS` und Aggregatfunktionen, fehlende, leere und ungültige Parameter, Filterung, Sortierung und Gruppierung sowie Aggregatergebnisse auf festen Testdaten. Beide öffentlichen Methoden `getQueryData()` und `getSequentialQueryData()` sowie drei bestehende API-Berichte sind abzudecken.

**Geprüfte Aufrufpfade** (`source-verified`, Controller, Router, `sqlHelpers.js` und `backend/src/util/db2.js`):

| API-Bericht | Controller | Aufrufpfad |
| --- | --- | --- |
| `GET /app/sales/get-sales-by-branch` | `getSalesByBranch.controller.js` | `getSequentialQueryData()` übergibt `data` (generiert) und `filiale` (roh) an `queryMultiple()`. |
| `GET /app/customers/get-all-newsletter` | `getAllNewsletter.controller.js` | `getSequentialQueryData()` übergibt `data` (generiert mit CTE und `sourceFilter`), `filiale` und `productGroups` (beide roh) an `queryMultiple()`. |
| `GET /app/visitors/get-all-visitors` | `getAllVisitors.controller.js` | `getQueryData()` führt eine generierte Abfrage mit Zeitgranularität aus. Der Controller leitet die Filialoptionen aus den Ergebniszeilen ab. |

**Testfälle für die erste Etappe**

| Bereich | Eingabe und erwartete Prüfung |
| --- | --- |
| SQL-Helper: Gruppierung und Aggregation | Normale und hierarchische Gruppierung mit zwei Dimensionen prüfen. `GROUP BY`, `GROUPING SETS`, Gruppierungsmarkierungen und Ausdrücke für `SUM`, `COUNT` und `AVG` prüfen. Für Werte 10 und 20 in Filiale A und 90 in Filiale B die Summen 30 und 90 sowie Gesamtsumme 120, Anzahl 3 und Mittelwert 40 erwarten. |
| SQL-Helper: Parameter, Filter und Sortierung | Fehlende und leere Werte, fehlerhaftes JSON, falsche JSON-Form, unbekannte Felder, unzulässige Operatoren und leere Wertelisten einzeln prüfen. Filter auf Quelldaten und Aggregate in `WHERE` bzw. `HAVING` prüfen, einschließlich `IN`-Platzhaltern, `LIKE`-Bindung und Parameterreihenfolge. Bei Sortierung `ASC`, `DESC`, `sortKey`, Standardsortierung und nicht sortierbare Felder abdecken. Numerisches `direction` als möglichen Fehler gesondert prüfen. |
| Umsatz nach Filiale: API | Einen festen Zeitraum und bekannte Verkäufe je Filiale verwenden. HTTP 200, gruppierte Zeilen, Umsatzsummen je Filiale, den getrennten Gesamtwert und die Filialoptionen prüfen. Datensätze außerhalb des Zeitraums und mit Ausschlusskennzeichen dürfen nicht in den Umsatz eingehen. Für die beiden Abfragen die getrennten Parameterlisten prüfen. |
| Newsletter: expliziter `sourceFilter` | `productGroups` mit Operator `in` und zwei Werten übergeben. Die CTE-Reihenfolge `WGR`, `rekl`, `vertraege`, `Art` vor der generierten Abfrage und die vollständige Ersetzung von `{{sourceFilters}}` und `{{filter:productGroups}}` prüfen. `EXISTS` muss je Bestellung auf zwei `IN`-Platzhalter prüfen. Bindungsreihenfolge mit zusätzlichem regulären Filter: Filialwerte, Start- und Enddatum, Warengruppen in Eingabereihenfolge, danach reguläre Filterwerte. Im API-Ergebnis eine Bestellung mit passender und weiterer Warengruppe behalten und ihre vollständige, nach Namen sortierte `LISTAGG` prüfen. Eine Bestellung ohne passende Warengruppe ausschließen. |
| Newsletter: `defaultValue` | Fehlenden Filter, leere Werteliste und ungültigen Filter separat prüfen. Für jede Variante elf `IN`-Platzhalter und die Werte `[101, 102, 306, 210, 402, 201, 601, 301, 701, 211, 702]` in dieser Reihenfolge erwarten. Eine passende und eine ausschließlich außerhalb der Standardliste liegende Bestellung verwenden. |
| Newsletter: Reihenfolge und API-Antwort | `data → filiale → productGroups` auf einer ODBC-Verbindung prüfen. Der nächste Aufruf darf erst nach Abschluss des vorherigen beginnen. `filiale` erhält Filial- und Datumsparameter, `productGroups` erhält keine Parameter. HTTP 200, aufbereitete Datenzeilen, `totals: null` und die getrennten Filteroptionen prüfen. Bei einem Fehler in `filiale` prüfen, dass `productGroups` ausbleibt, die Verbindung geschlossen wird und die API HTTP 500 liefert. |
| Besucherzahlen: API und `getQueryData()` | Feste Daten aus `MKVINF` für zwei Filialen und mehrere Zeitabschnitte verwenden. Genau eine Abfrage mit Filialwerten vor Start- und Enddatum erwarten. HTTP 200, summierte `besucherzahl` je Filiale und Zeitraum, den Gesamtwert, Standardsortierung nach Zeitraum und Filiale sowie deduplizierte, alphabetisch sortierte Filialoptionen aus den Ergebniszeilen prüfen. Für einen Zeitraum ohne Treffer prüfen, dass keine Filialoption angeboten wird. |
| Db2-Integration | Bei verfügbarer Db2-LUW-Testinstanz in Docker alle drei Berichte über ODBC mit festen Testdaten ausführen. Für `GROUPING SETS`, CTEs, `EXISTS` mit Parameterbindung, `LISTAGG` und Datumsfunktionen die getestete Version und beobachtete Ergebnisse festhalten. Abweichungen und offene Prüfungen auf IBM Db2 for i je SQL-Muster dokumentieren. |

Outcome: ready-for-specify

## 8. Open questions

- Nutzbarkeit der Db2-Testumgebung: nicht blockierend für den Audit und die Tests ohne Datenbank. Die ausführende Person prüft die Konfiguration, den Start und die Verbindung zur Testinstanz.
- Dialektparität: nicht blockierend für Db2-LUW-Tests. Die ausführende Person dokumentiert je Abfragemuster Version, Dialekt, Ergebnis und nicht geprüfte Eigenschaften von Db2 for i.
