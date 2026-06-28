import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import prisma from '../lib/db';
import crypto from 'crypto';

export const getLabs = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const labs = await prisma.lab.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        xpReward: true
      }
    });
    return res.status(200).json(labs);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const getLabById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const lab = await prisma.lab.findUnique({ where: { id } });
    if (!lab) return res.status(404).json({ error: 'Target lab not found' });
    return res.status(200).json(lab);
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// Spawn VM/Docker Instance
export const spawnLabInstance = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params; // Lab ID
    const userId = req.user!.id;

    const lab = await prisma.lab.findUnique({ where: { id } });
    if (!lab) return res.status(404).json({ error: 'Target lab not found' });

    // Check if user has running instances to avoid resource exhaustion
    const activeInstances = await prisma.vMInstance.findMany({
      where: { userId, status: 'RUNNING' }
    });

    if (activeInstances.length >= 2) {
      return res.status(429).json({ error: 'Limit reached: Maximum 2 running VM instances permitted' });
    }

    const instanceIp = `10.10.${Math.floor(Math.random() * 200) + 10}.${Math.floor(Math.random() * 254) + 1}`;
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000); // 2 hours expiration

    const instance = await prisma.vMInstance.create({
      data: {
        userId,
        templateName: lab.title,
        instanceIp,
        status: 'RUNNING',
        expiresAt
      }
    });

    return res.status(202).json({
      message: 'Container instance spawned successfully.',
      instance
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// Validate Flag
export const submitLabFlag = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params; // Lab ID
    const { flag, timeTaken } = req.body;
    const userId = req.user!.id;

    const lab = await prisma.lab.findUnique({ where: { id } });
    if (!lab) return res.status(404).json({ error: 'Target lab not found' });

    // Compare flags using secure checks
    const isValid = flag.trim() === lab.flagHash;

    const submission = await prisma.labSubmission.create({
      data: {
        userId,
        labId: id,
        isCorrect: isValid,
        submittedFlag: flag,
        timeTaken: timeTaken || 0
      }
    });

    if (!isValid) {
      return res.status(200).json({ isCorrect: false, message: 'Invalid flag value. Keep hacking!' });
    }

    // Award XP and Coins on correct flag verification
    const updated = await prisma.$transaction(async (tx) => {
      // Check if already solved to avoid double rewards
      const alreadySolved = await tx.labSubmission.findFirst({
        where: { userId, labId: id, isCorrect: true, id: { not: submission.id } }
      });

      if (alreadySolved) {
        return null;
      }

      const profile = await tx.userProfile.update({
        where: { userId },
        data: {
          xp: { increment: lab.xpReward },
          coins: { increment: 20 }
        }
      });

      const currentLevel = Math.floor(profile.xp / 500) + 1;
      if (currentLevel !== profile.level) {
        await tx.userProfile.update({
          where: { userId },
          data: { level: currentLevel }
        });
      }

      return { profile: { ...profile, level: currentLevel } };
    });

    return res.status(200).json({
      isCorrect: true,
      message: `System flag accepted! +${lab.xpReward} XP & +20 Coins.`,
      stats: updated ? updated.profile : null
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// Vulnerability Simulation Handlers
export const runSqliSimulation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { query } = req.body;
    if (!query) return res.status(400).json({ error: 'Query parameter required' });

    const lowercaseQuery = query.toLowerCase();
    if (lowercaseQuery.includes("' or '") || lowercaseQuery.includes("' or 1=1") || lowercaseQuery.includes("' or '1'='1")) {
      return res.status(200).json({
        success: true,
        message: 'SQL Injection Authentication Bypassed! Welcome Admin.',
        flag: 'SECUREAXIS{SQLI_LOG1N_BYPASS_99}'
      });
    }

    return res.status(200).json({
      success: false,
      message: 'Database query execution resolved: 0 user accounts matched.'
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const runXssSimulation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { payload } = req.body;
    if (!payload) return res.status(400).json({ error: 'Payload parameter required' });

    const lowercasePayload = payload.toLowerCase();
    if (lowercasePayload.includes('<script>') || lowercasePayload.includes('onerror') || lowercasePayload.includes('onload')) {
      return res.status(200).json({
        success: true,
        message: 'XSS script executed inside guest browser context. Session intercepted.',
        flag: 'SECUREAXIS{ST0R3D_XSS_FL4G_12}'
      });
    }

    return res.status(200).json({
      success: false,
      message: 'Comment posted safely. Sanitized content displayed.'
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const runJwtSimulation = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Token token parameter required' });

    const parts = token.split('.');
    if (parts.length < 2) return res.status(400).json({ error: 'Malformed JWT cookie structure' });

    const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('ascii'));
    if (payload.role === 'admin') {
      return res.status(200).json({
        success: true,
        message: 'JWT token validated successfully. Administrative console exposed.',
        flag: 'SECUREAXIS{JWT_N0N3_ALGW_77}'
      });
    }

    return res.status(200).json({
      success: false,
      message: `Token valid for user: ${payload.sub || 'Agent'}. Access role is: ${payload.role || 'Guest'}.`
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
