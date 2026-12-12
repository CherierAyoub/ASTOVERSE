import express from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import {
  ADMIN_COOKIE,
  TEAM_COOKIE,
  cookieOptions,
  generateToken,
  hashToken,
  requireAdminAuth,
  requireTeamAuth,
} from '../lib/auth.js';
import { logAudit } from '../services/competition.js';

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts. Please wait a moment.' },
});

// The private access code is the credential. The team name shown on the sign-in
// card is an optional second check: when supplied it must match the team that owns the code.
const teamLoginSchema = z.object({
  access_code: z.string().trim().min(1).max(128),
  team_name: z.string().trim().max(160).optional(),
});

async function handleTeamLogin(req, res, next) {
  try {
    const parsed = teamLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(401).json({ error: 'Invalid team name or access code.' });
    }

    const rawCode = parsed.data.access_code;
    const suppliedName = parsed.data.team_name;
    const teams = await prisma.team.findMany({
      include: { members: { orderBy: { orderIndex: 'asc' } } },
    });

    let matchedTeam = null;
    for (const t of teams) {
      const ok = await bcrypt.compare(rawCode, t.teamCodeHash);
      if (ok) {
        matchedTeam = t;
        break;
      }
    }

    const nameMismatch = Boolean(
      matchedTeam && suppliedName && matchedTeam.teamName.toLowerCase() !== suppliedName.toLowerCase(),
    );

    if (!matchedTeam || nameMismatch || matchedTeam.status !== 'ACTIVE' || matchedTeam.members.length !== 3) {
      await logAudit({
        actorId: 'anonymous',
        actorRole: 'GUEST',
        action: 'TEAM_LOGIN_FAILED',
        targetType: 'Team',
        targetId: matchedTeam?.id ?? 'unknown',
        metadata: { ip: req.ip },
      });
      // Generic response: never reveal whether a team or code exists.
      return res.status(401).json({ error: 'Invalid team name or access code.' });
    }

    // Rotate session: remove old expired sessions for this team
    await prisma.teamSession.deleteMany({
      where: { teamId: matchedTeam.id, expiresAt: { lt: new Date() } },
    });

    const token = generateToken();
    const tokenHash = hashToken(token);
    const maxAgeMs = 12 * 60 * 60 * 1000;
    await prisma.teamSession.create({
      data: {
        teamId: matchedTeam.id,
        tokenHash,
        expiresAt: new Date(Date.now() + maxAgeMs),
      },
    });

    await logAudit({
      actorId: matchedTeam.id,
      actorRole: 'TEAM',
      action: 'TEAM_LOGIN_SUCCESS',
      targetType: 'Team',
      targetId: matchedTeam.id,
    });

    res.cookie(TEAM_COOKIE, token, cookieOptions(maxAgeMs));
    return res.json({
      verified: true,
      team: {
        id: matchedTeam.id,
        name: matchedTeam.teamName,
        codeMask: matchedTeam.teamCodeMask,
        investigators: matchedTeam.members.map((m) => m.fullName),
      },
    });
  } catch (err) {
    next(err);
  }
}

router.post('/auth/team-login', loginLimiter, handleTeamLogin);
router.post('/access/verify', loginLimiter, handleTeamLogin);

router.post('/auth/logout', async (req, res, next) => {
  try {
    const raw = req.cookies?.[TEAM_COOKIE];
    if (raw) {
      await prisma.teamSession.deleteMany({ where: { tokenHash: hashToken(raw) } });
    }
    res.clearCookie(TEAM_COOKIE, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/auth/me', requireTeamAuth, (req, res) => {
  res.json({
    verified: true,
    team: {
      id: req.team.id,
      name: req.team.teamName,
      codeMask: req.team.teamCodeMask,
      investigators: req.team.members.map((m) => m.fullName),
    },
  });
});

// Organizer / Admin Authentication
const adminLoginSchema = z.object({
  username: z.string().trim().min(1).max(80),
  password: z.string().min(1).max(128),
});

router.post('/admin/login', loginLimiter, async (req, res, next) => {
  try {
    const parsed = adminLoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const admin = await prisma.adminUser.findUnique({
      where: { username: parsed.data.username },
    });

    if (!admin || !admin.isActive) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const ok = await bcrypt.compare(parsed.data.password, admin.passwordHash);
    if (!ok) {
      await logAudit({
        actorId: admin.id,
        actorRole: 'ADMIN',
        action: 'ADMIN_LOGIN_FAILED',
        targetType: 'AdminUser',
        targetId: admin.id,
      });
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = generateToken();
    const tokenHash = hashToken(token);
    const maxAgeMs = 12 * 60 * 60 * 1000;
    await prisma.adminSession.create({
      data: {
        adminId: admin.id,
        tokenHash,
        expiresAt: new Date(Date.now() + maxAgeMs),
      },
    });

    await logAudit({
      actorId: admin.id,
      actorRole: admin.role,
      action: 'ADMIN_LOGIN_SUCCESS',
      targetType: 'AdminUser',
      targetId: admin.id,
    });

    res.cookie(ADMIN_COOKIE, token, cookieOptions(maxAgeMs));
    res.json({
      authenticated: true,
      admin: { id: admin.id, username: admin.username, email: admin.email, role: admin.role },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/logout', async (req, res, next) => {
  try {
    const raw = req.cookies?.[ADMIN_COOKIE];
    if (raw) {
      await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(raw) } });
    }
    res.clearCookie(ADMIN_COOKIE, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/admin/me', requireAdminAuth, (req, res) => {
  res.json({
    authenticated: true,
    admin: {
      id: req.admin.id,
      username: req.admin.username,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
});

export default router;
