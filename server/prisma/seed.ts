import { PrismaClient, Role, Gender, StudentStatus, TaskPriority, ProjectStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  
  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.document.deleteMany();
  await prisma.internship.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.performance.deleteMany();
  await prisma.projectMilestone.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.task.deleteMany();
  await prisma.assignmentSubmission.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.student.deleteMany();
  await prisma.faculty.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.course.deleteMany();
  await prisma.department.deleteMany();
  await prisma.user.deleteMany();

  const hashedPassword = await argon2.hash('Admin@123');
  const studentPassword = await argon2.hash('Student@123');
  const facultyPassword = await argon2.hash('Faculty@123');

  // Create Users
  const superAdmin = await prisma.user.create({
    data: {
      email: 'superadmin@example.com',
      password: hashedPassword,
      role: Role.SUPER_ADMIN,
    },
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  // Departments
  const cseDept = await prisma.department.create({
    data: {
      name: 'Computer Science and Engineering',
      code: 'CSE',
      description: 'Department of Computer Science',
    },
  });

  // Courses
  const btechCse = await prisma.course.create({
    data: {
      name: 'B.Tech in Computer Science',
      code: 'BTECH-CSE',
      duration: 4,
      departmentId: cseDept.id,
    },
  });

  // Faculty User & Profile
  const facultyUser = await prisma.user.create({
    data: {
      email: 'faculty@example.com',
      password: facultyPassword,
      role: Role.FACULTY,
    },
  });

  const facultyProfile = await prisma.faculty.create({
    data: {
      userId: facultyUser.id,
      employeeId: 'FAC-2026-089',
      firstName: 'Dr. Rajesh',
      lastName: 'Sharma',
      designation: 'Associate Professor & HOD',
      dob: new Date('1985-08-15'),
      qualification: 'Ph.D. in Computer Science & Engineering',
      departmentId: cseDept.id,
      phone: '+91 98765 43210',
      profilePhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    },
  });

  // Subjects
  const dbms = await prisma.subject.create({
    data: {
      name: 'Database Management Systems',
      code: 'CS301',
      credits: 4,
      semester: 3,
      departmentId: cseDept.id,
      courseId: btechCse.id,
      facultyId: facultyProfile.id,
    },
  });

  // Student User & Profile
  const studentUser = await prisma.user.create({
    data: {
      email: 'student@example.com',
      password: studentPassword,
      role: Role.STUDENT,
    },
  });

  const studentProfile = await prisma.student.create({
    data: {
      userId: studentUser.id,
      studentId: 'STU2023001',
      rollNumber: '23CSE001',
      firstName: 'Alice',
      lastName: 'Smith',
      gender: Gender.FEMALE,
      dob: new Date('2000-05-15'),
      phone: '1234567890',
      departmentId: cseDept.id,
      courseId: btechCse.id,
      year: 2,
      semester: 3,
      admissionDate: new Date('2022-08-01'),
      status: StudentStatus.ACTIVE,
    },
  });

  // Attendance
  await prisma.attendance.create({
    data: {
      studentId: studentProfile.id,
      subjectId: dbms.id,
      date: new Date(),
      status: 'PRESENT',
    },
  });

  // Tasks
  await prisma.task.create({
    data: {
      title: 'Setup Development Environment',
      description: 'Install Node, Postgres and setup the project',
      assignedById: admin.id,
      assignedToId: studentUser.id,
      priority: TaskPriority.HIGH,
      startDate: new Date(),
      dueDate: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000), // +7 days
    },
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
