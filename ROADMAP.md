# Donor Desk: Step-by-Step Build Plan (LIVING)

> Single source of truth for **what gets built, in what order, by whom, and where it stands.** Status flips
> one cell at a time, in the same commit as the work (or right after a PR merges).
> **This roadmap is canon.** If `plan.md`, a brief or a message disagrees, this file wins or the other doc
> gets corrected. `plan.md` holds the *why* and the specs; this file holds the *order* and the *status*.
> v0.21 · Mon Nov 30, 2026 · previous version archived at `docs/_archive/ROADMAP_v0.2_pre_build_restructure.md`

---

## §0 You are here

- **Current phase:** Phase 11 (public preview without a backend) · the event is over; Phases 5–10 are kept as the record
- **Current step:** 11.1–11.3 shipped and graded; nothing in flight
- **Blocking decisions (Sharif):** none
- **In flight:** none
- **Next unblocked action:** none queued (Faye's comments on the landing, when they come)
- **Last update:** Mon Nov 30, 2026 · landing session

## §1 The North Star

**What it is:** Donor Desk, an AI back office for a nonprofit's fundraising team. Upload a messy donor list:
it merges duplicates without losing history (staff approve each merge), ranks who to call today with a
deterministic propensity score, researches organization donors from public sources with a link on every
fact, and drafts outreach that leads with the organization's real recent work, in its own voice.
(`plan.md` §1–§2)

**Who it serves:** a small nonprofit's one-person development team. Demoed as The Miami Foundation's
philanthropy team, 11 days before Give Miami Day (Thu Nov 19; early giving Sat Nov 14). (`plan.md` §11)

**MVP done delivers:** challenge #2's minimum, visibly: staff approve duplicates before merging, no gift
history is lost, and late regular givers surface in time, plus sourced research and approvable drafts.
Live on Sharif's laptop; a cached snapshot on Vercel. (`docs/event-brief.md` Q3, `plan.md` §9)

**Judged on (five equal categories, /10 each):** problem fit · originality · use of Codex/OpenAI ·
feasibility and reasoning · presentation. (`docs/event-brief.md` Q3)

## §2 Locked decisions

| ID | Decision | Source |
|---|---|---|
| D1 | Challenge #2 (duplicate donors + donors who stop giving) | team brainstorm, `transcripts/` · `plan.md` §1 |
| D2 | UI: marmelab/atomic-crm (MIT) fork in `web/` with Christian's design; Christian integrates the design, our side wires data | `plan.md` §12 · Sharif, Sat evening |
| D17 | Our side's focus: wiring, the intelligent ICP + prospect finder, organization outreach, organization context | Sharif, Sat evening · `docs/briefs/icp-and-prospects.md` |
| D3 | Data is local SQLite (`data/donors.db`), no Supabase; the demo runs on Sharif's laptop | `plan.md` §10 |
| D4 | Python service on the OpenAI Agents SDK (FastAPI, `localhost:8000`) | `plan.md` §5, §14 |
| D5 | Scoring is deterministic Python; the LLM only explains it | `plan.md` §2 |
| D6 | Research covers **organizations only**; individuals are never researched | `plan.md` §3 · QA Q1 |
| D7 | Organizations and ★/big donors: always `draft`, a human approves; never auto-sent (DB trigger) | `plan.md` §13 amendments |
| D8 | Draft statuses: `draft` · `ready` · `approved` · `sent` | `plan.md` §13 amendments |
| D9 | No invented gift figures in drafts to real organizations (`is_sample`) | `plan.md` §13 amendments |
| D10 | Demo date `SCORE_AS_OF=2026-11-08`; day counts computed, never typed | `plan.md` §13 amendments |
| D11 | Vercel shows a read-only `snapshot.json`; nothing slow runs live on stage | `plan.md` §14 |
| D12 | No AI-placed phone calls (cut by Sharif); human call scripts only. Texting allowed: value-first, approval for orgs/star | `plan.md` §16 |
| D13 | Codex is not used; the OpenAI API + Agents SDK must be visibly used | `CLAUDE.md` rule 10 |
| D14 | Never push to `main`; branch → PR → lead review → Sharif merges | `CLAUDE.md` rule 11 |
| D15 | 🔒 Carlos owns ingest (`service/ingest/`); everyone builds against the `plan.md` §13 contract | `CLAUDE.md` rule 13 |
| D16 | Repo public with an MIT license by Sun 4:45 PM; team cap 4 | `docs/event-brief.md` Q6, Q7 |

## §3 The Checklist

### Phase 0 — Prep and kickoff
**Goal:** keys proven, rules known, team formed. **Entry gate:** none. **Exit gate:** challenge chosen and rules recorded. **Status:** ✅

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 0.1 | Repo from the hackathon kit; first push | lead | ✅ | Nov 7 · `d671182` | `docs/hackathon-kit/` |
| 0.2 | OpenAI key + 4 model tiers + Agents SDK proven (7/7) | lead | ✅ | Nov 7 · `scripts/smoke-openai.py` | `docs/hackathon-kit/playbooks/openai-integration.md` |
| 0.3 | Event brief + sibling-event rules check | lead | ✅ | Nov 7 | `docs/event-brief.md`, `research/rules_check.md` |
| 0.4 | Pre-kickoff idea shortlist (6 shapes scored) | lead | ✅ | Nov 7 · `6682108` | `docs/idea-shortlist.md` |
| 0.5 | Organizer rules recorded: submission flow, team ≤4, public MIT repo, 4:45 PM deadline | lead | ✅ | Nov 7 · `1a9516e` | `docs/event-brief.md` Q2, Q6, Q7 |
| 0.6 | Official rubric + challenge #2 minimum recorded | lead | ✅ | Nov 7 · `72c443e` | `docs/event-brief.md` Q3 |
| 0.7 | Team joined on the DeepStation platform; team created | Sharif | ⏸ | — | DeepStation email, Nov 7 |

### Phase 1 — Idea and plan lock
**Goal:** one idea, one plan, one owner per lane. **Entry gate:** Phase 0. **Exit gate:** every agent has an assignment. **Status:** ✅

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 1.1 | Idea locked: donor fundraising agent (challenge #2) | team | ✅ | Nov 7 · `c073609` | `plan.md` §1–§2 |
| 1.2 | Miami Foundation demo persona researched | lead | ✅ | Nov 7 · `7c3e2a4` | `plan.md` §11 |
| 1.3 | atomic-crm chosen + codebase audit | lead | ✅ | Nov 7 · `0ac584d` | `plan.md` §12 |
| 1.4 | Local SQLite decision + 🔒 Carlos's ingest boundary + data contract | lead | ✅ | Nov 7 · PR #3 `7ba085e` | `plan.md` §13 |
| 1.5 | Agent roster, lanes, file ownership | lead | ✅ | Nov 7 · PR #4 (open) | `plan.md` §14 |
| 1.6 | Carlos confirms the §13 donors/gifts field list | Carlos | ⏸ | — | `plan.md` §13 |

### Phase 2 — Shell and hosting
**Goal:** an app on a real URL before features. **Entry gate:** 1.3. **Exit gate:** Vercel serves the shell. **Status:** ✅

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 2.1 | Copy atomic-crm @98bb47a into `web/` (MIT notice kept) | subagent | ✅ | Nov 7 · `fa32e73` | `plan.md` §12 |
| 2.2 | Root MIT `LICENSE` | subagent | ✅ | Nov 7 · `1caffff` | D16 |
| 2.3 | Vercel project `devday-donor-desk` live (demo mode) | subagent | ✅ | Nov 7 · `5a60642` · PR #2 `72705f6` | https://devday-donor-desk.vercel.app |

### Phase 3 — Back-end lanes (on branches)
**Goal:** every service piece built, tested and QA'd. **Entry gate:** Phase 1. **Exit gate:** all lanes report done + QA pass. **Status:** ✅ (on branches; not yet on `main`)

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 3.1 | DB schema + seed (12 donors incl. 4 real orgs, sample-labeled) | 8b | ✅ | Nov 7 · `222dbfa` (PR #8) | `plan.md` §13 |
| 3.2 | Propensity score + tiers + ★ (deterministic) | 8b | ✅ | Nov 7 · `51984d8` (PR #8) | `plan.md` §2 row 3 |
| 3.3 | Duplicate suggestions + merge/dismiss routes | 8b | ✅ | Nov 7 · `0ad31ee` (PR #8) | `plan.md` §2 row 2 |
| 3.4 | Data routes (`/donors`, `/duplicates`, `/score/run`) | 8b | ✅ | Nov 7 · `cb0ffc5` (PR #8) | `plan.md` §14 |
| 3.5 | Draft statuses + `subject`/`call_script`/`facts_used` + ★ triggers | 8b | ✅ | Nov 7 · `8c3bce3`, `af541bc` (PR #8) | D7, D8 |
| 3.6 | Enrichment agent, orgs only, every URL loads, cached for 4 orgs | 42 | ✅ | Nov 7 · `c2f62a9` (PR #5) | D6 |
| 3.7 | Org context from miamifoundation.org (10 dated facts, cached) | 86 | ✅ | Nov 7 · `ff3c84b` (PR #7) | `plan.md` §11 |
| 3.8 | Outreach agent: matched facts, no invented figures, orgs → draft, 90 s timeout | 86 | ✅ | Nov 7 · `5b5c658` (PR #7) | D7, D9 |
| 3.9 | Approve route `POST /drafts/{id}/approve` + `is_sample` | 8b | ✅ | Nov 7 · `4ba36b9`, `c156ab0` (PR #10) | D7, D9 |
| 3.10 | One-command pre-run pipeline + snapshot export (90 s timeout) | 8b | ✅ | Nov 7 · `f41ffce` (PR #10) | D11 |
| 3.11 | Service frame on :8000 mounting every lane | 90 | ✅ | Nov 7 · `bad1884` (PR #12) | `plan.md` §14 |
| 3.12 | Integration QA rounds 1–3 (24/24 live HTTP checks; 4 of 7 §9 criteria PASS) | 98 | ✅ | Nov 7 · `qa/checks` `70e8fb2` | `plan.md` §9 |

### Phase 4 — Integrate to `main`
**Goal:** one runnable `main`. **Entry gate:** Phase 3. **Exit gate:** `main` runs the service + tests green. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 4.1 | Merge PR #4 (plan, team, briefs) | Sharif | ✅ | Nov 7 · PR #4 `f190e22` | D14 |
| 4.2 | Merge PR #8 (data + scoring) | Sharif | ✅ | Nov 7 · PR #8 `8ce6f95` | 3.1–3.5 |
| 4.3 | Retarget PR #10 to `main`, then merge (pipeline, approve, snapshot) | Sharif | ✅ | Nov 7 · PR #10 `a6ca649` | 3.9–3.10 |
| 4.4 | Merge PR #5 (enrich) and PR #7 (outreach) | Sharif | ✅ | Nov 7 · PR #5 `38eaea0` · PR #7 `2b2a921` | 3.6–3.8 |
| 4.5 | Merge PR #12 (service frame); it imports the above, so merge it last | lead (QA-gated) | ✅ | Nov 7 · `f1059de` | 3.11 |
| 4.6 | Post-merge check on `main`: `pytest service/tests` green, `python -m service.pipeline` runs | 98 | ⏸ | — | `plan.md` §8 |

### Phase 5 — Front end
**Goal:** one demo screen wired to the shared service. **Entry gate:** 5.1 decided. **Exit gate:** the demo path works live with 0 console errors. **Status:** ⏳

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 5.1 | **Decided (Sharif, Sat evening):** atomic-crm base + Christian's design; **Christian integrates the design** | Sharif | ✅ | Nov 7 | Sharif direction |
| 5.2 | Call-today list, donor drawer (why/research/draft), duplicate banner + merge | 80 | ✅ | Nov 7 · `3359b1c` (PR #11) | `plan.md` §7 |
| 5.3 | Local API + snapshot data layer, approve flow, Sample-history badge | 80 | ✅ | Nov 7 · `36c77b1` (PR #11) | D9, D11 |
| 5.4 | Christian's inbox: CSV mapping, reversible merge, cadence explanation, drafts (labeled examples) | Christian | ✅ | Nov 7 · PR #6 `eefe303` | `docs/outreach-inbox-integration.md` |
| 5.5 | Show "no giving history lost" on merge ("2 records → 1, all N gifts kept") | 80 | ⏸ | — | challenge #2 minimum |
| 5.6 | Hide the atomic-crm Donors tab and other unused screens (if 5.1 = atomic-crm) | 80 | ⏸ | — | `plan.md` §12 |
| 5.7 | Make the AI visible: label where the Agents SDK ran (research, draft) | 80 | ⏸ | — | rubric: use of OpenAI |
| 5.8 | Merge PR #11 (UI data layer + screens) | lead (QA-gated) | ✅ | Nov 7 · PR #11 | D14 |
| 5.9 | Kindred landing: centered one-screen layout, approved copy, white/yellow/olive palette, framed CSV drop area, sample entry and shared upload client | Faye | ✅ built; review pending | Nov 7 · `codex/kindred-landing-design` | `docs/design/landing/design-qa.md` |
| 5.10 | Unified collapsible workspace, anchored quick access, home CRM/calendar panels, consistent donor filters/search | Christian | ✅ local CI; browser/API acceptance pending | Nov 8 · UI branch based on `1a366f7` | `docs/design/workspace-sidebar.md` |

### Phase 5B — Intelligent ICP, prospects, organization outreach
**Goal:** "organizations that look like your best donors, and why" with sourced first-touch drafts. **Entry gate:** Phase 3. **Exit gate:** 6+ sourced prospects + drafts in the snapshot and the live API. **Status:** ⏳

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 5B.1 | Schema: `icp_profile`, `prospects`, `outreach_drafts.prospect_id`; read routes; snapshot keys | 8b | ⏸ | — | `docs/briefs/icp-and-prospects.md` |
| 5B.2 | ICP stats (Python) + ICP profile agent (traits with evidence) | 42 | ⏸ | — | same |
| 5B.3 | Prospect finder: 6–10 South Florida orgs, 2+ sourced facts each, fit score, cached | 42 | ⏸ | — | same |
| 5B.4 | Deeper org context (priorities, programs, impact pages; cached, dated, sourced) | 86 | ⏸ | — | same |
| 5B.5 | Prospect first-touch drafts (status `draft`, no dollar ask) | 86 | ⏸ | — | same |
| 5B.6 | Wire `POST /icp/run` + `POST /prospects/{id}/outreach` (90 s timeouts) | 90 | ⏸ | — | same |
| 5B.7 | Pipeline stage: ICP → prospects → drafts → snapshot | 8b | ⏸ | — | same |
| 5B.8 | UI data layer for ICP/prospects; hand-off to Christian | 80 | ⏸ | — | same |
| 5B.9 | QA: orgs only, every URL loads, no existing donors as prospects, drafts are `draft` | 98 | ⏸ | — | same |

### Phase 5C — Onboarding: upload + URLs → context dataset
**Goal:** two onboarding screens; a context agent builds the local context dataset that ICP and outreach use. **Entry gate:** Phase 4. **Exit gate:** entering the Foundation's URLs fills `org_context` from website + socials, and drafts/prospects cite it. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 5C.1 | Screen 1 "Upload your data" (multi-file: .xlsx/.md/.docx) → `POST /ingest` | Christian (screen) · 80 (data layer) · Carlos (ingest) | ⏸ | — | `plan.md` §15 |
| 5C.2 | Screen 2 "Where you are online" (website, X, LinkedIn, Instagram) → `POST /context/run` | Christian · 80 | ⏸ | — | `plan.md` §15 |
| 5C.3 | Tables `org_profile` + `org_context`; `GET /context`, `GET /org-profile`; snapshot key `context` | 8b | ⏸ | — | `plan.md` §15 |
| 5C.4 | Social module: official-API adapters + public cache; findings: direct fetch blocked on X/LinkedIn/IG | helper | ✅ | Nov 7 · `02ced45` (PR #19) | `plan.md` §15 |
| 5C.5 | Context agent, **live in-app, website only (demo)**: OpenAI hosted web search over the website → dated, sourced, priority-tagged facts → `org_context`; official account connections optional | 86 | ⏳ | — | `plan.md` §15 amendment |
| 5C.6 | Wire `POST /context/run` as a job + `GET /context/run/{job_id}` per-source progress; cached fallback | 90 | ⏸ | — | `plan.md` §15 amendment |
| 5C.7 | ICP/prospect finder reads org priorities + recent focus from `org_context` | 42 | ⏸ | — | `plan.md` §15 |
| 5C.8 | Outreach reads the newest fitting `org_context` fact from any source | 86 | ⏸ | — | `plan.md` §15 |
| 5C.9 | Demo: the Miami Foundation's URLs precomputed; context step instant on stage | 8b (pipeline) | ⏸ | — | `plan.md` §15 |

### Phase 5D — Three classes, donor briefs, beneficiary demographics
**Goal:** people tagged donor / beneficiary / contact from unstructured uploads; donor briefs; self-reported demographics. **Entry gate:** §13 contract change agreed (Carlos + Sharif). **Exit gate:** `plan.md` §16 criteria pass. **Status:** ⏸ (awaiting Sharif's go)

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 5D.1 | Contract: `contact_type` + self-reported demographics fields in §13 | Carlos + Sharif | ⏸ | — | `plan.md` §16 |
| 5D.2 | Schema + `GET /people?type=` + `PATCH /people/{id}` | 8b | ⏸ | — | `plan.md` §16 |
| 5D.3 | Sample inputs: + client intake forms, event sign-in sheet; answer key per class | helper | ⏸ | — | `plan.md` §16 |
| 5D.4 | Ingest emits `contact_type` + demographics | Carlos | ⏸ | — | `plan.md` §16 |
| 5D.5 | Demographics agent (extract self-reported; never infer) | 42 | ⏸ | — | `plan.md` §16 |
| 5D.6 | Brief agent: selected facts -> call script + talking points | 86 | ⏸ | — | `plan.md` §16 |
| 5D.7 | SMS drafts per class (no ask to beneficiaries) + send route (provider TBD) | 86, 90 | ⏸ | — | `plan.md` §16 |
| 5D.8 | Routes: brief, demographics, texts | 90 | ⏸ | — | `plan.md` §16 |
| 5D.9 | Data-layer hooks; Christian's screens (tabs, tag chip, brief builder) | 80, Christian | ⏸ | — | `plan.md` §16 |
| 5D.10 | QA against §16 criteria | 98 | ⏸ | — | `plan.md` §16 |

### Phase 5E — Three CRMs in one + chat agent + event calendar
**Goal:** Givers / Neighbors / Community fed by one upload; calendar of real events with pre-drafted invites; chat agent with approval-gated sends. **Entry gate:** Carlos's OK on the ingest adapter. **Exit gate:** `plan.md` §17 criteria pass. **Status:** ⏳ building (supersedes 5D where they differ)

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 5E.1 | Ingest adapter: files → text → Carlos's stat_mcp extraction (as a library) → people/gifts + contact_type; branch held until Carlos OKs | new agent (ingest) | ⏳ | — | `plan.md` §17 |
| 5E.2 | Schema: contact_type (giver|neighbor|community), interests, has_dog, self-reported demographics, tab_review; events + event_drafts; people/events/community-stats routes. **No text_log** (Christian's outbox is the single send log) | 8b | ⏳ | — | `plan.md` §17 |
| 5E.3 | Sample inputs: Community intake forms, event sign-in sheet, ambiguous cases; answer key per tab | helper agent | ⏳ | — | `plan.md` §17 |
| 5E.4 | Events agent: Foundation events (Nov 14/15/19) with sources; audience across tabs; pre-drafted invites (no ask to Community) | 86 | ⏳ | — | `plan.md` §17 |
| 5E.5 | **Send gate = Christian's campaigns** (feat/campaigns: approval triggers, outbox). Chat send batch = a campaign; approved messages go out via send_sms()/Gmail (dry run by default) | Christian (PR) · 90 (hook) | ⏳ | — | `plan.md` §17 |
| 5E.6 | Chat agent with visible tool steps (find/segment/context/events/draft/stats/brief); sends only via an approved campaign | 90 | ⏳ | — | `plan.md` §17 |
| 5E.7 | send_sms() adapter (Linq | Twilio | dryrun) + minimal Gmail sender behind EMAIL_SEND=on | 90 | ⏳ | — | `plan.md` §17 |
| 5E.8 | Late and failed monthly gifts (challenge #2 minimum; Christian's issue #39) | 42 | ⏳ | — | `plan.md` §17 |
| 5E.9 | Hooks for tabs, upload target, events, community stats, chat + send batch; README rules for Christian | 80 | ⏳ | — | `plan.md` §17 |
| 5E.10 | Christian's screens: tabs, upload (tab choice / agent sort), calendar, chat panel | Christian | ⏸ | — | `plan.md` §17 |
| 5E.11 | Landing page (Faye's PR #41): decide the name (kindred vs Donor Desk) + the landing gate | Sharif | 🔄 PR open (`feat/user-journey-urls`): landing `/` → `#/onboarding` → `#/dashboard`; awaiting QA gate + evaluator | — | `docs/plans/user-journey.md` |
| 5E.12 | QA against plan §17 criteria + the overlap check on every PR | 98 | ⏳ | — | `plan.md` §17 |
| 5E.13 | Backlog from Christian's issues: #37 targets, #40 merge history/undo (#36 Ask bar → covered by the chat agent; #38 → 5E.5) | — | ⏸ | — | `plan.md` §17 |
| 5E.14 | One context database: org_profile + org_context + events (calendar) + event_audience + event_drafts + context_refresh_log | 8b | ⏸ | — | `plan.md` §17 amendment |
| 5E.15 | Daily refresh agent: re-read website/news daily + "Refresh now"; update facts + calendar; re-draft invites for new/changed events; log changes; never wipe on failure | 86 (logic) · 90 (scheduler + route) | ⏸ | — | same |
| 5E.16 | UI: "Context updated today …" + Refresh now; social posting shown as **Coming soon** | 80 · Christian | ⏸ | — | same |

### Phase 5F — Home zoom panels (Sharif, Sun Nov 8)
**Goal:** Tasks, Calendar, CRM (Givers) and Impact & story zoom open inside Home as a ~2/3 panel with the agent chat still visible at ~1/3 (`docs/problem-solution-mapping.md` §3.6). **Entry gate:** Christian's `WorkspaceSidebar` on main. **Exit gate:** `scripts/verify_home_zoom.py` passes (panel ratio 0.63–0.70, chat ≥380px, 0 console errors) and U1–U7 are merged before the 4:15 PM freeze. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| U1 | Problem-solution mapping refreshed to main@8ee6258; §3.6 Home v3 | 9e | ✅ | Nov 8 · PR #140 `04be0ee` | `docs/problem-solution-mapping.md` |
| U2 | Agenda sidebar: day-grouped list calendar on Home, Projects section removed (PR2 feat/agenda-sidebar) | 9e | ✅ Nov 8 · PR #152 | — | mapping §3.6 (D2, D3) |
| U3 | Zoom panels framework + View Transitions animation + `scripts/verify_home_zoom.py` (PR3 feat/zoom-panels) | 9e | ⏳ PR #165: functional ✅; smoothness FAIL (p95 ~34 ms vs 17.5; idle 16.8) | — | mapping §3.6 (D1, D6) |
| U4 | Tasks panel (PR3b feat/tasks-panel) | 9e | ✅ Nov 8 · PR #182 | — | mapping §3.6 |
| U5 | Impact & story panel: `/context`, `/context/status`, `/community/stats` (PR3c feat/impact-panel; closes P4, P5) | 9e | ✅ Nov 8 · PR #186 | — | mapping §2 P4+P5 (D4) |
| U6 | Workspace hotkeys Alt+C / Alt+T / Alt+M / Ctrl+I / Alt+V / Esc (PR4 feat/workspace-hotkeys, after #123) | 9e | ✅ Nov 8 · PR #187 | — | mapping §3.6 (D5) |
| U7 | Changed rows flash after agent writes (PR5 feat/row-flash) + send labels "Sent via Gmail/Twilio" / "Dry run" (PR6 fix/send-labels) | 9e | ⏳ send labels ✅ #146; row flash pending | — | mapping §3.6 |

### Phase 6 — Data and ingest
**Goal:** the demo's donor data matches the challenge, and upload works. **Entry gate:** 1.6. **Exit gate:** upload → ranked list, 6/6 duplicates. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 6.1 | **Decided (Sharif):** fully fictional donor list as unstructured files (.xlsx, .md, .docx) + answer key | Sharif | ✅ | Nov 7 | `docs/event-brief.md` Q3 |
| 6.2 | Align the schema/seed/score inputs to Carlos's confirmed fields | 8b | ⏸ | — | 1.6 |
| 6.3 | Messy fictional inputs in `data/sample_inputs/` (.xlsx, .md, .docx) + `answer_key.json` (6 dupe groups, planted cases) | lead (subagent) | ⏳ | — | `plan.md` §9 |
| 6.4 | Ingest: unstructured → §13 fields → `donors.db`; `service/ingest/router.py` auto-mounts | Carlos | ⏸ | — | D15 |
| 6.5 | Re-run the pipeline on the final data; regenerate the snapshot | 8b | ⏸ | — | D11 |
| 6.6 | Amazon research: curated Foundation page, or accept 1 fact | Sharif → 42 | ⏸ | — | lead recommendation: curated |

### Phase 7 — End-to-end verification
**Goal:** every `plan.md` §9 criterion PASS, graded by QA. **Entry gate:** Phases 4–6. **Exit gate:** a QA scorecard with 7/7 PASS. **Status:** ⏳

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 7.1 | First live UI ↔ service test (list < 2 s, drawer, ~11 s draft, approve saved) | 80 | ✅ | Nov 7 · screenshots ui-05..07 | `plan.md` §9 |
| 7.2 | Fix the SQLite cross-thread 500s (a connection per request + concurrency test) | 8b | ✅ | Nov 7 · `f4b3c4f` (PR #10) | 7.1 finding |
| 7.3 | Service-wide OpenAI client timeout (90 s, 2 retries, 504 → cached draft) | 90 | ✅ | Nov 7 · `13874e8` (PR #12) | 8b stall finding |
| 7.4 | QA round 4 on the regenerated snapshot | 98 | ⏳ | — | `qa/REPORT.md` |
| 7.5 | Real-browser walk on localhost: 0 console errors, 0 4xx/5xx, merge + dismiss on a db copy | 98 | ⏸ | — | `plan.md` §9 |
| 7.6 | Final §9 scorecard: 7/7 PASS (any FAIL keeps the work open) | 98 | ⏸ | — | global rule: independent grading |

### Phase 8 — Demo and submission assets
**Goal:** everything the judges and the form need. **Entry gate:** 5.1. **Exit gate:** a submission-ready repo + script. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 8.1 | Rewrite `docs/demo-script.md` for the chosen UI (hook, the moment, where the AI is visible, Q&A) | lead | ⏸ | — | `CLAUDE.md` rule 2 |
| 8.2 | Pre-generate drafts for every on-stage donor (no 11 s waits live) | 8b | ⏸ | — | QA Q10 |
| 8.3 | Vercel redeploy with the snapshot build (`VITE_DATA_MODE=snapshot`); walk the prod URL | lead + 80 | ⏸ | — | D11 |
| 8.4 | README: what it does, how to run, models named, data sources, limits (`submission-scribe`) | lead | ⏸ | — | `CLAUDE.md` "clean record" |
| 8.5 | Decide on the judge-research commit in git history before going public | Sharif | ⏸ | — | D16 |
| 8.6 | Make the repo public; confirm MIT `LICENSE` at the root | Sharif | ⏸ | — | D16 |
| 8.7 | Screen recording of the working demo (fallback) | team | ⏸ | — | `docs/demo-script.md` fallbacks |

### Phase 9 — Freeze and submit (Sun Nov 8)
**Goal:** submitted on time, rehearsed. **Entry gate:** Phase 7 exit. **Exit gate:** the DeepStation submission is accepted. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 9.1 | Freeze: tag `demo` on `main` at 4:15 PM; nothing merges after | lead | ⏸ | — | `CLAUDE.md` rule 4 |
| 9.2 | Rehearsal 1, timed, on the demo laptop | team | ⏸ | — | lessons-learned rule 10 |
| 9.3 | Rehearsal 2, timed | team | ⏸ | — | lessons-learned rule 10 |
| 9.4 | Team in person at The LAB by 4:30 PM | team | ⏸ | — | DeepStation email |
| 9.5 | Submit on DeepStation: name, description, public GitHub link (+ optional video) by 4:45 PM | Sharif | ⏸ | — | `docs/event-brief.md` Q2 |
| 9.6 | Fallbacks ready: local server, Vercel snapshot, recording, hotspot | team | ⏸ | — | `docs/demo-script.md` |

### Phase 10 — After
**Goal:** learn and close cleanly. **Entry gate:** demos done. **Exit gate:** lessons written, repo clean. **Status:** ⏸

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 10.1 | Ask a judge what made the winner stand out | team | ⏸ | — | lessons-learned "ask a judge" |
| 10.2 | `docs/lessons-from-devday-miami.md`; update the kit's `lessons-learned.md` | lead | ⏸ | — | lessons-learned |
| 10.3 | Close: all pushed, worktrees removed, `git status` clean | lead | ⏸ | — | global cleanup rule |

### Phase 11 — Public preview without a backend (after the event)
**Goal:** the Vercel build shows what the agent does, honestly labeled, with no agent service behind it. **Entry gate:** snapshot build live (#330). **Exit gate:** prod walk green. **Status:** ✅

| # | Action | Owner | Status | Date · Commit | Source |
|---|---|---|---|---|---|
| 11.1 | Home "Try the agent": 4 labeled sample runs (look up Bernard Okoye, catch up on Hye-jin Park, Give Miami Day batch email with Send previews, sample call to Rafael Quintero) using the live agent's own cards; on the laptop the rows send the real prompt | lead | ✅ Tue Nov 24 · 5e44362 (#333) | prod walk + independent grade 6/6 | Sharif, Tue Nov 24 |
| 11.2 | Home intro is one card: "Here’s your day" by default, a small switch (Your day / Try the agent) swaps in the sample runs | lead | ✅ Tue Nov 24 · 1d00cac (#335) | prod walk + independent grade 5/5 | Sharif, Tue Nov 24 |
| 11.3 | Landing page story: today's upload screen on top, then the problem (auto before/after), a working Gatherly demo on the sample snapshot with an auto-playing cursor, how it works, closing CTA (approved artifact v7, reviewed with Faye) | lead | ✅ Thu Nov 26 · 803db64 (#337), follow-up #338 | prod walk + independent grade 6/6 · `docs/plans/landing-story.md` | Sharif green go, Thu Nov 26 |

## §4 Open decisions

| # | Decision | Deadline / trigger | Phase impact |
|---|---|---|---|
| 2 | Fictional donor list (6.1) | before 6.5 | 6, 7 |
| 3 | Carlos's field list (1.6) | before 6.2 | 6 |
| 4 | Amazon research (6.6) | before 6.5 | 6 |
| 5 | Judge research in git history (8.5) | before 8.6 | 8 |

## §5 Reference index

- `plan.md`: the spec (features, guardrails, wireframes, smokes, criteria, contract, team)
- `docs/event-brief.md`: rules, schedule, rubric, kickoff answers
- `docs/demo-script.md`: the click order (to be rewritten at 8.1)
- `docs/briefs/`: file-based agent briefs
- `qa/REPORT.md` (branch `qa/checks`): QA scorecard
- `docs/outreach-inbox-integration.md`, `docs/outreach-inbox-verification.md`: Christian's inbox notes
- `docs/hackathon-kit/lessons-learned.md`: 12 rules from past events

## §6 Changelog

- **v0.21 · Mon Nov 30, 2026:** the demo section's heading is now the value proposition: "Gatherly runs your fundraising so you can run your mission." (was "Watch it work. Then try it yourself.").

- **v0.20 · Mon Nov 30, 2026:** fix to v0.19: the hero yellow is back at full strength (v0.19's tall fade and lower opacity washed it out); only a thin 32 px band at the bottom edge fades into the page. `verify-landing.py` now fails if the yellow is dimmed or the fade grows; CLAUDE.md: look at every visual change side by side before calling it done.

- **v0.19 · Mon Nov 30, 2026:** 11.3 follow-up from advisor feedback: softer hero yellow that fades into the page; a clearer "without Gatherly" (tilted duplicate cards with red flags, the lost $40 monthly gift); the demo plays as 6 feature slides (Your day, Emails drafted, Calls prepared, Late gifts caught, Duplicates merged, Ask anything) instead of one long tour.

- **v0.18 · Fri Nov 27, 2026:** 11.3 follow-up (Sharif): the landing hero's "Pause colors" button is gone; the background colors always drift (only the app's own "Reduce motion" choice stops them).

- **v0.17 · Thu Nov 26, 2026:** 11.3 ✅ (#337, 803db64): the landing page keeps today's upload screen on top and adds the problem (auto before/after), a working Gatherly demo on the sample snapshot with an auto-playing cursor (in-memory only), how it works, and a closing call. Live on https://devday-donor-desk.vercel.app; `scripts/verify-landing.py` A–F PASS on prod at 1440 and 390; independent grade 6/6 PASS. Follow-up #338: the tour restarts when the demo comes back into view; phone top bar on one line. Phase 11 closed again.

- **v0.16 · Thu Nov 26, 2026:** 11.3 added and started (Sharif's green go on the landing mockup): plan `docs/plans/landing-story.md`, branch `feat/landing-story`.

- **v0.15 · Tue Nov 24, 2026:** 11.2 ✅ (#335, 1d00cac): the Home intro is one card with a Your day / Try the agent switch, "Here’s your day" by default. 161 home tests green, prod walk green, independent grade 5/5. Also clears the v0.14 note: at 390 px the Try-the-agent rows now sit above the fold.

- **v0.14 · Tue Nov 24, 2026:** 11.1 ✅ merged (#333, 5e44362) and live on https://devday-donor-desk.vercel.app. Prod walk green, and the independent evaluator graded 6/6 PASS (rows at both sizes, 4/4 runs end on the right card, card numbers match snapshot.json, sample-labeled with 0 outbound requests, Open profile opens the drawer, 0 console errors). Phase 11 closed. Note: at 390 px the rows start below the fold of the chat.

- **v0.13 · Tue Nov 24, 2026:** Phase 11 added (public preview without a backend). 11.1 Try-the-agent sample runs built on `feat/demo-agent-shells`: 22 test files / 159 tests in `home/` green, `build:demo` green, local walk of the Vercel bundle green (4/4 runs, 0 console errors, 0 failed or outbound requests, desktop + 390 px). Next: merge, deploy, prod walk.

- **v0.12 · Sun Nov 8, 2026 (evening):** 5E.11 → PR open on `feat/user-journey-urls` (post-demo): the bare URL is always the landing, setup's organization card is `#/onboarding`, the dashboard is `#/dashboard` (`/` redirects), website prefilled, account menu **Restart onboarding** with a double-import guard, `scripts/verify-journey.py` (E1–E7). Unblocks: the evaluator's grade of `docs/plans/user-journey.md` §9/§11. Not merged during the freeze.

- **Stat-MCP transaction-first file import (feature branch):** CSV, JSON, XLSX, DOCX, Markdown, and text readers preserve explicit events and derive person summaries; batch MCP import added, server default moved to port 8010. Main-app `/ingest` adapter and SQLite persistence remain a separate integration step.

- **v0.11 · Sun Nov 8, 2026 (early morning):** Phase 5F added: Home zoom panels (U1–U7), Sharif-approved. Problem-solution mapping re-derived from `main` @ `8ee6258` (U1, docs PR open). In flight: U1–U3; next unblocked: merge U2. Open UI PRs: #126, #134, #135, #123. Freeze unchanged (Sun 4:15 PM).
- **v0.10 · Sat Nov 7, 2026 (night):** one context database (profile + facts + calendar + audiences + drafts + refresh log); daily refresh agent; social posting = Coming soon (5E.14–5E.16). Merged: #41 (Faye's landing), #43.
- **v0.9 · Sat Nov 7, 2026 (night):** names locked Givers · Neighbors · Community; send gate = Christian's campaigns (no second log); 5E dispatched to 8b, 86, 90, 80, 42 + new ingest and sample-input agents; Christian's issues #36–#40 mapped (5E.5/5E.6/5E.8/5E.13); Faye's landing PR #41 awaiting naming. Merged since v0.7: #28–#35, #42.
- **v0.8 · Sat Nov 7, 2026 (night):** Phase 5E: three CRMs in one (names locked: Givers · Neighbors · Community), upload with tab choice or agent sort, event calendar from website + social context with pre-drafted invites, chat agent with approval-gated email/SMS (Linq or Twilio). No iPhone app. Individual-giver research parked. `plan.md` §17.
- **v0.7 · Sat Nov 7, 2026 (late evening):** Phase 5D added: three classes (donor / beneficiary / contact), donor briefs, beneficiary demographics (self-reported only); AI calls cut (`plan.md` §16). Merged on QA: #14, #15, #16, #17, #18, #19, #20, #21, #23, #24, #26, #27.
- **v0.6 · Sat Nov 7, 2026 (evening):** PRs #12, #13, #11 merged on QA approval; fallback tag `fallback-pre-ui`; Vercel ship in progress. New Phase 5C: two-screen onboarding (upload data; enter URLs) → context agent → local context dataset used by ICP + outreach (`plan.md` §15).
- **v0.5 · Sat Nov 7, 2026 (evening):** merged on QA approval: #4, #8, #10, #5, #7 (main `2b2a921`, 46 tests green). SQLite concurrency fix (7.2) in. Fictional unstructured donor inputs being generated (6.1 decided: fictional).
- **v0.4 · Sat Nov 7, 2026 (evening):** 5.1 decided (atomic-crm + Christian's design, Christian integrates). New Phase 5B: intelligent ICP, prospect finder, organization outreach, deeper context (spec `docs/briefs/icp-and-prospects.md`). Merges now QA-gated, then merged on approval (Sharif).
- **v0.3 · Sat Nov 7, 2026 (evening):** restructured into the living build plan (Phases 0–10, an owner per
  row). Records everything shipped on branches today (data, scoring, dedupe, enrich, outreach, pipeline,
  snapshot, service, UI) with SHAs, Christian's inbox (PR #6, his UI1–UI3 rows now 5.4) and Kindred site
  (PR #9). Unblocked: merges (Phase 4). Blocked: the front-end choice (5.1), fictional data (6.1), Carlos's
  fields (1.6). Previous version archived.
- **v0.2 · Sat Nov 7, 2026 (morning):** idea shortlist filled from the Nov 6 brainstorm + Miami Foundation
  research (Give Miami Day = Thu Nov 19); top shapes A Campaign Kit, B Grant Report Autopilot.
- **v0.1 · Fri Nov 6, 2026:** kit copied; event brief + rules check written; OpenAI key + 4 tiers + Agents
  SDK proven (7/7).
