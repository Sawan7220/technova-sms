import { Request, Response } from 'express';
import prisma from '../prisma';

export const getStudentReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const students = await prisma.student.findMany({
      include: {
        department: { select: { name: true } },
        course: { select: { name: true } },
        user: { select: { email: true, isActive: true } },
        attendances: true,
        performances: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // Format data to be flat for easy CSV/Excel export
    const formattedData = students.map(s => {
      // Calculate overall attendance
      const totalClasses = s.attendances?.length || 0;
      const presentClasses = s.attendances?.filter(a => a.status === 'PRESENT').length || 0;
      const attendancePercentage = totalClasses > 0 ? ((presentClasses / totalClasses) * 100).toFixed(2) : 'N/A';
      
      // Calculate latest performance
      const latestPerf = s.performances && s.performances.length > 0 ? s.performances.reduce((prev, current) => (prev.semester > current.semester) ? prev : current) : null;

      return {
        'Student ID': s.studentId || s.rollNumber || 'N/A',
        'First Name': s.firstName,
        'Last Name': s.lastName,
        'Email': s.user?.email || 'N/A',
        'Gender': s.gender,
        'Department': s.department?.name || 'N/A',
        'Course': s.course?.name || 'N/A',
        'Status': s.status,
        'Admission Date': s.admissionDate ? s.admissionDate.toISOString().split('T')[0] : 'N/A',
        'Overall Attendance (%)': attendancePercentage,
        'Latest GPA': latestPerf?.gpa ? latestPerf.gpa.toFixed(2) : 'N/A',
        'Latest Percentage': latestPerf?.overallPercentage ? latestPerf.overallPercentage.toFixed(2) : 'N/A'
      };
    });

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    console.error('getStudentReport error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getAttendanceReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { viewType = 'student' } = req.query; 

    if (viewType === 'student') {
      const students = await prisma.student.findMany({
        include: {
          attendances: true,
          department: { select: { name: true } }
        }
      });

      const formattedData = students.map(s => {
        const total = s.attendances?.length || 0;
        const present = s.attendances?.filter(a => a.status === 'PRESENT').length || 0;
        const absent = s.attendances?.filter(a => a.status === 'ABSENT').length || 0;
        const late = s.attendances?.filter(a => a.status === 'LATE').length || 0;
        return {
          'Student ID': s.studentId || s.rollNumber || 'N/A',
          'Name': `${s.firstName} ${s.lastName}`,
          'Department': s.department?.name || 'N/A',
          'Total Classes': total,
          'Present': present,
          'Absent': absent,
          'Late': late,
          'Attendance (%)': total > 0 ? ((present / total) * 100).toFixed(2) : '0.00'
        };
      });
      res.status(200).json({ success: true, data: formattedData });
    } else {
      res.status(400).json({ success: false, message: 'View type not supported yet' });
    }
  } catch (error) {
    console.error('getAttendanceReport error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getPerformanceReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const { sortBy = 'gpa', order = 'desc' } = req.query;

    const performances = await prisma.performance.findMany({
      include: {
        student: {
          include: { department: { select: { name: true } } }
        }
      },
      orderBy: {
        [sortBy as string]: order === 'asc' ? 'asc' : 'desc'
      }
    });

    const formattedData = performances.map(p => ({
      'Student ID': p.student.studentId || p.student.rollNumber || 'N/A',
      'Name': `${p.student.firstName} ${p.student.lastName}`,
      'Department': p.student.department?.name || 'N/A',
      'Semester': p.semester,
      'Exam Marks': p.examMarks,
      'Internal Marks': p.internalMarks,
      'Assignment Marks': p.assignmentMarks,
      'Practical Marks': p.practicalMarks,
      'Overall %': p.overallPercentage ? p.overallPercentage.toFixed(2) : 'N/A',
      'GPA': p.gpa ? p.gpa.toFixed(2) : 'N/A'
    }));

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getInternshipReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const internships = await prisma.internship.findMany({
      include: {
        student: { select: { studentId: true, rollNumber: true, firstName: true, lastName: true, department: { select: { name: true } } } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formattedData = internships.map(i => ({
      'Student ID': i.student.studentId || i.student.rollNumber || 'N/A',
      'Name': `${i.student.firstName} ${i.student.lastName}`,
      'Department': i.student.department?.name || 'N/A',
      'Company': i.companyName,
      'Role': i.role,
      'Status': i.status,
      'Start Date': i.startDate ? i.startDate.toISOString().split('T')[0] : 'N/A',
      'End Date': i.endDate ? i.endDate.toISOString().split('T')[0] : 'N/A',
      'Mentor': (i as any).mentor || 'N/A'
    }));

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getCertificateReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const certificates = await prisma.certificate.findMany({
      include: {
        student: { select: { studentId: true, rollNumber: true, firstName: true, lastName: true } }
      },
      orderBy: { issueDate: 'desc' }
    });

    const formattedData = certificates.map(c => ({
      'Certificate ID': c.certificateId,
      'Student ID': c.student.studentId || c.student.rollNumber || 'N/A',
      'Student Name': `${c.student.firstName} ${c.student.lastName}`,
      'Type': c.type,
      'Issue Date': c.issueDate ? c.issueDate.toISOString().split('T')[0] : 'N/A',
      'Expiry Date': c.expiryDate ? c.expiryDate.toISOString().split('T')[0] : 'N/A',
      'Description': c.description || ''
    }));

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getFeeReport = async (req: Request, res: Response): Promise<void> => {
  try {
    const fees = await prisma.studentFee.findMany({
      include: {
        student: { select: { studentId: true, rollNumber: true, firstName: true, lastName: true } }
      },
      orderBy: { dueDate: 'asc' }
    });

    const formattedData = fees.map(f => ({
      'Student ID': f.student.studentId || f.student.rollNumber || 'N/A',
      'Student Name': `${f.student.firstName} ${f.student.lastName}`,
      'Semester': f.semester,
      'Total Amount': `₹${f.totalAmount}`,
      'Paid Amount': `₹${f.paidAmount}`,
      'Pending Amount': `₹${f.pendingAmount}`,
      'Status': f.status,
      'Due Date': f.dueDate ? f.dueDate.toISOString().split('T')[0] : 'N/A'
    }));

    res.status(200).json({ success: true, data: formattedData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
