import crypto from 'node:crypto';
import { prisma } from './prisma.js';

export const TEAM_COOKIE = 'astro_team_session';
export const ADMIN_COOKIE = 'astro_admin_session';

export function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function cookieOptions(maxAgeMs) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}

export async function requireTeamAuth(req, res, next) {
  try {
    const raw = req.cookies?.[TEAM_COOKIE];
    if (!raw) return res.status(401).json({ error: 'Authentication required' });

    const tokenHash = hashToken(raw);
    const session = await prisma.teamSession.findUnique({
      where: { tokenHash },
      include: {
        team: {
          include: {
            members: { orderBy: { orderIndex: 'asc' } },
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date()) {
      if (session) await prisma.teamSession.delete({ where: { id: session.id } }).catch(() => {});
      return res.status(401).json({ error: 'Session expired' });
    }

    if (session.team.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Team account is inactive' });
    }

    if (session.team.members.length !== 3) {
      return res.status(403).json({ error: 'Team roster must contain exactly 3 members' });
    }

    req.team = session.team;
    req.teamSession = session;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAdminAuth(req, res, next) {
  try {
    const raw = req.cookies?.[ADMIN_COOKIE];
    if (!raw) return res.status(401).json({ error: 'Organizer authentication required' });

    const tokenHash = hashToken(raw);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: { admin: true },
    });

    if (!session || session.expiresAt < new Date() || !session.admin.isActive) {
      if (session) await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
      return res.status(401).json({ error: 'Organizer session expired' });
    }

    req.admin = session.admin;
    req.adminSession = session;
    next();
  } catch (err) {
    next(err);
  }
}
