# ASTRODETECTIVE — Master Challenge Specification
## Version 0.3 — PC-Based Competition and Data Retrieval Workflow

**Status:** Planning specification. Scientific target/data approval remains provisional pending retrieval and inspection of original MAST FITS files.

## 1. Locked product requirements

- ASTRODETECTIVE is a **fully PC-based** scientific investigation competition.
- No physical station movement, paper evidence envelopes, physical locks, or manual clue hunting during gameplay.
- The paper dossier is a take-home scientific learning/reference book, not the primary competition interface.
- All live evidence, data analysis, answers, submissions, and the final vault interaction happen in the browser application.
- The event has a hard limit of **180 minutes total**.
- Participants are university students in years 3–5.
- Teams collaborate on one computer per team.
- The competition should be scientifically difficult but not dependent on mandatory code-writing or arbitrary ML tasks.
- Use an integrated visual Data Lab rather than a Python/Jupyter execution environment to keep implementation simpler and event operation reliable.
- All scored answers must be structurally gradeable by the backend. No routine manual grading and no LLM grading.
- Participants receive only neutral submission receipts; scores, correctness, answer keys, and leaderboard remain hidden until the final reveal.
- NASA data and all required evidence are downloaded and preloaded before the competition. No live NASA API access is required during play.

## 2. Case continuity

Case: **THE INCIDENT AT OBSERVATORY 07**.

The existing Phase 01 dossier identifies four internal targets: S-11, S-24, S-37, and S-42. It currently labels these as fictional educational records and identifies S-24 as the target of interest. It ends by directing investigators to recover the Brightness Log.

The ZIP's existing web terminal is a prototype using client-side session state and an advisory timer. The new production application will be rebuilt. Existing PDF/DOCX material and supplied visual assets are references; Phase 01 content must be reconciled with the final selected NASA target before competition release.

**Provisional real target:** Kepler-452 / KIC 8311864. Do not lock the mapping between S-24 and Kepler-452 until raw archive products and the phase design pass the data audit. Fictional narrative codenames and genuine NASA target identifiers must be clearly distinguished.

## 3. Five-phase sequence

| Phase | Name | Main scientific problem | Proposed duration | Points |
|---|---|---|---:|---:|
| 01 | The Incident | Identify the correct stellar target from catalogue evidence | 20 min | 15 |
| 02 | The Crime Scene | Analyze the brightness record and detect the signal | 35 min | 25 |
| 03 | The Orbital Mechanism | Reconstruct the orbital timing and geometry | 35 min | 20 |
| 04 | The Validation File | Test reliability and compare alternative explanations | 35 min | 25 |
| 05 | The Cosmic Vault | Synthesize evidence and submit the final scientific verdict | 25 min | 15 |
|  | **Mission activity subtotal** |  | **150 min** | **100** |

The remaining 30 minutes are reserved for briefing (10 minutes), final receipt/system verification (10 minutes), and contingency/results preparation (10 minutes). The event must never exceed 180 minutes.

## 4. Full three-hour event clock

| Event time | Activity | Duration |
|---|---|---:|
| 00:00–00:10 | Briefing and team login | 10 min |
| 00:10–00:30 | Phase 01 — The Incident | 20 min |
| 00:30–01:05 | Phase 02 — The Crime Scene | 35 min |
| 01:05–01:40 | Phase 03 — The Orbital Mechanism | 35 min |
| 01:40–02:15 | Phase 04 — The Validation File | 35 min |
| 02:15–02:40 | Phase 05 — The Cosmic Vault | 25 min |
| 02:40–02:50 | Final system receipt and submission verification | 10 min |
| 02:50–03:00 | Contingency and results preparation | 10 min |
|  | **Total** | **180 min** |

These are target durations. One server-controlled global deadline is authoritative. A submitted phase unlocks the next phase regardless of the score, preventing one error from blocking the team for the remainder of the event.

## 5. Scientific phase design

### Phase 01 — The Incident
- Stellar catalogue interpretation.
- Spectral classification, temperature, luminosity, radius, mass, surface gravity where supported.
- Uncertainty and source provenance.
- Candidate comparison and elimination.
- Structured outputs: target ID, classification code, numeric values with units, selected evidence IDs, and next archive record.

### Phase 02 — The Crime Scene
- Real NASA/MAST long-cadence light-curve data.
- FITS metadata, time system, cadence, flux columns and uncertainties.
- SAP versus PDCSAP distinction.
- Quality flags, missing values, and data gaps.
- Signal detection, baseline, transit depth, duration, and noise/outlier interpretation.
- Structured outputs: chosen data product/column, quality policy codes, event-window selections, numeric measurements with units/tolerances.

### Phase 03 — The Orbital Mechanism
- Transit midpoints, period, linear ephemeris, phase folding, O−C residuals.
- Radius ratio and geometry under declared assumptions.
- Kepler's Third Law only if inputs support it.
- Structured outputs: event IDs, epoch, period, ephemeris, residuals, radius ratio, and provenance classifications.

