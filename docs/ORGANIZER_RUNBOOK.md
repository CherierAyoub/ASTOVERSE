# ASTRODETECTIVE — Organizer Runbook

## 1. Pre-Event Setup
1. Sign in to the Organizer Console at `/admin/login`.
2. Verify all competing teams in `/admin/teams`. Every team **must** have **exactly 3 registered members** before starting.
3. Generate or reset team access codes from `/admin/teams` (codes are shown **once** at creation/reset and stored only as `bcryptjs` hashes).
4. Confirm the event status on `/admin/overview` is `NOT_STARTED` and duration is `10,800` seconds (180 minutes).

## 2. Starting the Competition
1. When all teams are seated at one shared workstation per team, click **Start 180-Minute Event** on `/admin/overview` and confirm the dialog.
2. The server records `startsAt` and `endsAt = startsAt + 10,800s`. All teams share this single authoritative global deadline.
3. Remind participants: **Saved drafts are NOT final submissions.** Teams must click **Review & Submit** and confirm before the global clock reaches `00:00:00`.

## 3. Live Monitoring & Support
- **Progress Matrix** (`/admin/overview`): Monitor team progression (`LOCKED`, `AVAILABLE`, `IN_PROGRESS`, `SUBMITTED`).
- **Submission Inspector** (`/admin/submissions`): View raw answers, normalized responses, and private per-question grading traces.
- **Audited Phase Reopen**: If a technical issue requires reopening a submitted phase for a team, open the submission detail page, enter an explicit audit reason, and click **Reopen Phase**. The prior submission is marked `SUPERSEDED` and logged in `/admin/audit-log`.

## 4. End of Event & Final Reveal
1. At `endsAt` (or upon manual close), the server rejects new submissions.
2. Review `/admin/scores` and export `results.csv` and `submissions.csv` for audit.
3. Check for ties: tied teams share the same rank and are flagged `(TIE)`—follow organizer tie-break policy before announcing a single winner.
4. Click **REVEAL RESULTS TO PARTICIPANTS** on `/admin/scores`. Only after this audited action can participants view `/results`.
