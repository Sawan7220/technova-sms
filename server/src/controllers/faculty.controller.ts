import { Request, Response } from 'express';
import prisma from '../prisma';
import { AuthRequest } from '../middleware/auth';

export const getAllFaculty = async (req: Request, res: Response): Promise<void> => {
  try {
    const faculty = await prisma.faculty.findMany({
      select: {
        id: true,
        employeeId: true,
        firstName: true,
        lastName: true,
        designation: true,
        dob: true,
        qualification: true,
        phone: true,
        profilePhoto: true,
        user: { select: { email: true } },
        department: { select: { id: true, name: true, code: true } }
      }
    });
    res.status(200).json({ success: true, data: faculty });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFacultyProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const faculty = await prisma.faculty.findUnique({
      where: { userId },
      include: {
        user: { select: { id: true, email: true, role: true } },
        department: true,
        subjects: true
      }
    });

    if (!faculty) {
      res.status(404).json({ success: false, message: 'Faculty profile not found' });
      return;
    }

    res.status(200).json({ success: true, data: faculty });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateFacultyProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { firstName, lastName, designation, dob, qualification, phone, profilePhoto } = req.body;

    const updated = await prisma.faculty.update({
      where: { userId },
      data: {
        ...(firstName !== undefined && { firstName }),
        ...(lastName !== undefined && { lastName }),
        ...(designation !== undefined && { designation }),
        ...(dob !== undefined && { dob: dob ? new Date(dob) : null }),
        ...(qualification !== undefined && { qualification }),
        ...(phone !== undefined && { phone }),
        ...(profilePhoto !== undefined && { profilePhoto }),
      },
      include: {
        user: { select: { id: true, email: true, role: true } },
        department: true,
        subjects: true
      }
    });

    res.status(200).json({ success: true, message: 'Profile updated successfully', data: updated });
  } catch (error) {
    console.error('Error updating faculty profile:', error);
    res.status(500).json({ success: false, message: 'Failed to update faculty profile' });
  }
};
