import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';

export const uploadDocument = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const studentProfile = await prisma.student.findUnique({ where: { userId: req.user!.userId } });
    if (!studentProfile) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: 'File is required' });
      return;
    }

    const document = await prisma.document.create({
      data: {
        name: req.body.name,
        type: req.body.type,
        fileUrl: `/uploads/${req.file.filename}`,
        studentId: studentProfile.id
      }
    });

    res.status(201).json({ success: true, data: document });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getDocuments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    let whereClause = {};

    if (req.user!.role === 'STUDENT') {
      const studentProfile = await prisma.student.findUnique({ where: { userId: req.user!.userId } });
      if (studentProfile) {
        whereClause = { studentId: studentProfile.id };
      }
    }

    const documents = await prisma.document.findMany({
      where: whereClause,
      include: {
        student: { select: { firstName: true, lastName: true, rollNumber: true } }
      },
      orderBy: { uploadedAt: 'desc' }
    });

    res.status(200).json({ success: true, data: documents });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateVerificationStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const document = await prisma.document.update({
      where: { id },
      data: { verificationStatus: status }
    });

    res.status(200).json({ success: true, data: document });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update document status' });
  }
};
