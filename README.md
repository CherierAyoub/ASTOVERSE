# ASTRODETECTIVE

The participant site keeps the original AstroVerse visual design and uses the Express/Prisma backend for team sign-in, phase content, answer autosave, final submissions, and server-side grading. The organizer console uses the same database and shows submitted scores at `/admin/scores`.

## Local setup

Follow [docs/SETUP_AND_DEPLOYMENT.md](docs/SETUP_AND_DEPLOYMENT.md). Run the Node backend to serve the site; opening `index.html` directly or using a static-only server will not connect participant submissions to the database.

The seeded local demo team is **Cygnus Meridian**, access code **OBS07-CYGNUS-452**. Other demo team codes are printed by `npm run seed`. For real teams, create them in the organizer console and give each team its generated access code.

The full 14-team contestant roster is stored in `backend/data/dummy-participants.json`. After the database schema and challenge content are set up, run `npm run provision:contestants` from `backend/` to add missing roster teams. The command is additive: it preserves submissions and refuses to overwrite an existing team whose access code or members do not match.

Use the admin login at `/admin/login`; set the admin username and password in `backend/.env` before seeding. The admin console controls the competition clock and displays scores after teams submit phases.

## Challenge data

Participant phase content and hints are returned through authenticated API routes and become available as the event opens phases. The Phase 02 dataset download is also gated by team access and phase unlock. Organizer answer keys and source retrieval files are not served as static assets.

The Express/Prisma API, authoritative grading rules, participant dataset, TPF exhibits, retrieval files, and provenance documents are included. See [docs/SETUP_AND_DEPLOYMENT.md](docs/SETUP_AND_DEPLOYMENT.md) for hosting and environment configuration.

## Math (LaTeX)

Formulas are typeset with KaTeX in `index.html`; `js/math.js` renders formula text in loaded phase content. The page falls back to plain text if the CDN is unreachable. For fully offline use, vendor KaTeX locally and update the CDN references in `index.html`.