### Phase 04 — The Validation File
- Signal-to-noise and uncertainty.
- Detection versus validation.
- Internal versus external reliability.
- Odd/even transit comparison, secondary eclipse, centroid and difference-image diagnostics where available.
- Eclipsing binaries, background blends, stellar variability, instrumental/systematic effects.
- Structured outputs: diagnostic interpretation, evidence-to-hypothesis matching, verdict category, limitation codes, and next-evidence choices.

### Phase 05 — The Cosmic Vault
- Cross-phase evidence synthesis.
- Consistency and provenance check.
- Structured final scientific verdict.
- Vault access derived server-side from validated phase outputs, not arbitrary codes.

## 6. Automatic grading rules

The backend grades all scored answers deterministically. Supported inputs:

- Single-select and multi-select.
- Numeric value with absolute/relative tolerance.
- Numeric value plus unit conversion.
- Numeric value plus uncertainty range.
- Matching and ordering.
- Evidence ID selection.
- Structured scientific verdict and limitation codes.

No LLM grading. Optional free-text notes may be saved but do not affect competition points. Correct answers and accepted ranges stay on the server. Submissions generate neutral receipt ID and timestamp only.

## 7. Simplified technology stack

- Frontend: React + Vite + JavaScript.
- UI: CSS using existing ASTRODETECTIVE tokens and assets.
- Charts: Plotly.js.
- CSV handling: Papa Parse.
- Backend: Node.js + Express.
- Database: PostgreSQL + Prisma.
- Authentication: team and organizer roles with server-issued sessions/tokens.
- Data storage: preloaded versioned NASA source products and curated extracts; no live MAST API dependency during play.

No mandatory Python server, JupyterHub, arbitrary code execution, or ML model is required.

## 8. Application areas

### Participant
- Crew Login.
- Mission Dashboard and global timer.
- Case Archive.
- Mission Room.
- Evidence Viewer.
- Visual Data Lab (CSV table, filters, quality selectors, Plotly chart, selected-window inspection, statistics, basic calculator).
- Structured Investigation Workspace.
- Review & Submit.
- Neutral Submission Receipt.
- Digital Cosmic Vault.

### Organizer
- Team import/create and credential issue/reset.
- Event start/close and emergency control.
- Global clock monitoring.
- Phase release configuration.
- Submission monitoring.
- Automatic score and per-question breakdown.
- Technical exception/reopen with mandatory reason and audit log.
- Results reveal and CSV/JSON export.

## 9. Fairness and reliability

- Same content, dataset version, tools, and deadline for every team.
- One PC per team.
- All evidence and datasets preloaded.
- No external internet dependency for gameplay.
- Autosave drafts.
- Final submission immutable unless an organizer reopens it with an audit reason.
- Incorrect answers do not block phase progression.
- No correctness, scores, or leaderboard shown until final reveal.
- Paper fallback is for operational recovery only, not normal gameplay.

## 10. Data target and approval gate

Leading candidate: **Kepler-452 / KIC 8311864**.

A documentary audit has verified that official NASA Exoplanet Archive and Kepler Data Validation products exist, including a Q1–Q17 DR25 validation report. The report-specific figures are distinct from the DR25 KOI table solution. Kepler-452 b is flagged controversial; present the scientific dispute accurately and do not say it has been conclusively disproven.

Original MAST FITS files have not yet been downloaded in this environment. A separate retrieval kit is provided. The target remains provisional until the kit is run and the exact FITS products, quarters, file versions, time references, columns, quality flags, and event-window coverage are inspected. Do not call the data audit complete before then.

## 11. Dataset extraction kit

See `ASTRODETECTIVE_NASA_Data_Retrieval_Kit/`.

It uses Lightkurve's documented MAST search for Kepler pipeline products at `exptime=1800` seconds, downloads with `quality_bitmask='none'`, retains the original FITS files, and exports a separate unfiltered CSV plus manifest and quality summaries. It does not decide the quality policy or generate a participant-ready dataset automatically.

## 12. Take-home printed dossier

The printed dossier is an educational companion, not the competition interface. It contains scientific concepts, equations, diagrams, data dictionary, selected evidence samples, sources, and later a separate post-event solution guide. Live answers and organizer keys are excluded from participant copies.

## 13. Next work items

1. Run the MAST retrieval kit in an internet-enabled environment.
2. Review FITS manifests and data-quality summaries.
3. Verify ephemeris and actual event/control coverage against downloaded rows.
4. Produce a versioned, reproducible curated CSV for each phase.
5. Design machine-gradeable questions and answer keys from exact data outputs.
6. Pilot the timed Data Lab experience and adjust the 180-minute plan if required.
7. Freeze the scientific content before building the production application.
