import { Request, Response } from 'express';
import prisma from '../prisma';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';

const projectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  techStack: z.array(z.string()),
  mentorId: z.string().uuid().optional().nullable(),
  startDate: z.string(),
  endDate: z.string().optional().nullable(),
  githubUrl: z.string().url().optional().nullable().or(z.literal('')),
  liveUrl: z.string().url().optional().nullable().or(z.literal('')),
});

export const createProject = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = projectSchema.parse(req.body);

    const project = await prisma.project.create({
      data: {
        ...data,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        githubUrl: data.githubUrl || null,
        liveUrl: data.liveUrl || null,
        members: req.user!.role === 'STUDENT' ? {
          create: {
            studentId: (await prisma.student.findUnique({ where: { userId: req.user!.userId } }))!.id,
            role: 'LEAD',
          }
        } : undefined
      },
      include: { members: true }
    });

    res.status(201).json({ success: true, data: project });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const getProjects = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = req.user!.role;
    let where: any = {};

    if (role === 'STUDENT') {
      const student = await prisma.student.findUnique({ where: { userId: req.user!.userId } });
      where = { members: { some: { studentId: student?.id } } };
    } else if (role === 'FACULTY') {
      const faculty = await prisma.faculty.findUnique({ where: { userId: req.user!.userId } });
      if (req.query.mentoredOnly === 'true') {
        where = { mentorId: faculty?.id };
      }
    }

    if (req.query.status) where.status = req.query.status;

    const projects = await prisma.project.findMany({
      where,
      include: {
        mentor: { select: { firstName: true, lastName: true } },
        members: { include: { student: { select: { firstName: true, lastName: true, rollNumber: true } } } },
        milestones: true,
      },
      orderBy: { createdAt: 'desc' }
    });

    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getProjectDetails = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: {
        mentor: { select: { firstName: true, lastName: true } },
        members: { include: { student: { select: { firstName: true, lastName: true, rollNumber: true, studentId: true } } } },
        milestones: { orderBy: { dueDate: 'asc' } },
        documents: { orderBy: { uploadedAt: 'desc' } },
        feedbacks: { 
          include: { faculty: { select: { firstName: true, lastName: true } } },
          orderBy: { createdAt: 'desc' }
        },
      }
    });

    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateProjectStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status, evaluation, marks } = z.object({
      status: z.enum(['PLANNING', 'IN_PROGRESS', 'COMPLETED', 'ON_HOLD']).optional(),
      evaluation: z.string().optional(),
      marks: z.number().min(0).max(100).optional(),
    }).parse(req.body);

    const project = await prisma.project.update({
      where: { id: req.params.id },
      data: { status, evaluation, marks }
    });

    res.status(200).json({ success: true, data: project });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Update failed' });
  }
};

export const addProjectMilestone = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, dueDate } = z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      dueDate: z.string(),
    }).parse(req.body);

    const milestone = await prisma.projectMilestone.create({
      data: {
        projectId: req.params.id,
        title,
        description,
        dueDate: new Date(dueDate),
      }
    });

    res.status(201).json({ success: true, data: milestone });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Failed to add milestone' });
  }
};

export const updateMilestoneStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = z.object({ status: z.string() }).parse(req.body);
    const milestone = await prisma.projectMilestone.update({
      where: { id: req.params.milestoneId },
      data: { status }
    });
    res.status(200).json({ success: true, data: milestone });
  } catch (error: any) {
    res.status(400).json({ success: false, message: 'Failed to update milestone' });
  }
};

export const addProjectFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.user!.role === 'STUDENT') {
      res.status(403).json({ success: false, message: 'Forbidden' });
      return;
    }

    const { feedback } = z.object({ feedback: z.string().min(1) }).parse(req.body);
    const faculty = await prisma.faculty.findUnique({ where: { userId: req.user!.userId } });

    const newFeedback = await prisma.projectFeedback.create({
      data: {
        projectId: req.params.id,
        facultyId: faculty!.id,
        feedback,
      },
      include: { faculty: { select: { firstName: true, lastName: true } } }
    });

    res.status(201).json({ success: true, data: newFeedback });
  } catch (error: any) {
    res.status(400).json({ success: false, message: 'Failed to add feedback' });
  }
};

export const addProjectMember = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { studentId, role } = z.object({
      studentId: z.string().uuid(),
      role: z.string().optional()
    }).parse(req.body);

    // Make sure student exists
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    const member = await prisma.projectMember.create({
      data: {
        projectId: req.params.id,
        studentId,
        role: role || 'MEMBER',
      },
      include: { student: { select: { firstName: true, lastName: true, rollNumber: true } } }
    });

    res.status(201).json({ success: true, data: member });
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(400).json({ success: false, message: 'Student is already a member' });
      return;
    }
    res.status(400).json({ success: false, message: 'Failed to add member' });
  }
};
