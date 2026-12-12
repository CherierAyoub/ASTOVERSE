# ASTRODETECTIVE setup and deployment

The AstroVerse participant site, organizer console, and API are served from this project folder. The organizer console is available at `/admin/login`; it uses the same Express API and Prisma database as the existing backend.

## Requirements

- Node.js 22.12 or newer
- npm

## Local setup

Copy the environment template once, then set the Neon URLs and private admin/session values in `backend/.env`. `.env` is ignored by Git:

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Set `DATABASE_URL` to the Neon pooled URL and `DIRECT_URL` to the matching direct URL, both for the `astrodetective` database. Use `GDGTeam` for `ADMIN_SEED_USERNAME`, set the admin password, and replace `SESSION_SECRET` with a random value. Keep this file private.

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

## Deploy to Vercel

The repository root contains the Vercel entry point and build configuration. Push this repository to GitHub, import it in Vercel, and keep the project Root Directory set to the repository root. Use the **Other** framework preset if Vercel asks; the `vercel.json` file runs the build and routes the organizer SPA. The build generates the public participant assets and organizer bundle, while the API runs as an Express function.

In **Project → Settings → Environment Variables**, add these for **Production**:

- `DATABASE_URL`: the Neon pooled URL for `astrodetective`.
- `DIRECT_URL`: the matching non-pooled Neon URL for Prisma generation/schema operations.
- `SESSION_SECRET`: a fresh random secret, e.g. generate one with `node -p "require('node:crypto').randomBytes(32).toString('hex')"`.
- `NODE_ENV`: `production`.

The production admin and contestant roster are already seeded in Neon, so do not run `npm run seed` during deployment. Avoid assigning the production database URLs to Preview deployments; preview submissions and event controls would then change the live event data. After saving environment variables, deploy the production branch. Check `/api/health`, `/`, `/admin/login`, and the participant sign-in flow on the resulting domain. Changes to environment variables require a new deployment.

The AstroVerse title uses the Aquire font. The included font package is marked freeware/non-commercial; the designer's listing says to obtain a web license for use as text on a website or app. Arrange that license before public hosting if the project use is outside the personal, non-commercial terms. See [the designer's Aquire listing](https://sesohq.sellfy.store/p/ff7uie/) and `assets/fonts/LICENSE.txt`.

## Development

Run `npm run dev` in `backend` and `npm run dev` in `organizer-console` in separate terminals. The Vite server proxies `/api` calls to the backend. Use the built deployment path above to check the complete site on one origin.
