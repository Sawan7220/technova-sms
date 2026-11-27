import { Request, Response } from 'express';
import prisma from '../prisma';

// ---------------------------------------------------------
// FEE CATEGORIES
// ---------------------------------------------------------
export const getFeeCategories = async (req: Request, res: Response): Promise<void> => {
  try {
    const categories = await prisma.feeCategory.findMany({ orderBy: { name: 'asc' } });
    res.status(200).json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createFeeCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    const existing = await prisma.feeCategory.findUnique({ where: { name } });
    if (existing) {
      res.status(400).json({ success: false, message: 'Fee category with this name already exists' });
      return;
    }
    const category = await prisma.feeCategory.create({ data: { name, description } });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ---------------------------------------------------------
// FEE STRUCTURES
// ---------------------------------------------------------
export const getFeeStructures = async (req: Request, res: Response): Promise<void> => {
  try {
    const structures = await prisma.feeStructure.findMany({
      include: {
        feeItems: { include: { category: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: structures });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createFeeStructure = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, academicYear, semester, courseId, departmentId, studentCategory, feeType, feeItems } = req.body;
    
    const structure = await prisma.feeStructure.create({
      data: {
        name,
        academicYear,
        semester: parseInt(semester),
        courseId,
        departmentId,
        studentCategory,
        feeType,
        feeItems: {
          create: feeItems.map((item: any) => ({
            categoryId: item.categoryId,
            amount: parseFloat(item.amount),
            description: item.description
          }))
        }
      },
      include: { feeItems: { include: { category: true } } }
    });

    res.status(201).json({ success: true, data: structure });
  } catch (error) {
    console.error('Error creating fee structure:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const editFeeStructure = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { name, academicYear, semester, courseId, departmentId, studentCategory, feeType, feeItems } = req.body;

    // Delete existing fee items first
    await prisma.feeItem.deleteMany({ where: { feeStructureId: id } });

    // Update structure and create new items
    const structure = await prisma.feeStructure.update({
      where: { id },
      data: {
        name,
        academicYear,
        semester: parseInt(semester),
        courseId,
        departmentId,
        studentCategory,
        feeType,
        feeItems: {
          create: feeItems.map((item: any) => ({
            categoryId: item.categoryId,
            amount: parseFloat(item.amount),
            description: item.description
          }))
        }
      },
      include: { feeItems: { include: { category: true } } }
    });

    res.status(200).json({ success: true, data: structure });
  } catch (error) {
    console.error('Error editing fee structure:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const toggleFeeStructureStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const structure = await prisma.feeStructure.findUnique({ where: { id } });
    if (!structure) {
      res.status(404).json({ success: false, message: 'Structure not found' });
      return;
    }

    const updated = await prisma.feeStructure.update({
      where: { id },
      data: { isActive: !structure.isActive },
      include: { feeItems: { include: { category: true } } }
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Error toggling structure status:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const duplicateFeeStructure = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { academicYear } = req.body; // allow changing academic year on duplicate

    const existing = await prisma.feeStructure.findUnique({
      where: { id },
      include: { feeItems: true }
    });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Structure not found' });
      return;
    }

    const structure = await prisma.feeStructure.create({
      data: {
        name: `${existing.name} (Copy)`,
        academicYear: academicYear || existing.academicYear,
        semester: existing.semester,
        courseId: existing.courseId,
        departmentId: existing.departmentId,
        studentCategory: existing.studentCategory,
        feeType: existing.feeType,
        isActive: true,
        feeItems: {
          create: existing.feeItems.map((item: any) => ({
            categoryId: item.categoryId,
            amount: item.amount,
            description: item.description
          }))
        }
      },
      include: { feeItems: { include: { category: true } } }
    });

    res.status(201).json({ success: true, data: structure });
  } catch (error) {
    console.error('Error duplicating fee structure:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// ---------------------------------------------------------
// STUDENT FEES
// ---------------------------------------------------------
export const getStudentFees = async (req: Request, res: Response): Promise<void> => {
  try {
    const fees = await prisma.studentFee.findMany({
      include: {
        student: { select: { rollNumber: true, firstName: true, lastName: true, user: { select: { email: true } } } }
      },
      orderBy: { dueDate: 'asc' }
    });
    res.status(200).json({ success: true, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getMyFees = async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    const student = await prisma.student.findUnique({ where: { userId } });
    
    if (!student) {
      res.status(404).json({ success: false, message: 'Student profile not found' });
      return;
    }

    const fees = await prisma.studentFee.findMany({
      where: { studentId: student.id },
      include: { payments: { orderBy: { createdAt: 'desc' } } },
      orderBy: { dueDate: 'asc' }
    });
    
    res.status(200).json({ success: true, data: fees });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const assignFeeToStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { studentId, academicYear, semester, totalAmount, dueDate, discount = 0, scholarship = 0 } = req.body;
    
    const pendingAmount = totalAmount - discount - scholarship;

    const fee = await prisma.studentFee.create({
      data: {
        studentId,
        academicYear,
        semester: parseInt(semester),
        totalAmount: parseFloat(totalAmount),
        discount: parseFloat(discount),
        scholarship: parseFloat(scholarship),
        pendingAmount,
        dueDate: new Date(dueDate),
        status: pendingAmount <= 0 ? 'PAID' : 'UNPAID'
      }
    });

    // Notify Student
    const student = await prisma.student.findUnique({ where: { id: studentId }});
    if (student) {
      await prisma.notification.create({
        data: {
          userId: student.userId,
          title: 'New Fee Assigned',
          message: `A new fee of ₹${pendingAmount} has been assigned for Semester ${semester}. Due Date: ${new Date(dueDate).toDateString()}.`,
          type: 'FEE_ALERT'
        }
      });
    }

    res.status(201).json({ success: true, data: fee });
  } catch (error) {
    console.error('Error assigning fee:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
