import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { gradeQuestion } from '../src/services/grading.js';
import { prisma } from '../src/lib/prisma.js';

const app = createApp();

test('Deterministic grading: unit conversion & partial credit', () => {
  const qNum = { maxPoints: 5 };
  const rulePeriod = {
    ruleType: 'numeric',
    privateRuleJson: {
      target: 384.847556,
      absTolerance: 0.15,
      allowedUnits: ['d', 'hours'],
      defaultUnit: 'd',
    },
  };
  // 384.847556 days = 9236.341344 hours
  const resDays = gradeQuestion(qNum, rulePeriod, { value: '384.85', unit: 'd' });
  assert.equal(resDays.awardedPoints, 5);
  const resHours = gradeQuestion(qNum, rulePeriod, { value: '9236.34', unit: 'hours' });
  assert.equal(resHours.awardedPoints, 5);
  const resWrong = gradeQuestion(qNum, rulePeriod, { value: '120', unit: 'd' });
  assert.equal(resWrong.awardedPoints, 0);
});

test('Security & End-to-End API: auth, clock, progression, neutral receipt, reveal gate', async () => {
  // Ensure clean starting state before test assertions
  await prisma.submissionAnswer.deleteMany({});
  await prisma.questionScore.deleteMany({});
  await prisma.phaseScore.deleteMany({});
  await prisma.submission.deleteMany({});
  await prisma.draftResponse.deleteMany({});
  await prisma.teamPhaseState.updateMany({
    where: { phase: { number: 1 } },
    data: { status: 'AVAILABLE', startedAt: null, submittedAt: null },
  });
  await prisma.teamPhaseState.updateMany({
    where: { phase: { number: { gt: 1 } } },
    data: { status: 'LOCKED', startedAt: null, submittedAt: null },
  });
  await prisma.competitionEvent.updateMany({
    data: { status: 'NOT_STARTED', startsAt: null, endsAt: null, finalRevealAt: null, startedBy: null },
  });

  const teamAgent = request.agent(app);
  const adminAgent = request.agent(app);

  // 1. Invalid team code rejected
  const badLogin = await teamAgent.post('/api/auth/team-login').send({ access_code: 'WRONG-CODE' });
  assert.equal(badLogin.status, 401);

  // 2. Valid team login returns exactly 3 members
  const goodLogin = await teamAgent.post('/api/auth/team-login').send({ access_code: 'OBS07-CYGNUS-452' });
  assert.equal(goodLogin.status, 200);
  assert.equal(goodLogin.body.verified, true);
  assert.equal(goodLogin.body.team.investigators.length, 3);

  // 3. Participant cannot access admin routes
  const adminDenied = await teamAgent.get('/api/admin/overview');
  assert.equal(adminDenied.status, 401);

  // 4. Admin login
  const adminLogin = await adminAgent.post('/api/admin/login').send({
    username: process.env.ADMIN_SEED_USERNAME || 'organizer',
    password: process.env.ADMIN_SEED_PASSWORD || 'Obs07-Admin-Dev-Password!',
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.body.authenticated, true);

  // 5. Ensure event is RUNNING for test (start if NOT_STARTED)
  const stateBefore = await teamAgent.get('/api/competition/state');
  if (stateBefore.body.status === 'NOT_STARTED') {
    const startRes = await adminAgent.post('/api/admin/competition/start');
    assert.equal(startRes.status, 200);
    assert.equal(startRes.body.status, 'RUNNING');
  }

  // 6. Phase 01 accessible, no gradingRule leaked; Phase 02 locked
  const p1 = await teamAgent.get('/api/phases/the-incident');
  assert.equal(p1.status, 200);
  assert.equal(p1.body.phase.number, 1);
  for (const q of p1.body.phase.questions) {
    assert.equal('gradingRule' in q, false);
  }
  const p2Locked = await teamAgent.get('/api/phases/the-crime-scene');
  assert.equal(p2Locked.status, 403);

  // 7. Autosave draft on Phase 01
  const q1 = p1.body.phase.questions[0];
  const draftRes = await teamAgent.put('/api/phases/the-incident/draft').send({
    responses: { [q1.id]: { optionKey: 'opt_tess' } }, // deliberately wrong answer!
  });
  assert.equal(draftRes.status, 200);

  // 8. Submit Phase 01 with wrong answer -> neutral receipt only, Phase 02 unlocks!
  const idemKey = `test-idem-${Date.now()}`;
  const subRes = await teamAgent.post('/api/phases/the-incident/submit').send({ idempotencyKey: idemKey });
  assert.equal(subRes.status, 201);
  assert.ok(subRes.body.receiptCode);
  assert.equal('score' in subRes.body, false);
  assert.equal('awardedPoints' in subRes.body, false);
  assert.equal(subRes.body.nextPhaseSlug, 'the-crime-scene');

  // Idempotent retry returns same receipt
  const retryRes = await teamAgent.post('/api/phases/the-incident/submit').send({ idempotencyKey: idemKey });
  assert.equal(retryRes.status, 200);
  assert.equal(retryRes.body.receiptCode, subRes.body.receiptCode);

  // Phase 02 is now unlocked!
  const p2Unlocked = await teamAgent.get('/api/phases/the-crime-scene');
  assert.equal(p2Unlocked.status, 200);

  // Visual Data Lab endpoints work
  const chartRes = await teamAgent.get('/api/datasets/kepler452-q3-q7-q11-q15/chart?quarter=3');
  assert.equal(chartRes.status, 200);
  assert.equal(chartRes.body.totalUnfiltered, 18279);
  assert.ok(chartRes.body.points.length > 0);

  // Results endpoint is locked before reveal
  const resultsLocked = await teamAgent.get('/api/results');
  assert.equal(resultsLocked.status, 403);

  // Reset Cygnus Meridian & Event back to clean NOT_STARTED state for live browser QA
  await prisma.submissionAnswer.deleteMany({});
  await prisma.questionScore.deleteMany({});
  await prisma.phaseScore.deleteMany({});
  await prisma.submission.deleteMany({});
  await prisma.draftResponse.deleteMany({});
  await prisma.teamPhaseState.updateMany({
    where: { phase: { number: 1 } },
    data: { status: 'AVAILABLE', startedAt: null, submittedAt: null },
  });
  await prisma.teamPhaseState.updateMany({
    where: { phase: { number: { gt: 1 } } },
    data: { status: 'LOCKED', startedAt: null, submittedAt: null },
  });
  await prisma.competitionEvent.updateMany({
    data: { status: 'NOT_STARTED', startsAt: null, endsAt: null, finalRevealAt: null, startedBy: null },
  });
  await prisma.$disconnect();
});
