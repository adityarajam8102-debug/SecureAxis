import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { authenticator } from 'otplib';
import qrcode from 'qrcode';
import prisma from '../lib/db';
import { registerSchema, loginSchema, verifyEmailSchema, resetPasswordSchema } from '../validators/auth.validator';
import { Role } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'SuperSecureJWTSecretPhrase2026!';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'SuperSecureJWTRefreshSecretPhrase2026!';

const generateAccessToken = (user: { id: string; email: string; role: Role }) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '15m' }
  );
};

const generateRefreshToken = (user: { id: string; email: string }) => {
  return jwt.sign(
    { id: user.id, email: user.email },
    JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
};

export const register = async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const { email, password, name } = parsed.data;

    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'Email callsign already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verifyToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit code

    // Transaction to create User and Profile
    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          passwordHash,
          name,
          emailVerifyToken: verifyToken,
          profile: {
            create: {
              xp: 0,
              level: 1,
              coins: 50 // initial coins
            }
          }
        },
        include: {
          profile: true
        }
      });
      return user;
    });

    const accessToken = generateAccessToken(newUser);

    // Write audit log
    await prisma.auditLog.create({
      data: {
        userId: newUser.id,
        action: 'USER_REGISTERED',
        ipAddress: req.ip || '127.0.0.1'
      }
    });

    return res.status(201).json({
      message: 'Account initialized. Verify email to proceed.',
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role
      },
      accessToken,
      mockVerifyToken: verifyToken // Return token for mock client testing
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const { email, token } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerifyToken !== token) {
      return res.status(400).json({ error: 'Invalid verification parameters or code token' });
    }

    await prisma.$transaction(async (tx) => {
      // Confirm email verification
      await tx.user.update({
        where: { id: user.id },
        data: {
          isEmailVerified: true,
          emailVerifyToken: null
        }
      });

      // Update XP for registration verification completion (+100 XP)
      await tx.userProfile.update({
        where: { userId: user.id },
        data: {
          xp: { increment: 100 },
          badges: {
            create: {
              badge: {
                connectOrCreate: {
                  where: { name: 'First Login' },
                  create: {
                    name: 'First Login',
                    description: 'Verify your core SecureAxis agent credentials.',
                    iconUrl: '/badges/first_login.png'
                  }
                }
              }
            }
          }
        }
      });
    });

    return res.status(200).json({ message: 'Core credentials verified. Secure tunnel active.' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid agent credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid agent credentials' });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({ error: 'Email verification required before first session start' });
    }

    // Check if MFA is active
    if (user.mfaEnabled) {
      return res.status(200).json({ mfaRequired: true, userId: user.id });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save User session in database
    await prisma.userSession.create({
      data: {
        userId: user.id,
        refreshToken,
        userAgent: req.headers['user-agent'] || 'unknown',
        ipAddress: req.ip || '127.0.0.1',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      }
    });

    // Record dynamic device active state
    await prisma.device.create({
      data: {
        userId: user.id,
        deviceType: req.headers['user-agent'] || 'unknown',
        ipAddress: req.ip || '127.0.0.1'
      }
    });

    // Send HTTP-Only Cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Write audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_LOGIN',
        ipAddress: req.ip || '127.0.0.1'
      }
    });

    return res.status(200).json({
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        xp: user.profile?.xp || 0,
        level: user.profile?.level || 1,
        coins: user.profile?.coins || 0
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const logout = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken) {
      // Invalidate session in DB
      await prisma.userSession.deleteMany({ where: { refreshToken } });
    }

    res.clearCookie('refreshToken');
    return res.status(200).json({ message: 'Logged out. Secure tunnel destroyed.' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const refresh = async (req: Request, res: Response) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({ error: 'Refresh token missing' });
    }

    const session = await prisma.userSession.findUnique({
      where: { refreshToken: token },
      include: { user: true }
    });

    if (!session || session.expiresAt < new Date()) {
      return res.status(403).json({ error: 'Invalid or expired refresh session' });
    }

    try {
      jwt.verify(token, JWT_REFRESH_SECRET);
    } catch {
      return res.status(403).json({ error: 'Refresh signature verification failed' });
    }

    const accessToken = generateAccessToken(session.user);
    return res.status(200).json({ accessToken });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const forgotPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email parameter required' });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Avoid user enumeration: return mock success status
      return res.status(200).json({ message: 'If email matches, recovery instructions have been dispatched.' });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiry: resetExpiry
      }
    });

    return res.status(200).json({
      message: 'Recovery instructions dispatched.',
      mockResetToken: resetToken // Expose for testing/mock client uses
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req: Request, res: Response) => {
  try {
    const parsed = resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors[0].message });
    }

    const { token, password } = parsed.data;

    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() }
      }
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token parameters' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null
      }
    });

    return res.status(200).json({ message: 'Agent credentials updated. Try logging in.' });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

// MFA TOTP Handlers
export const enableMfa = async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const secret = authenticator.generateSecret();
    const otpauthUrl = authenticator.keyuri(req.user.email, 'SecureAxis', secret);
    const qrCodeDataUrl = await qrcode.toDataURL(otpauthUrl);

    await prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: secret }
    });

    return res.status(200).json({
      secret,
      qrCode: qrCodeDataUrl
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const verifyMfa = async (req: Request, res: Response) => {
  try {
    const { userId, code } = req.body;
    if (!userId || !code) return res.status(400).json({ error: 'User ID and code token required' });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true }
    });
    if (!user || !user.mfaSecret) {
      return res.status(400).json({ error: 'MFA setup missing for this account' });
    }

    const isValid = authenticator.verify({ token: code, secret: user.mfaSecret });
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid MFA verification token code' });
    }

    if (!user.mfaEnabled) {
      await prisma.user.update({
        where: { id: userId },
        data: { mfaEnabled: true }
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save session in database
    await prisma.userSession.create({
      data: {
        userId: user.id,
        refreshToken,
        userAgent: req.headers['user-agent'] || 'unknown',
        ipAddress: req.ip || '127.0.0.1',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        xp: user.profile?.xp || 0,
        level: user.profile?.level || 1,
        coins: user.profile?.coins || 0
      }
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};
