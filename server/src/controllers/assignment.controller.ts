import { Request, Response } from 'express';
import prisma from '../prisma';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';
import { NotificationService } from '../services/notification.service';

const assignmentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  subjectId: z.string().uuid(),
  deadline: z.string(),
  maxMarks: z.coerce.number().int().positive(),
});

export const createAssignment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = assignmentSchema.parse(req.body);
    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const assignment = await prisma.assignment.create({
      data: {
        ...data,
        deadline: new Date(data.deadline),
        attachmentUrl
      }
    });
    
    // Notification Hook
    await NotificationService.sendToAllStudents(
      'New Assignment', 
      `A new assignment "${assignment.title}" has been added.`, 
      'ASSIGNMENT'
    );

    res.status(201).json({ success: true, data: assignment });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Failed to create assignment' });
  }
};

export const getAssignments = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subjectId } = req.query;
    const where = subjectId ? { subjectId: subjectId as string } : {};

    let includeConfig: any = { 
      subject: { select: { name: true, code: true } } 
    };

    if (req.user?.role === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: req.user.userId } });
      if (student) {
        includeConfig.submissions = {
          where: { studentId: student.id }
        };
      }
    }

    const assignments = await prisma.assignment.findMany({
      where,
      include: includeConfig,
      orderBy: { deadline: 'asc' }
    });

    res.status(200).json({ success: true, data: assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const submitAssignment = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id: assignmentId } = req.params;
    const studentProfile = await prisma.student.findUnique({ where: { userId: req.user!.userId } });

    if (!studentProfile) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;
    if (!fileUrl) {
      res.status(400).json({ success: false, message: 'Submission file is required' });
      return;
    }

    const assignment = await prisma.assignment.findUnique({ where: { id: assignmentId } });
    if (!assignment) {
      res.status(404).json({ success: false, message: 'Assignment not found' });
      return;
    }

    const status = new Date() > assignment.deadline ? 'LATE' : 'SUBMITTED';

    const submission = await prisma.assignmentSubmission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId: studentProfile.id
        }
      },
      update: {
        fileUrl,
        status,
        submittedAt: new Date(),
      },
      create: {
        assignmentId,
        studentId: studentProfile.id,
        fileUrl,
        status,
        submittedAt: new Date(),
      }
    });

    res.status(200).json({ success: true, message: 'Assignment submitted', data: submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const evaluateSubmission = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { submissionId } = req.params;
    const { marks, feedback } = z.object({
      marks: z.number().int().min(0),
      feedback: z.string().optional()
    }).parse(req.body);

    const submission = await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        marks,
        feedback,
        status: 'EVALUATED'
      }
    });

    res.status(200).json({ success: true, data: submission });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Evaluation failed' });
  }
};

export const getSubmissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id: assignmentId } = req.params;
    const submissions = await prisma.assignmentSubmission.findMany({
      where: { assignmentId },
      include: {
        student: {
          select: {
            id: true,
            studentId: true,
            firstName: true,
            lastName: true,
            profilePhoto: true,
            user: { select: { email: true } }
          }
        }
      },
      orderBy: { submittedAt: 'desc' }
    });
    res.status(200).json({ success: true, data: submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
