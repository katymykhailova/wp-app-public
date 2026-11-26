---
status: living
updated_at: "2026-11-20"
---

# Roadmap — app-agenticengineering

Die Reihenfolge beschreibt die geplanten Arbeitsschritte. Die Umsetzung wird in den jeweiligen Spezifikationen festgelegt.

## Destination

Die bestehende Anwendung bleibt während der schrittweisen Modernisierung funktionsfähig, während automatisierte Prüfungen das Reporting absichern und Nutzende verschachtelte Berichtsgruppen auf- und zuklappen können.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | Reporting-Audit und Regressionstests für den SQL-Helper | [idea-brief.md §2 Problem](idea-brief.md#2-problem), [§7 Recommendation](idea-brief.md#7-recommendation) | S | idea |
| 2 | API-Verhalten der drei Berichte absichern | [idea-brief.md §7 Recommendation](idea-brief.md#7-recommendation) | S | idea |
| 3 | Die drei Berichte auf Db2 LUW prüfen | [idea-brief.md §7 Recommendation](idea-brief.md#7-recommendation), [§8 Open questions](idea-brief.md#8-open-questions) | S | idea |
| 4 | [Weitere Modernisierung](#not-yet-specified) | [idea-brief.md §1 Raw idea](idea-brief.md#1-raw-idea), [§5 Out of scope](idea-brief.md#5-out-of-scope) | fog | idea |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|
| Weitere Modernisierung | Welche Auditbefunde den Umbau bestimmen, was die automatisierte Codeprüfung abdecken soll, wo die TypeScript-Migration beginnt und welche mehrstufigen Gruppierungen und Aggregate die interaktiven Berichte benötigen. | 4 | Auditbefunde auswerten und mit der Projektverantwortung den ersten umsetzbaren Abschnitt festlegen. |

## Out of scope

- Fehlerkorrekturen ohne vorherige Abstimmung gemäß [idea-brief.md §5 Out of scope](idea-brief.md#5-out-of-scope).

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D1 | Lässt sich die Db2-LUW-Testinstanz starten, initialisieren und über ODBC erreichen? | research | agent | 3 |

## Decisions so far

- Der Einstieg verbindet die Architekturanalyse und priorisierte Befunde mit automatisierten Tests für das Reporting. [idea-brief.md §7 Recommendation](idea-brief.md#7-recommendation)
- Bei verfügbarer Db2-LUW-Testinstanz werden die getestete Version, die Ergebnisse je SQL-Muster und die offenen Prüfungen für IBM Db2 for i festgehalten. [idea-brief.md §7 Recommendation](idea-brief.md#7-recommendation)

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Reporting-Audit und SQL-Helper-Regressionsschutz"] -->|"Die Berichtsprüfungen übernehmen die geprüften Regeln für Filter und Parameterbindung."| s2["2 · API-Verhalten der drei Berichte"]
  s2 -->|"Die Db2-Prüfungen übernehmen die fachlichen Szenarien und erwarteten API-Ergebnisse."| s3["3 · Berichte auf Db2 LUW"]
  s4["4 · Weitere Modernisierung"]
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | `backend/src/_helpers/sqlHelpers/`. Abfrageerzeugung, Parameter, Filterung, Sortierung und Aggregation prüfen und Befunde priorisieren. | 2 |
| 2 | 2 | `backend/src/controllers/sales/`, `backend/src/controllers/customers/`, `backend/src/controllers/visitors/` und `backend/src/util/`. Umsatzdaten und Filteroptionen, Newsletter-Quellfilter und Abfragereihenfolge sowie Besucheraggregate und Filialoptionen prüfen. | 3 |
| 3 | 3 | `docker-compose.test.yml`, `_sql/` und `backend/src/util/`. Bei erreichbarer Testinstanz feste Daten über ODBC prüfen und Db2-for-i-Prüflücken dokumentieren. | — |

## Shipped

| Step | Shipped | Link |
|---|---|---|
