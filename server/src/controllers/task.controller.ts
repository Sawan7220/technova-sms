import { Request, Response } from 'express';
import prisma from '../prisma';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';
import { NotificationService } from '../services/notification.service';

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  assignedToId: z.string().uuid(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  startDate: z.string(),
  dueDate: z.string(),
});

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const data = taskSchema.parse(req.body);

    const task = await prisma.task.create({
      data: {
        ...data,
        startDate: new Date(data.startDate),
        dueDate: new Date(data.dueDate),
        assignedById: req.user!.userId,
      }
    });

    // Notify the assigned user
    await NotificationService.send({
      userId: task.assignedToId,
      title: 'New Task Assigned',
      message: `You have been assigned a new task: "${task.title}". Due on ${new Date(task.dueDate).toLocaleDateString()}.`,
      type: 'TASK'
    });

    res.status(201).json({ success: true, data: task });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = req.user!.role;
    const userId = req.user!.userId;
    
    // Students only see assigned tasks, Admins/Faculty see all or filtered
    const where: any = role === 'STUDENT' ? { assignedToId: userId } : {};

    if (req.query.assignedToId) where.assignedToId = req.query.assignedToId;
    if (req.query.status) where.status = req.query.status;

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignedTo: { select: { email: true, studentProfile: { select: { firstName: true, lastName: true } } } },
        assignedBy: { select: { email: true, role: true } }
      },
      orderBy: { dueDate: 'asc' }
    });

    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateTaskStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, completionPercentage, remarks } = z.object({
      status: z.enum(['PENDING', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE']).optional(),
      completionPercentage: z.number().int().min(0).max(100).optional(),
      remarks: z.string().optional()
    }).parse(req.body);

    const task = await prisma.task.update({
      where: { id },
      data: {
        status,
        completionPercentage,
        remarks
      }
    });

    res.status(200).json({ success: true, data: task });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Update failed' });
  }
};
