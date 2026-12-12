import { prisma } from '../lib/prisma.js';

export async function getSyncedEvent() {
  let ev = await prisma.competitionEvent.findFirst();
  if (!ev) {
    ev = await prisma.competitionEvent.create({
      data: {
        title: 'ASTRODETECTIVE — Observatory 07',
        status: 'NOT_STARTED',
        durationSeconds: 10800,
      },
    });
  }

  const now = new Date();
  if (ev.status === 'RUNNING' && ev.endsAt && now >= ev.endsAt) {
    ev = await prisma.competitionEvent.update({
      where: { id: ev.id },
      data: { status: 'ENDED' },
    });
  }

  let secondsRemaining = ev.durationSeconds;
  if (ev.status === 'RUNNING' && ev.endsAt) {
    secondsRemaining = Math.max(0, Math.floor((ev.endsAt.getTime() - now.getTime()) / 1000));
  } else if (ev.status === 'ENDED') {
    secondsRemaining = 0;
  }

  return {
    id: ev.id,
    title: ev.title,
    status: ev.status,
    startsAt: ev.startsAt ? ev.startsAt.toISOString() : null,
    endsAt: ev.endsAt ? ev.endsAt.toISOString() : null,
    durationSeconds: ev.durationSeconds,
    serverNow: now.toISOString(),
    secondsRemaining,
    finalRevealAt: ev.finalRevealAt ? ev.finalRevealAt.toISOString() : null,
    resultsRevealed: Boolean(ev.finalRevealAt),
  };
}

export async function logAudit({ actorId, actorRole, action, targetType, targetId, reason = null, metadata = null }) {
  return prisma.auditLog.create({
    data: {
      actorId,
      actorRole,
      action,
      targetType,
      targetId,
      reason,
      metadataJson: metadata ? JSON.stringify(metadata) : null,
    },
  });
}
