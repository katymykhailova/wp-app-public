---
status: Draft
owner: "Projektverantwortung (Name noch offen)"
reviewers: ["Tech Lead", "Security Lead"]
updated_at: "2026-11-26"
feature_size: "S"
---

# Spec — sql-helper-regression-tests

> **Reference module / docs / channels used:** [Idea brief](../../idea-brief.md#7-recommendation), [Roadmap](../../roadmap.md#steps), [Architekturübersicht](../../architecture-map.md), `backend/src/_helpers/sqlHelpers/sqlHelpers.js` und die Aufrufstellen in den Controllern für Filialumsatz, Newsletter und Besucherzahlen.

## 1. Context

Der gemeinsam genutzte Abfragehelfer verarbeitet Auswahl, Filter, Sortierung und Gruppierung für mehrere Berichte. Die für die Wartung des Reportings zuständige Person braucht reproduzierbare Prüfungen, um unbeabsichtigte Änderungen vor dem schrittweisen Umbau zu erkennen.

Der erste Schritt der Modernisierung verbindet eine Bestandsaufnahme mit priorisierten Befunden und automatisierten Prüfungen. Die geprüften Aufrufstellen belegen, dass die Berichte sowohl einzelne Abfragen als auch benannte Abfragefolgen verwenden.

Die Prüfungen sichern bestätigtes Verhalten an beiden öffentlichen Aufrufpfaden mit festen Beispieldaten ab. Zu beobachteten Abweichungen hält der Audit Eingabe, Ist- und Sollverhalten sowie Priorität fest. Die Befunde bilden die Grundlage für separat abzustimmende Korrekturen.

## 2. Goals

- Erzeugung und Parameterübergabe an beiden öffentlichen Aufrufpfaden reproduzierbar prüfen.
- Bestätigtes Verhalten für Filter, Sortierung, Gruppierung und Aggregate vor dem Umbau absichern.
- Abweichungen mit prüfbaren Beispielen und Prioritäten für die weitere Wartung erfassen.

## 3. Non-goals

- Eigenständige Fehlerkorrekturen und Refactoring werden separat abgestimmt.
- Das Antwortverhalten der drei vollständigen Berichte wird im zweiten Roadmap-Schritt geprüft.
- Die Ausführung gegen eine Testdatenbank und der Vergleich mit dem Produktionsdialekt gehören zum dritten Roadmap-Schritt.
- Neue Berichtsfunktionen und Oberflächen gehören zur späteren Modernisierung.

## 4. User stories

<!-- instruction: ≥5 user stories, no upper cap. Enough to cover every role in the CONTEXT glossary + every goal in §2. Format:

### US-NN: <3–6 word action title>
**As a** <role from CONTEXT glossary>
**I want** <action>
**So that** <observable benefit>

Roles ONLY from the glossary (no invented `user`/`admin`). Each US is covered by ≥1 AC in §5. -->

### US-01: <title>

**As a** <role>
**I want** <action>
**So that** <benefit>

## 5. Acceptance criteria

<!-- instruction: ≥1 AC of EACH of the 5 coverage types, no upper cap. Format:

### AC-NN (US-XX) — <coverage type>
**Given** <business preconditions: actor role, state of their domain objects, prior events>
**When** <business action from the actor's perspective>
**Then** <observable business outcome: actor sees X / system blocks Y and explains Z / system records W>

AC = business-observable outcome from the actor's perspective. NOT how the system does it.

FORBIDDEN in AC text (zero tolerance — critic F6 + pre-write regex):
- HTTP verbs (GET/POST/PUT/PATCH/DELETE)
- URL paths (/things, /things/{id}, /api/v1/...)
- status-code numerics in the body (200/201/400/401/403/404/409/5xx)
- error-code strings matching `[a-z_]+\.[a-z_]+` (e.g. order.not_owner)
- JSON fragments / payload bodies ({field: "value"})
- SQL / DB constructs (UNIQUE, FK, raw INSERT/SELECT/UPDATE, constraint names)
The technical mapping for these lives in `api` + `decide-adr`. Here: only what the actor observes.

Allowed: glossary roles, domain-invariant NAMES as natural-language phrases («no published lessons», «unique sequence per course»), glossary domain objects.

The 5 mandatory coverage types (≥1 each):
1. happy — actor does the main flow → system records the outcome and confirms.
2. error — actor submits invalid input → system blocks it and explains the reason in plain language.
3. authorization — actor lacks permission → system denies access OR hides existence (rationale in business terms).
4. domain invariant — actor violates a named invariant → system blocks and names the invariant plainly.
5. cross-context — actor's action depends on state in another bounded context → system enforces the cross-context rule.

Tag each AC with its US-NN. Concurrent edge → add as AC-NNb, still in business language. -->

### AC-01 (US-01) — happy path

**Given** an authorized <role> owns a draft <domain-object>
**When** the <role> attempts to publish the <domain-object>
**Then** the system records it as published and confirms to the <role>

### AC-02 (US-01) — domain invariant violation

**Given** an authorized <role> owns a draft <domain-object> with no child <sub-objects>
**When** the <role> attempts to publish it
**Then** the system blocks the publication and tells the <role> that at least one <sub-object> is required first

## 6. Non-functional requirements

<!-- instruction: table, recommended floor (not a cap). Targets are NUMERIC (≤250ms, ≥30 req/s, 99.9%) — no adjectives («fast», «high»). Measurement = a concrete production metric. Unknown number → TBD with owner+due in §8, never «fast». -->

| Aspect | Target | Measurement |
|---|---|---|
| Latency p95 <write operation> | ≤ <N ms> | <metric source> |
| Latency p95 <read/list operation> | ≤ <N ms> | <metric source> |
| Throughput | ≥ <N req/s> per instance | smoke test in CI |
| Availability | 99.X% | monthly SLO window |
| <Concurrency / Accuracy> | <safety guarantee> | <how enforced> |

## 6.1 Security / privacy

<!-- instruction:
- Data classification: public / internal / confidential / regulated (one word + 1-sentence rationale).
- Personal data touched: none, OR list new fields with type + sensitivity.
- AuthZ/AuthN impact: which capabilities / permission checks are added, which checks run (e.g. «repo always filters by the caller's org»). Stay surface-neutral — no endpoint/route language here; `design` derives the surfaces and `api` the endpoints.
- Abuse cases (3–5): cross-tenant access, draft/data leak, injection through URL/text fields, spam-create with a rate limit, optional token misuse — each with the business response (deny vs hide-existence; rationale, not status codes).
- Security review verdict: Required (M+ / new authz boundary / new PII) or N/A with a concrete reason. -->

- **Data classification:** <...>
- **Personal data touched:** <...>
- **AuthZ/AuthN impact:** <...>
- **Abuse cases:**
  - <cross-tenant>: <business response>
  - <data-leak>: <how hidden>
  - <spam>: rate limit <N per minute per user>
- **Security review:** <Required / N/A with reason>

## 7. Metrics / KPIs

<!-- instruction: ≥3 KPIs, no upper cap, each baseline → target with a timeframe. baseline=0 OK for a new feature; baseline=TBD requires a measurement plan inline. -->

- **<metric 1>** — baseline: <...>, target: <... within ... days>.
- **<metric 2>** — baseline: <...>, target: <...>.
- **<metric 3>** — baseline: <...>, target: <...>.

## 8. Open questions

<!-- instruction: 2–4 open questions. Format: `- [ ] <question>? Default now: <X>. — owner: <name/role>, due: <date or stage trigger like "before sdd:tasks">`. Every question has an owner + due — a lone «TBD» is an anti-pattern. -->

- [ ] <question>? Default now: <...>. — owner: <name/role>, due: <date or stage>
- [ ] <question>? — owner: <name/role>, due: <date or stage>
