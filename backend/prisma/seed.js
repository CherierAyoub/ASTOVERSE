import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { PHASES_SEED } from './seed-content.js';

const prisma = new PrismaClient();

function assertPointTotals() {
  const expected = { 1: 15, 2: 25, 3: 20, 4: 25, 5: 15 };
  let grandTotal = 0;
  for (const p of PHASES_SEED) {
    const qSum = p.questions.reduce((acc, q) => acc + q.maxPoints, 0);
    if (p.maxPoints !== expected[p.number] || qSum !== p.maxPoints) {
      throw new Error(`Phase ${p.number} point mismatch: maxPoints=${p.maxPoints}, qSum=${qSum}`);
    }
    grandTotal += p.maxPoints;
  }
  if (grandTotal !== 100) {
    throw new Error(`Grand total must be 100, got ${grandTotal}`);
  }
}

async function main() {
  assertPointTotals();

  // 1. Competition Event (single active event)
  const existingEvent = await prisma.competitionEvent.findFirst();
  if (!existingEvent) {
    await prisma.competitionEvent.create({
      data: {
        title: 'ASTRODETECTIVE — Observatory 07',
        status: 'NOT_STARTED',
        durationSeconds: 10800,
      },
    });
  }

  // 2. Organizer Admin User
  const adminUsername = process.env.ADMIN_SEED_USERNAME || 'GDGTeam';
  const adminEmail = process.env.ADMIN_SEED_EMAIL || 'organizer@observatory07.local';
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'Obs07-Admin-Dev-Password!';
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.adminUser.upsert({
    where: { username: adminUsername },
    update: { email: adminEmail, passwordHash, isActive: true },
    create: {
      username: adminUsername,
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    },
  });

  // 3. Participant-Safe Dataset
  await prisma.dataset.upsert({
    where: { datasetKey: 'kepler452-q3-q7-q11-q15' },
    update: {},
    create: {
      datasetKey: 'kepler452-q3-q7-q11-q15',
      version: '1.0.0',
      title: 'Kepler Long-Cadence Photometric Subset (Q3, Q7, Q11, Q15)',
      filePath: 'files/ASTRODETECTIVE_Participant_Data_Q03_Q07_Q11_Q15.csv',
      checksum: 'df99805d260b80190390536cb11b4865a15235a98fa0992ec45f1cffa157a07c',
      accessLevel: 'PARTICIPANT',
      sourceManifest: JSON.stringify({
        target: 'KIC 8311864',
        quarters: [3, 7, 11, 15],
        rows: 18279,
        columns: 22,
        missingness: { time: 701, sap_flux: 1017, pdcsap_flux: 1080 },
        cadenceMinutes: 29.4244,
        timeBasis: 'BKJD (BJD_TDB - 2454833.0)',
        policy: 'Unfiltered raw subset; missing rows and non-zero SAP_QUALITY flags retained.',
      }),
      schemaJson: JSON.stringify([
        { name: 'time', label: 'Time (BKJD)', unit: 'days (TDB)', description: 'Barycentric Kepler Julian Date: BJD_TDB - 2454833' },
        { name: 'bjd_full', label: 'Full BJD', unit: 'days (TDB)', description: 'Full Barycentric Julian Date' },
        { name: 'quarter', label: 'Quarter', unit: 'index', description: 'Kepler observing quarter (3, 7, 11, 15)' },
        { name: 'cadenceno', label: 'Cadence #', unit: 'index', description: 'Sequential ~29.424 min cadence index' },
        { name: 'sap_flux', label: 'SAP Flux', unit: 'e-/s', description: 'Simple Aperture Photometry flux' },
        { name: 'sap_flux_err', label: 'SAP Flux Err', unit: 'e-/s', description: '1-sigma uncertainty on SAP flux' },
        { name: 'pdcsap_flux', label: 'PDCSAP Flux', unit: 'e-/s', description: 'Pre-search Data Conditioning corrected flux' },
        { name: 'pdcsap_flux_err', label: 'PDCSAP Flux Err', unit: 'e-/s', description: '1-sigma uncertainty on PDCSAP flux' },
        { name: 'sap_quality', label: 'SAP Quality', unit: 'bitmask', description: 'Kepler pipeline quality bitmask (0 = no flags set)' },
        { name: 'sap_bkg', label: 'Background', unit: 'e-/s', description: 'Estimated sky background flux' },
      ]),
    },
  });

  // 4. Phases, Content Versions, Evidence, Questions, Grading Rules
  for (const p of PHASES_SEED) {
    const phase = await prisma.phase.upsert({
      where: { number: p.number },
      update: {
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        maxPoints: p.maxPoints,
        orderIndex: p.orderIndex,
        published: true,
      },
      create: {
        number: p.number,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
        maxPoints: p.maxPoints,
        orderIndex: p.orderIndex,
        published: true,
      },
    });

    await prisma.phaseContentVersion.upsert({
      where: { phaseId_version: { phaseId: phase.id, version: '1.0.0' } },
      update: { publicContentJson: JSON.stringify(p.publicContent) },
      create: {
        phaseId: phase.id,
        version: '1.0.0',
        publicContentJson: JSON.stringify(p.publicContent),
      },
    });

    for (const ev of p.evidence) {
      await prisma.evidenceAsset.upsert({
        where: { evidenceKey: ev.evidenceKey },
        update: {
          phaseId: phase.id,
          title: ev.title,
          category: ev.category,
          fileType: ev.fileType,
          filePath: ev.filePath,
          visibility: ev.visibility,
          provenanceJson: ev.provenanceJson,
          checksum: ev.checksum,
          description: ev.description,
        },
        create: {
          ...ev,
          phaseId: phase.id,
        },
      });
    }

    for (const q of p.questions) {
      const question = await prisma.question.upsert({
        where: { questionKey: q.questionKey },
        update: {
          phaseId: phase.id,
          type: q.type,
          promptJson: JSON.stringify(q.promptJson),
          maxPoints: q.maxPoints,
          orderIndex: q.orderIndex,
        },
        create: {
          phaseId: phase.id,
          questionKey: q.questionKey,
          type: q.type,
          promptJson: JSON.stringify(q.promptJson),
          maxPoints: q.maxPoints,
          orderIndex: q.orderIndex,
        },
      });

      for (let i = 0; i < (q.options || []).length; i += 1) {
        const opt = q.options[i];
        await prisma.questionOption.upsert({
          where: { questionId_optionKey: { questionId: question.id, optionKey: opt.optionKey } },
          update: { label: opt.label, orderIndex: i + 1 },
          create: {
            questionId: question.id,
            optionKey: opt.optionKey,
            label: opt.label,
            orderIndex: i + 1,
          },
        });
      }

      await prisma.gradingRule.upsert({
        where: { questionId: question.id },
        update: {
          ruleType: q.gradingRule.ruleType,
          privateRuleJson: JSON.stringify(q.gradingRule.privateRuleJson),
        },
        create: {
          questionId: question.id,
          ruleType: q.gradingRule.ruleType,
          privateRuleJson: JSON.stringify(q.gradingRule.privateRuleJson),
        },
      });
    }
  }

  // 5. Demo Teams (exactly 3 registered members each)
  const demoTeams = [
    {
      teamName: 'Cygnus Meridian',
      rawCode: 'OBS07-CYGNUS-452',
      mask: 'OBS07-••••-452',
      members: ['Amira Benali', 'Youssef Mansouri', 'Lina Khelifi'],
    },
    {
      teamName: 'Barycentric Drift',
      rawCode: 'OBS07-DRIFT-719',
      mask: 'OBS07-••••-719',
      members: ['Karim Ziani', 'Nour El Houda', 'Sami Bouzid'],
    },
    {
      teamName: 'Aperture Seven',
      rawCode: 'OBS07-APERTURE-904',
      mask: 'OBS07-••••-904',
      members: ['Rania Hadj', 'Mehdi Cherif', 'Salma Toumi'],
    },
  ];

  const allPhases = await prisma.phase.findMany({ orderBy: { number: 'asc' } });

  for (const t of demoTeams) {
    const existing = await prisma.team.findUnique({ where: { teamName: t.teamName } });
    if (!existing) {
      const codeHash = await bcrypt.hash(t.rawCode, 10);
      const created = await prisma.team.create({
        data: {
          teamName: t.teamName,
          teamCodeHash: codeHash,
          teamCodeMask: t.mask,
          status: 'ACTIVE',
          members: {
            create: t.members.map((fullName, idx) => ({
              fullName,
              orderIndex: idx + 1,
            })),
          },
          phaseStates: {
            create: allPhases.map((ph) => ({
              phaseId: ph.id,
              status: ph.number === 1 ? 'AVAILABLE' : 'LOCKED',
            })),
          },
        },
      });
      console.log(`Seeded team: ${created.teamName} (code: ${t.rawCode})`);
    }
  }

  console.log('Seed completed. Point totals verified: 15 + 25 + 20 + 25 + 15 = 100.');
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
