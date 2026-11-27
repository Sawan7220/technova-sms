import { Request, Response } from 'express';
import prisma from '../prisma';
import { createStudentSchema, updateStudentSchema } from '../validators/student.validator';
import * as argon2 from 'argon2';

export const getStudents = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const departmentId = req.query.departmentId as string;
    const courseId = req.query.courseId as string;
    const year = req.query.year ? parseInt(req.query.year as string) : undefined;
    const semester = req.query.semester ? parseInt(req.query.semester as string) : undefined;
    const status = req.query.status as string;
    const sortBy = (req.query.sortBy as string) || 'createdAt';
    const sortOrder = (req.query.sortOrder as string) || 'desc';
    
    const skip = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { studentId: { contains: search } },
        { user: { email: { contains: search } } }
      ];
    }
    if (departmentId) where.departmentId = departmentId;
    if (courseId) where.courseId = courseId;
    if (year) where.year = year;
    if (semester) where.semester = semester;
    if (status) where.status = status;

    const validSortFields = ['firstName', 'lastName', 'studentId', 'createdAt', 'year', 'status'];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const orderByDirection = sortOrder === 'asc' ? 'asc' : 'desc';

    const [students, total] = await Promise.all([
      prisma.student.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: { select: { email: true, isActive: true } },
          department: { select: { name: true, code: true } },
          course: { select: { name: true, code: true } }
        },
        orderBy: { [orderByField]: orderByDirection }
      }),
      prisma.student.count({ where })
    ]);

    res.status(200).json({
      success: true,
      data: {
        students,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getStudentById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        user: { 
          select: { 
            email: true, 
            isActive: true,
            assignedTasks: true 
          } 
        },
        department: true,
        course: {
          include: {
            subjects: {
              include: { faculty: true }
            }
          }
        },
        attendances: { orderBy: { date: 'desc' } },
        performances: true,
        assignmentSubmissions: {
          include: { assignment: true },
          orderBy: { createdAt: 'desc' }
        },
        projectMembers: {
          include: { project: true }
        },
        certificates: true,
        documents: true,
        internships: true
      }
    });

    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    res.status(200).json({ success: true, data: student });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = createStudentSchema.parse(req.body);
    
    // Check if user email or student ID exists
    const [existingUser, existingStudent] = await Promise.all([
      prisma.user.findUnique({ where: { email: validatedData.email } }),
      prisma.student.findUnique({ where: { studentId: validatedData.studentId } })
    ]);

    if (existingUser) {
      res.status(400).json({ success: false, message: 'Email already in use' });
      return;
    }
    if (existingStudent) {
      res.status(400).json({ success: false, message: 'Student ID already in use' });
      return;
    }

    const hashedPassword = await argon2.hash(validatedData.password || 'Student@123');

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: validatedData.email,
          password: hashedPassword,
          role: 'STUDENT',
        }
      });

      const student = await tx.student.create({
        data: {
          userId: user.id,
          firstName: validatedData.firstName,
          lastName: validatedData.lastName,
          studentId: validatedData.studentId,
          rollNumber: validatedData.rollNumber,
          gender: validatedData.gender,
          dob: new Date(validatedData.dob),
          phone: validatedData.phone,
          address: validatedData.address,
          departmentId: validatedData.departmentId,
          courseId: validatedData.courseId,
          year: validatedData.year,
          semester: validatedData.semester,
          admissionDate: new Date(validatedData.admissionDate),
          guardianName: validatedData.guardianName,
          guardianPhone: validatedData.guardianPhone,
          guardianEmail: validatedData.guardianEmail,
          guardianAddress: validatedData.guardianAddress,
          graduationYear: validatedData.graduationYear,
          profilePhoto: validatedData.profilePhoto,
        }
      });
      return student;
    });

    res.status(201).json({ success: true, message: 'Student created successfully', data: result });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Failed to create student' });
  }
};

export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const validatedData = updateStudentSchema.parse(req.body);

    const student = await prisma.student.update({
      where: { id },
      data: {
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        studentId: validatedData.studentId,
        rollNumber: validatedData.rollNumber,
        gender: validatedData.gender,
        dob: validatedData.dob ? new Date(validatedData.dob) : undefined,
        phone: validatedData.phone,
        address: validatedData.address,
        departmentId: validatedData.departmentId,
        courseId: validatedData.courseId,
        year: validatedData.year,
        semester: validatedData.semester,
        admissionDate: validatedData.admissionDate ? new Date(validatedData.admissionDate) : undefined,
        status: validatedData.status,
        guardianName: validatedData.guardianName,
        guardianPhone: validatedData.guardianPhone,
        guardianEmail: validatedData.guardianEmail,
        guardianAddress: validatedData.guardianAddress,
        graduationYear: validatedData.graduationYear,
        profilePhoto: validatedData.profilePhoto,
      }
    });

    res.status(200).json({ success: true, message: 'Student updated successfully', data: student });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Failed to update student' });
  }
};

export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const student = await prisma.student.findUnique({ where: { id } });
    if (!student) {
      res.status(404).json({ success: false, message: 'Student not found' });
      return;
    }

    await prisma.user.delete({ where: { id: student.userId } }); // Cascades to student profile
    res.status(200).json({ success: true, message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
