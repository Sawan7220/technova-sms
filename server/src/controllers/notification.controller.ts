import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';

export const getMyNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'desc' },
      take: 50 // Limit to latest 50
    });
    res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    await prisma.notification.update({
      where: { id, userId: req.user!.userId },
      data: { isRead: true }
    });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to mark as read' });
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.userId, isRead: false },
      data: { isRead: true }
    });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to mark all as read' });
  }
};

import { NotificationService } from '../services/notification.service';

export const sendNotification = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, message, targetRole } = req.body;
    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;
    
    if (targetRole === 'ALL') {
      // Send to all active users
      const users = await prisma.user.findMany({ where: { isActive: true } });
      const notifications = users.map(u => ({ userId: u.id, title, message, type: 'ANNOUNCEMENT', attachmentUrl }));
      await prisma.notification.createMany({ data: notifications });
    } else {
      const users = await prisma.user.findMany({ where: { role: targetRole, isActive: true } });
      const notifications = users.map(u => ({ userId: u.id, title, message, type: 'ANNOUNCEMENT', attachmentUrl }));
      await prisma.notification.createMany({ data: notifications });
    }
    
    res.status(200).json({ success: true, message: 'Notification broadcasted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to send notification' });
  }
};
