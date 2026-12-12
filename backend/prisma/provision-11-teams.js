import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const TEAM_NAMES = [
  'Team 01 — Cygnus Meridian',
  'Team 02 — Barycentric Drift',
  'Team 03 — Aperture Seven',
  'Team 04 — Kepler Horizon',
  'Team 05 — Transit Pulse',
  'Team 06 — Photometric Arc',
  'Team 07 — Ephemeris Zero',
  'Team 08 — Orbital Echo',
  'Team 09 — Centroid Watch',
  'Team 10 — Deep Cadence',
  'Team 11 — Parallax Nine',
];

function generateSecureCode() {
  const bytes = crypto.randomBytes(4).toString('hex').toUpperCase();
  return {
    raw: `OBS07-${bytes.slice(0, 4)}-${bytes.slice(4)}`,
    mask: `OBS07-••••-${bytes.slice(4)}`,
  };
}

async function main() {
  const phases = await prisma.phase.findMany({ orderBy: { number: 'asc' } });
  if (phases.length !== 5) {
    throw new Error('Expected 5 phases in database. Run prisma/seed.js first.');
  }

  // Clear existing teams so exactly the 11 competition teams exist
  await prisma.submissionAnswer.deleteMany({});
  await prisma.questionScore.deleteMany({});
  await prisma.phaseScore.deleteMany({});
  await prisma.submission.deleteMany({});
  await prisma.draftResponse.deleteMany({});
  await prisma.vaultAttempt.deleteMany({});
  await prisma.teamSession.deleteMany({});
  await prisma.teamPhaseState.deleteMany({});
  await prisma.teamMember.deleteMany({});
  await prisma.team.deleteMany({});

  const issued = [];

  for (let i = 0; i < TEAM_NAMES.length; i += 1) {
    const teamName = TEAM_NAMES[i];
    const num = String(i + 1).padStart(2, '0');
    const { raw, mask } = generateSecureCode();
    const teamCodeHash = await bcrypt.hash(raw, 10);

    const created = await prisma.team.create({
      data: {
        id: `OBS07-T${num}`,
        teamName,
        teamCodeHash,
        teamCodeMask: mask,
        status: 'ACTIVE',
        members: {
          create: [
            { fullName: `Team ${num} — Participant 01`, orderIndex: 1 },
            { fullName: `Team ${num} — Participant 02`, orderIndex: 2 },
            { fullName: `Team ${num} — Participant 03`, orderIndex: 3 },
          ],
        },
        phaseStates: {
          create: phases.map((p) => ({
            phaseId: p.id,
            status: p.number === 1 ? 'AVAILABLE' : 'LOCKED',
          })),
        },
      },
    });

    issued.push({
      teamNumber: num,
      teamId: created.id,
      teamName: created.teamName,
      accessCode: raw,
      codeMask: mask,
      members: 3,
    });
  }

  const outPath = path.join(process.cwd(), 'ORGANIZER_ISSUED_CODES_DO_NOT_COMMIT.txt');
  const lines = [
    'ASTRODETECTIVE — ORGANIZER-ONLY TEAM ACCESS CODES (11 TEAMS x 3 PARTICIPANTS)',
    `Generated UTC: ${new Date().toISOString()}`,
    'NOTE: Database stores ONLY bcrypt hashes. Keep this sheet confidential.',
    '',
    ...issued.map((t) => `${t.teamNumber} | ${t.teamName.padEnd(30)} | Code: ${t.accessCode} | Mask: ${t.codeMask} | Members: 3`),
  ];
  fs.writeFileSync(outPath, lines.join('\n'), 'utf-8');

  console.log(lines.join('\n'));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
