# ASTRODETECTIVE setup and deployment

The AstroVerse participant site, organizer console, and API are served from this project folder. The organizer console is available at `/admin/login`; it uses the same Express API and Prisma database as the existing backend.

## Requirements

- Node.js 22.12 or newer
- npm

## Local setup

Install the backend dependencies. The repository currently contains a tracked `backend/.env`, so do not put Neon credentials in that file. Set the connection URLs in the PowerShell session before running Prisma or the backend:

```powershell
cd backend
$env:DATABASE_URL = "<Neon pooled connection string>"
$env:DIRECT_URL = "<Neon direct connection string>"
```

Both URLs must target the same Neon branch and the `astrodetective` database. The pooled URL is for app requests; the direct URL is for Prisma schema operations. PowerShell environment variables override the database setting from `.env` for commands started in this terminal. Also set `ADMIN_SEED_USERNAME` (for example, `GDGTeam`), `ADMIN_SEED_PASSWORD`, and a random `SESSION_SECRET` in your private environment.

Then initialize the backend and database:

```powershell
npm ci
npm run prisma:generate
npm run prisma:push
npm run seed
npm run provision:contestants
```

Build the organizer console:

```powershell
cd ..\organizer-console
npm ci
npm run build
```

Start the site and API:

```powershell
cd ..\backend
npm start
```

Open `http://localhost:4000` for the AstroVerse site and `http://localhost:4000/admin/login` for the organizer console. Sign in using the admin username and password configured in `backend/.env`. The console manages teams and access codes, event timing, submissions, private scores, results reveal, and the audit log.

Participant sign-in uses the team name and access code issued by the organizer. For the seeded local demo database, use **Cygnus Meridian** with code **OBS07-CYGNUS-452**. The other demo codes are printed when `npm run seed` runs. Teams created in the organizer console receive a generated access code once; copy it for the team when it is issued. When the organizer starts the event, all five phases open for every team at once. The participant app saves drafts and submissions to the database, and the server calculates scores. Open `/admin/scores` to see submitted scores; the page refreshes automatically every 10 seconds. Scores are not shown to participants until the organizer reveals results.

## Hosting

Build `organizer-console` during deployment and run `backend` as the web service. Set `PORT` to the port provided by the host and `HOST=0.0.0.0` when required (the backend already listens on all interfaces by default). Configure `DATABASE_URL` (Neon pooled), `DIRECT_URL` (Neon direct), `SESSION_SECRET`, `ADMIN_SEED_USERNAME`, `ADMIN_SEED_EMAIL`, and `ADMIN_SEED_PASSWORD` as private deployment environment variables. Set `NODE_ENV=production` so session cookies use the secure flag behind HTTPS. Run `npm run prisma:generate` and `npm run prisma:push` from `backend` as part of initial setup, then seed the event and contestants once.

The service only serves the allowlisted participant assets and the built console. Keep `.env`, the database file, backend source, retrieval data, and organizer answer files private. Do not commit secrets or the production database.

The AstroVerse title uses the Aquire font. The included font package is marked freeware/non-commercial; the designer's listing says to obtain a web license for use as text on a website or app. Arrange that license before public hosting if the project use is outside the personal, non-commercial terms. See [the designer's Aquire listing](https://sesohq.sellfy.store/p/ff7uie/) and `assets/fonts/LICENSE.txt`.

## Development

Run `npm run dev` in `backend` and `npm run dev` in `organizer-console` in separate terminals. The Vite server proxies `/api` calls to the backend. Use the built deployment path above to check the complete site on one origin.
