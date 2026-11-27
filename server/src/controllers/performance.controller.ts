import { Request, Response } from 'express';
import prisma from '../prisma';
import { NotificationService } from '../services/notification.service';

export const getPerformance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId } = req.params;
    const records = await prisma.performance.findMany({
      where: { studentId },
      orderBy: { semester: 'asc' }
    });
    res.status(200).json({ success: true, data: records });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getWeights = async (req: Request, res: Response): Promise<void> => {
  try {
    let weights = await prisma.performanceWeighting.findFirst();
    if (!weights) {
      weights = await prisma.performanceWeighting.create({ data: {} });
    }
    res.status(200).json({ success: true, data: weights });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateWeights = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.body;
    let weights = await prisma.performanceWeighting.findFirst();
    
    if (weights) {
      weights = await prisma.performanceWeighting.update({
        where: { id: weights.id },
        data
      });
    } else {
      weights = await prisma.performanceWeighting.create({ data });
    }
    
    res.status(200).json({ success: true, data: weights });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid data' });
  }
};

export const addPerformance = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = req.body;
    
    let weightsData = await prisma.performanceWeighting.findFirst();
    if (!weightsData) {
      weightsData = await prisma.performanceWeighting.create({ data: {} });
    }

    const maxMarks = 100; // assuming each out of 100
    
    // Performance calculation logic
    // we use weights which are out of 100 as percentages (e.g., 30 for 30%)
    const attendanceVal = data.attendanceMarks || 0;
    const assignmentVal = data.assignmentMarks || 0;
    const internalVal = data.internalMarks || 0;
    const projectVal = data.projectMarks || 0;
    const practicalVal = data.practicalMarks || 0;
    const examVal = data.examMarks || 0;

    const overall = 
      (attendanceVal * (weightsData.attendanceWeight / 100)) +
      (assignmentVal * (weightsData.assignmentWeight / 100)) +
      (internalVal * (weightsData.internalWeight / 100)) +
      (projectVal * (weightsData.projectWeight / 100)) +
      (practicalVal * (weightsData.practicalWeight / 100)) +
      (examVal * (weightsData.examWeight / 100));

    const performance = await prisma.performance.upsert({
      where: {
        studentId_semester: {
          studentId: data.studentId,
          semester: data.semester
        }
      },
      update: {
        ...data,
        overallPercentage: overall,
        gpa: overall / 10
      },
      create: {
        ...data,
        overallPercentage: overall,
        gpa: overall / 10
      }
    });

    // Notify the student
    await NotificationService.send({
      userId: (await prisma.student.findUnique({ where: { id: data.studentId } }))?.userId || '',
      title: 'Marks Published / Updated',
      message: `Your performance marks for Semester ${data.semester} have been updated.`,
      type: 'PERFORMANCE'
    });

    res.status(201).json({ success: true, data: performance });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid data' });
  }
};
