import { Request, Response } from 'express';
import * as argon2 from 'argon2';
import * as bcrypt from 'bcrypt';
import prisma from '../prisma';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { loginSchema, registerSchema } from '../validators/auth.validator';
import { AuthRequest } from '../middleware/auth';
import { sendOtpEmail } from '../utils/email';

// In-memory OTP store for demo (in production use Redis/DB)
const otpStore = new Map<string, { otp: string; expires: number }>();

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const identifier = email.trim();

    // Lookup user by email (case-insensitive)
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { email: identifier.toLowerCase() },
        ]
      }
    });

    if (!user || !user.isActive) {
      console.warn(`[AUTH] User not found or inactive: ${identifier}`);
      res.status(401).json({ success: false, message: 'Invalid credentials or inactive account' });
      return;
    }

    console.log(`[AUTH] Login attempt for: ${email}`);
    console.log(`[AUTH] Hash prefix: ${user.password.slice(0, 10)}`);

    let isValid = false;
    try {
      if (user.password.startsWith('$argon2')) {
        isValid = await argon2.verify(user.password, password);
      } else if (user.password.startsWith('$2')) {
        isValid = await bcrypt.compare(password, user.password);
      } else {
        isValid = user.password === password;
      }
    } catch (verifyErr) {
      console.error('[AUTH] Verify error:', verifyErr);
      isValid = false;
    }

    if (!isValid) {
      console.warn(`[AUTH] Password verification failed for: ${email}`);
      res.status(401).json({ success: false, message: 'Invalid credentials' });
      return;
    }

    const payload = { userId: user.id, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const populatedUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        role: true,
        studentProfile: {
          include: { department: true, course: true }
        },
        facultyProfile: {
          include: { department: true, subjects: true }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        user: populatedUser
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(400).json({ success: false, message: error.message || error.errors || 'Login failed' });
  }
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, role } = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      res.status(409).json({ success: false, message: 'Email already exists' });
      return;
    }

    const hashedPassword = await argon2.hash(password);
    
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: role || 'STUDENT',
      },
      select: { id: true, email: true, role: true, createdAt: true }
    });

    res.status(201).json({ success: true, message: 'User registered successfully', data: user });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Registration failed' });
  }
};

export const logout = (req: Request, res: Response): void => {
  res.clearCookie('refreshToken');
  res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const refreshToken = (req: Request, res: Response): void => {
  const token = req.cookies.refreshToken;
  
  if (!token) {
    res.status(401).json({ success: false, message: 'No refresh token provided' });
    return;
  }

  const decoded = verifyRefreshToken(token);
  if (!decoded) {
    res.status(403).json({ success: false, message: 'Invalid refresh token' });
    return;
  }

  const payload = { userId: decoded.userId, role: decoded.role };
  const accessToken = generateAccessToken(payload);

  res.status(200).json({ success: true, data: { accessToken } });
};

export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { 
        id: true, 
        email: true, 
        role: true, 
        studentProfile: {
          include: {
            department: true,
            course: true
          }
        }, 
        facultyProfile: {
          include: {
            department: true,
            subjects: true
          }
        } 
      }
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400).json({ success: false, message: 'Email is required' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't reveal if email exists or not for security
      res.status(200).json({ success: true, message: 'If this email exists, an OTP has been sent.' });
      return;
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 10 * 60 * 1000; // 10 minutes
    otpStore.set(email, { otp, expires });

    const isEmailConfigured = !!process.env.GMAIL_USER && !!process.env.GMAIL_APP_PASSWORD;

    if (isEmailConfigured) {
      // ✅ REAL MODE: Send actual email via Gmail SMTP
      try {
        await sendOtpEmail(email, otp);
        console.log(`[FORGOT PASSWORD] OTP email sent to: ${email}`);
        res.status(200).json({
          success: true,
          message: `OTP sent to ${email}. Please check your inbox (and spam folder).`,
          mode: 'email'
        });
      } catch (emailErr: any) {
        console.error('[FORGOT PASSWORD] Email send failed:', emailErr.message);
        // Fallback to demo if email fails
        res.status(200).json({
          success: true,
          message: 'Email sending failed. Demo OTP provided below.',
          demoOtp: otp,
          mode: 'demo',
          emailError: emailErr.message
        });
      }
    } else {
      // 🔵 DEMO MODE: Return OTP directly (no email configured)
      console.log(`[FORGOT PASSWORD] DEMO MODE - OTP for ${email}: ${otp}`);
      res.status(200).json({
        success: true,
        message: 'OTP sent successfully (Demo Mode)',
        demoOtp: otp,
        mode: 'demo'
      });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      res.status(400).json({ success: false, message: 'Email, OTP, and new password are required' });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
      return;
    }

    const stored = otpStore.get(email);
    if (!stored) {
      res.status(400).json({ success: false, message: 'OTP not found. Please request a new one.' });
      return;
    }

    if (Date.now() > stored.expires) {
      otpStore.delete(email);
      res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
      return;
    }

    if (stored.otp !== otp) {
      res.status(400).json({ success: false, message: 'Invalid OTP. Please try again.' });
      return;
    }

    // OTP verified — update password
    const hashedPassword = await argon2.hash(newPassword);
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword }
    });

    otpStore.delete(email);

    res.status(200).json({ success: true, message: 'Password reset successfully! You can now log in.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
