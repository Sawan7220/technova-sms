import { Request, Response } from 'express';
import prisma from '../prisma';
import { z } from 'zod';
import { AuthRequest } from '../middleware/auth';

const bulkAttendanceSchema = z.object({
  subjectId: z.string().uuid(),
  date: z.string(),
  records: z.array(
    z.object({
      studentId: z.string().uuid(),
      status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'LEAVE']),
      remarks: z.string().optional()
    })
  )
});

export const markBulkAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { subjectId, date, records } = bulkAttendanceSchema.parse(req.body);
    const attendanceDate = new Date(date);

    // Using transaction for bulk upsert
    const results = await prisma.$transaction(
      records.map((record) =>
        prisma.attendance.upsert({
          where: {
            studentId_subjectId_date: {
              studentId: record.studentId,
              subjectId,
              date: attendanceDate
            }
          },
          update: {
            status: record.status,
            remarks: record.remarks
          },
          create: {
            studentId: record.studentId,
            subjectId,
            date: attendanceDate,
            status: record.status,
            remarks: record.remarks
          }
        })
      )
    );

    res.status(200).json({ success: true, message: 'Attendance marked successfully', data: results });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Failed to mark attendance' });
  }
};

export const getAttendanceBySubjectAndDate = async (req: Request, res: Response): Promise<void> => {
  try {
    const { subjectId, date } = req.query;
    if (!subjectId || !date) {
      res.status(400).json({ success: false, message: 'subjectId and date are required' });
      return;
    }

    const attendanceRecords = await prisma.attendance.findMany({
      where: {
        subjectId: subjectId as string,
        date: new Date(date as string)
      },
      include: {
        student: { select: { id: true, firstName: true, lastName: true, studentId: true } }
      }
    });

    res.status(200).json({ success: true, data: attendanceRecords });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getStudentAttendanceSummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // If student, they can only view their own. Admins/Faculty can specify studentId.
    let targetStudentId = req.params.studentId;
    
    if (req.user?.role === 'STUDENT') {
      const studentProfile = await prisma.student.findUnique({ where: { userId: req.user.userId } });
      if (!studentProfile) {
        res.status(404).json({ success: false, message: 'Student profile not found' });
        return;
      }
      targetStudentId = studentProfile.id;
    }

    if (!targetStudentId) {
      res.status(400).json({ success: false, message: 'Student ID is required' });
      return;
    }

    const records = await prisma.attendance.findMany({
      where: { studentId: targetStudentId },
      include: { subject: { select: { id: true, name: true, code: true } } }
    });

    // Calculate aggregations
    let totalPresent = 0;
    let totalClasses = records.length;
    
    const subjectWise: Record<string, { present: number; total: number; name: string }> = {};

    records.forEach(record => {
      const isPresent = record.status === 'PRESENT' || record.status === 'LATE';
      if (isPresent) totalPresent++;

      const subId = record.subject.id;
      if (!subjectWise[subId]) {
        subjectWise[subId] = { present: 0, total: 0, name: record.subject.name };
      }
      subjectWise[subId].total++;
      if (isPresent) subjectWise[subId].present++;
    });

    const overallPercentage = totalClasses === 0 ? 0 : Math.round((totalPresent / totalClasses) * 100);

    const subjectBreakdown = Object.values(subjectWise).map(sub => ({
      name: sub.name,
      percentage: Math.round((sub.present / sub.total) * 100),
      present: sub.present,
      total: sub.total
    }));

    res.status(200).json({
      success: true,
      data: {
        overallPercentage,
        totalClasses,
        totalPresent,
        subjectBreakdown,
        rawRecords: records
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFacultyAttendanceRoster = async (req: Request, res: Response): Promise<void> => {
  try {
    const dateStr = (req.query.date as string) || new Date().toISOString().split('T')[0];
    const queryDate = `${dateStr} 00:00:00.000`;

    const faculties = await prisma.faculty.findMany({
      include: {
        department: true,
        user: { select: { email: true, isActive: true } },
        subjects: { select: { id: true, name: true, code: true } }
      },
      orderBy: { firstName: 'asc' }
    });

    const attendanceRecords: any[] = await prisma.$queryRawUnsafe(
      `SELECT * FROM FacultyAttendance WHERE DATE(date) = DATE(?)`,
      queryDate
    );

    const recordMap = new Map();
    attendanceRecords.forEach(r => recordMap.set(r.facultyId, r));

    const roster = faculties.map(f => {
      const att = recordMap.get(f.id);
      return {
        ...f,
        attendance: att ? {
          status: att.status,
          checkIn: att.checkIn,
          checkOut: att.checkOut,
          remarks: att.remarks
        } : {
          status: 'PRESENT',
          checkIn: '09:00 AM',
          checkOut: '05:00 PM',
          remarks: 'On Campus Duty'
        }
      };
    });

    res.status(200).json({ success: true, data: roster, date: dateStr });
  } catch (error: any) {
    console.error('getFacultyAttendanceRoster error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch faculty attendance roster' });
  }
};

export const markFacultyAttendance = async (req: Request, res: Response): Promise<void> => {
  try {
    const { facultyId, date, status, checkIn, checkOut, remarks } = req.body;
    if (!facultyId) {
      res.status(400).json({ success: false, message: 'facultyId is required' });
      return;
    }

    const dateStr = date || new Date().toISOString().split('T')[0];
    const queryDate = `${dateStr} 00:00:00.000`;
    const newId = crypto.randomUUID();

    await prisma.$executeRawUnsafe(
      `INSERT INTO FacultyAttendance (id, facultyId, date, status, checkIn, checkOut, remarks, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE status = VALUES(status), checkIn = VALUES(checkIn), checkOut = VALUES(checkOut), remarks = VALUES(remarks), updatedAt = NOW()`,
      newId, facultyId, queryDate, status || 'PRESENT', checkIn || '09:00 AM', checkOut || '05:00 PM', remarks || null
    );

    res.status(200).json({ success: true, message: 'Faculty attendance updated successfully' });
  } catch (error: any) {
    console.error('markFacultyAttendance error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark faculty attendance' });
  }
};
