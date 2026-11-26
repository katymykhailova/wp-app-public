---
interview_depth: medium    # easy | medium | hard — plugin-wide default for specify/clarify/design (see _shared/interview-depth.md)
artifact_language: en      # en | uk (any language tag) — language pipeline DOCUMENTS are written in; headings + machine tokens stay English (see _shared/artifact-language.md)
tdd: true                  # enforce red→green→refactor
team_mode: false           # set by install.sh (codex): TeamCreate is Claude Code-only
workflow_mode: off         # set by install.sh (codex): Workflow is Claude Code-only
max_parallel_agents: 1     # set by install.sh (codex): no parallel host mechanism
isolation: worktree        # worktree | inplace (parallel>1 ⇒ forces worktree)
stop_on_red: true          # halt on a red that survives escalation, vs drop-and-continue
max_red_retries: 3         # integer ≥1 — RED→GREEN attempts before escalation
gate_lint: true            # true | false — include lint in the per-task gate
gate_vet: true             # true | false — include vet / static-analysis in the per-task gate
require_integration: auto  # auto | always | never (Docker-probed)
auto_commit: per_task      # per_task | per_phase | off — off also stops document-stage commits
branch_strategy: feature   # feature | current
cmd_test_unit: ""          # empty = autodetect (escape hatch)
cmd_test_integration: ""
cmd_lint: ""
cmd_vet: ""
model_test_author: sonnet     # per-role model (see _shared/agent-roster.md); inherit = session model
model_implementer: sonnet
model_reviewer: opus
judgment_model: opus       # tier alias (haiku|sonnet|opus|fable), inherit, or a full model id — one switch for ALL judgment agents (reviewer/critic/devils-advocate/strategist/analyst); sonnet = supported path without Opus access; an explicit value always wins over the floor default; per-role model_<role> wins for its role
effort_test_author: medium    # per-role effort; raised to high on escalation
effort_implementer: medium
effort_reviewer: high
---

# SDD settings

Per-project, per-developer, gitignored. Run `sdd-config` (Cursor) / `$sdd-config` (Codex)
to change a value — it patches keys in place and keeps your comments.

## What each key does

- **`interview_depth`** — `easy | medium | hard`. The plugin-wide default for the **Q&A skills'** depth dial (`specify` / `clarify` / `design`), which governs how much each skill decides on its own vs. interrogates you (question volume, autonomy, which ideation analyses run, per-diagram confirm vs. proceed). It only **pre-selects** the recommended option in each skill's opening depth question — the user can still override per run, or pass `--depth=` to skip the question. It does **not** affect AC-completeness (that's a floor at every level). For `interview`, the same setting is a question ceiling without an opening selector; risk/research are independent (see its adaptive exception). Full semantics → `skills/_shared/interview-depth.md`.
- **`artifact_language`** — `en | uk` (any language tag; default `en`). The language **pipeline documents** are written in — read by **every artifact-writing skill** (spec, SAD, ADRs, sequences, data-model, contracts, tasks, test plan, review/fix records, changelog, roadmap, CONTEXT.md). Only **prose** switches (paragraphs, table cells, diagram labels, the prose fields of `tasks.json` / `openapi.yaml`); **structure stays English** — section headings verbatim from the template, frontmatter keys+values, verdict literals, tracker states, Mermaid keywords, machine fields. Precedence when editing: an existing file's language wins over the setting, a new file matches its feature-folder neighbours, never retro-translate. Full rule + the never-translate token list → `skills/_shared/artifact-language.md`.
- **`tdd`** — when false, RED is skipped and the engine writes code directly (warns; you lose the safety net).
- **`team_mode` / `workflow_mode`** — feed the `implement` decision tree. `team_mode` wins when both could apply. Both need Claude Code (`TeamCreate` / `Workflow`); on Codex CLI and Cursor they degrade to sequential → `skills/_shared/tool-adapters.md`.
- **`max_parallel_agents`** — fan-out cap for team/workflow modes. `1` forces sequential.
- **`isolation`** — `worktree` gives each parallel agent its own git worktree under `.worktrees/`; `inplace` edits the checkout directly and **forces parallelism to 1**.
- **`stop_on_red`** — `true`: a red that survives escalation halts the run. `false`: drop that task, auto-block its dependents, continue other branches.
- **`max_red_retries`** — RED→GREEN attempts before escalation.
- **`gate_lint` / `gate_vet`** — include lint / vet in the per-task gate (skipped gracefully if no command is detected).
- **`require_integration`** — `auto`: run integration tests if a Docker daemon answers, else mark NON-red; `always`: BLOCK before dispatch if Docker is absent; `never`: skip the integration tier entirely.
- **`auto_commit`** — `per_task` (default), `per_phase`, or `off` (leave commits to the user). Read by **every stage**: document stages commit one commit per document at the end of the step on `per_task` / `per_phase` and only print the commands on `off` (→ `skills/_shared/write-and-commit.md`); in `implement`, `per_task` commits each task, `per_phase` batches per dependency layer.
- **`branch_strategy`** — `feature`: ensure work is on a feature branch (create one if on the default branch); `current`: commit on the current branch.
- **`cmd_*`** — explicit command overrides; non-empty values short-circuit detection (the escape hatch for unusual repos). **Empty is the better default** — the detection cascade reads the repo's own Makefile / package scripts / language manifests, so a pinned command is one more thing to keep in sync.
- **`model_*` / `effort_*`** — per-role model + effort for the three execution agents, applied when the engine spawns them (it overrides the agent's frontmatter default). Roster defaults + rationale → `skills/_shared/agent-roster.md`.
- **`judgment_model`** — a tier alias (`haiku|sonnet|opus|fable`), `inherit` (the session model), or a full model id; default `opus`. One switch for **all judgment agents** — `reviewer` / `critic` / `devils-advocate` / `strategist` / `analyst` — set in one place without touching `agents/*.md`: `sonnet` is the supported path for accounts without Opus access; `fable` raises the five to the Fable tier. **The default is a floor, not a pin** — when the key is unset and the session runs a stronger tier than `opus`, judgment agents dispatch with `inherit`; an explicit value is always honored literally. A per-role `model_<role>` key still wins for its role. Full precedence + the degrade rule → `skills/_shared/agent-roster.md`.
