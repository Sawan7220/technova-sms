import { Request, Response } from 'express';
import prisma from '../prisma';
import { z } from 'zod';

const departmentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  code: z.string().min(1, 'Code is required'),
  description: z.string().optional(),
});

const courseSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  duration: z.number().int().positive(),
  departmentId: z.string().uuid(),
});

const subjectSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  credits: z.number().int().positive(),
  semester: z.number().int().positive(),
  departmentId: z.string().uuid(),
  courseId: z.string().uuid(),
  facultyId: z.string().uuid().optional().nullable(),
});

// --- Departments ---
export const getDepartments = async (req: Request, res: Response): Promise<void> => {
  try {
    const departments = await prisma.department.findMany({
      include: { _count: { select: { courses: true, subjects: true, students: true, faculty: true } } }
    });
    res.status(200).json({ success: true, data: departments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = departmentSchema.parse(req.body);
    const dept = await prisma.department.create({ data });
    res.status(201).json({ success: true, data: dept });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const updateDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = departmentSchema.parse(req.body);
    const dept = await prisma.department.update({ where: { id: req.params.id }, data });
    res.status(200).json({ success: true, data: dept });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const deleteDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.department.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete department. It might have associated courses.' });
  }
};

// --- Courses ---
export const getCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const { departmentId } = req.query;
    const where = departmentId ? { departmentId: departmentId as string } : {};
    
    const courses = await prisma.course.findMany({
      where,
      include: { department: true }
    });
    res.status(200).json({ success: true, data: courses });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = courseSchema.parse(req.body);
    const course = await prisma.course.create({ data });
    res.status(201).json({ success: true, data: course });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = courseSchema.parse(req.body);
    const course = await prisma.course.update({ where: { id: req.params.id }, data });
    res.status(200).json({ success: true, data: course });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.course.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete course. It might have associated subjects.' });
  }
};

// --- Subjects ---
export const getSubjects = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId, semester } = req.query;
    const where: any = {};
    if (courseId) where.courseId = courseId;
    if (semester) where.semester = parseInt(semester as string);

    const subjects = await prisma.subject.findMany({
      where,
      include: { course: true, faculty: true, department: true }
    });
    res.status(200).json({ success: true, data: subjects });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const createSubject = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = subjectSchema.parse(req.body);
    const subject = await prisma.subject.create({ data });
    res.status(201).json({ success: true, data: subject });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const updateSubject = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = subjectSchema.parse(req.body);
    const subject = await prisma.subject.update({ where: { id: req.params.id }, data });
    res.status(200).json({ success: true, data: subject });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.errors || 'Invalid data' });
  }
};

export const deleteSubject = async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.subject.delete({ where: { id: req.params.id } });
    res.status(200).json({ success: true, message: 'Subject deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete subject' });
  }
};

// --- Faculties (For Assignment Dropdowns) ---
export const getFaculties = async (req: Request, res: Response): Promise<void> => {
  try {
    const faculties = await prisma.faculty.findMany({
      include: { department: true }
    });
    res.status(200).json({ success: true, data: faculties });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
