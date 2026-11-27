import { Request, Response } from 'express';
import prisma from '../prisma';

export const globalSearch = async (req: Request, res: Response): Promise<void> => {
  try {
    const { 
      q = '', 
      page = 1, 
      limit = 10,
      departmentId,
      courseId,
      year,
      semester,
      status,
      startDate,
      endDate
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;
    const query = (q as string).trim();

    // Base Where Filters that apply to Students specifically
    const studentFilters: any = {};
    if (departmentId) studentFilters.departmentId = departmentId;
    if (courseId) studentFilters.courseId = courseId;
    if (year) studentFilters.year = parseInt(year as string);
    if (semester) studentFilters.semester = parseInt(semester as string);
    if (status) studentFilters.status = status;
    if (startDate || endDate) {
      studentFilters.createdAt = {};
      if (startDate) studentFilters.createdAt.gte = new Date(startDate as string);
      if (endDate) studentFilters.createdAt.lte = new Date(endDate as string);
    }

    // 1. Search Students
    let students: any[] = [];
    let studentCount = 0;
    if (query || Object.keys(studentFilters).length > 0) {
      const studentWhere: any = {
        ...studentFilters,
      };

      if (query) {
        studentWhere.OR = [
          { firstName: { contains: query } },
          { lastName: { contains: query } },
          { studentId: { contains: query } },
          { rollNumber: { contains: query } },
          { user: { is: { email: { contains: query } } } }
        ];
      }

      const [sData, sCount] = await Promise.all([
        prisma.student.findMany({
          where: studentWhere,
          include: { 
            department: { select: { name: true } }, 
            course: { select: { name: true } },
            user: { select: { email: true } }
          },
          skip,
          take: limitNum
        }),
        prisma.student.count({ where: studentWhere })
      ]);
      students = sData;
      studentCount = sCount;
    }

    // 2. Search Projects
    let projects: any[] = [];
    if (query && !status && !year && !semester) { // Don't search projects if student-specific filters are active
      projects = await prisma.project.findMany({
        where: {
          OR: [
            { title: { contains: query } },
            { description: { contains: query } }
          ]
        },
        take: 5
      });
    }

    // 3. Search Certificates
    let certificates: any[] = [];
    if (query && !status && !year && !semester) {
      certificates = await prisma.certificate.findMany({
        where: {
          certificateId: { contains: query }
        },
        include: { student: { select: { firstName: true, lastName: true } } },
        take: 5
      });
    }

    // 4. Search Subjects/Courses
    let academics: any = { courses: [], subjects: [] };
    if (query && !status && !year && !semester) {
      const [courses, subjects] = await Promise.all([
        prisma.course.findMany({
          where: { OR: [{ name: { contains: query } }, { code: { contains: query } }] },
          take: 3
        }),
        prisma.subject.findMany({
          where: { OR: [{ name: { contains: query } }, { code: { contains: query } }] },
          take: 3
        })
      ]);
      academics = { courses, subjects };
    }

    res.status(200).json({
      success: true,
      data: {
        students,
        projects,
        certificates,
        academics,
        meta: {
          totalStudents: studentCount,
          currentPage: pageNum,
          totalPages: Math.ceil(studentCount / limitNum)
        }
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ success: false, message: 'Server error during search' });
  }
};
