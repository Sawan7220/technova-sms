import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';
import { NotificationService } from '../services/notification.service';

export const createInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentProfile = await prisma.student.findUnique({ where: { userId: req.user!.userId } });
    if (!studentProfile) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const offerLetterUrl = req.file ? `/uploads/${req.file.filename}` : null;
    
    const internship = await prisma.internship.create({
      data: {
        ...req.body,
        studentId: studentProfile.id,
        startDate: new Date(req.body.startDate),
        endDate: req.body.endDate ? new Date(req.body.endDate) : null,
        offerLetterUrl
      }
    });
    res.status(201).json({ success: true, data: internship });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid data' });
  }
};

export const getInternships = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let whereClause = {};

    // If user is a student, only return their internships
    if (req.user!.role === 'STUDENT') {
      const studentProfile = await prisma.student.findUnique({ where: { userId: req.user!.userId } });
      if (studentProfile) {
        whereClause = { studentId: studentProfile.id };
      }
    }

    const internships = await prisma.internship.findMany({
      where: whereClause,
      include: { student: { select: { firstName: true, lastName: true, rollNumber: true, department: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: internships });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateInternship = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    
    if (req.file) {
      // If uploading completion certificate
      updateData.completionCertificateUrl = `/uploads/${req.file.filename}`;
    }

    if (updateData.startDate) updateData.startDate = new Date(updateData.startDate);
    if (updateData.endDate) updateData.endDate = new Date(updateData.endDate);

    const internship = await prisma.internship.update({
      where: { id },
      data: updateData,
      include: { student: true }
    });

    if (updateData.status) {
      await NotificationService.sendToRole(
        'ADMIN',
        'Internship Status Updated',
        `${internship.student.firstName} ${internship.student.lastName} updated internship status to ${updateData.status}`,
        'INTERNSHIP'
      );
    }

    res.status(200).json({ success: true, data: internship });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update internship' });
  }
};
