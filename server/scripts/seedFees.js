const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const prisma = new PrismaClient();

async function seed() {
  console.log('Seeding fee categories, structures, student accounts and transactions...');

  // 1. Fee Categories
  const categories = [
    { name: 'Tuition Fee', description: 'Core academic instruction and semester lectures' },
    { name: 'Laboratory & Tech Fee', description: 'Computing infrastructure, high-performance labs & software' },
    { name: 'Library & Digital Campus', description: 'Digital journals, IEEE portal, physical library access' },
    { name: 'Examination & Evaluation Fee', description: 'End-term exams, evaluation processing & grade-sheets' }
  ];

  const catMap = {};
  for (const cat of categories) {
    const created = await prisma.feeCategory.upsert({
      where: { name: cat.name },
      update: {},
      create: cat
    });
    catMap[cat.name] = created.id;
  }
  console.log('Fee Categories created/verified.');

  // Find Department & Course
  const dept = await prisma.department.findFirst({ where: { code: 'CSE' } });
  const course = await prisma.course.findFirst({ where: { code: 'BTECH-CSE' } });

  if (!dept || !course) {
    console.error('Department or course not found. Run main seed first.');
    return;
  }

  // 2. Fee Structure
  const existingStruct = await prisma.feeStructure.findFirst({
    where: { name: 'B.Tech CSE - 3rd Sem (Regular)' }
  });

  let structId;
  if (!existingStruct) {
    const struct = await prisma.feeStructure.create({
      data: {
        name: 'B.Tech CSE - 3rd Sem (Regular)',
        academicYear: '2026-2027',
        semester: 3,
        courseId: course.id,
        departmentId: dept.id,
        studentCategory: 'General',
        feeType: 'Regular',
        isActive: true,
        feeItems: {
          create: [
            { categoryId: catMap['Tuition Fee'], amount: 45000, description: 'Tuition 3rd Sem' },
            { categoryId: catMap['Laboratory & Tech Fee'], amount: 10000, description: 'Lab Maintenance' },
            { categoryId: catMap['Library & Digital Campus'], amount: 5000, description: 'Library Access' },
            { categoryId: catMap['Examination & Evaluation Fee'], amount: 5000, description: 'Semester Exam Fee' }
          ]
        }
      }
    });
    structId = struct.id;
    console.log('Fee Structure created.');
  } else {
    structId = existingStruct.id;
  }

  // 3. Ensure students
  const studentPassword = await argon2.hash('Student@123');

  // Student 1: Alice Smith (already exists)
  const alice = await prisma.student.findFirst({ where: { studentId: 'STU2023001' } });

  // Student 2: Rahul Verma
  let rahulUser = await prisma.user.findUnique({ where: { email: 'rahul.verma@example.com' } });
  if (!rahulUser) {
    rahulUser = await prisma.user.create({
      data: {
        email: 'rahul.verma@example.com',
        password: studentPassword,
        role: 'STUDENT',
        studentProfile: {
          create: {
            studentId: 'STU2023002',
            rollNumber: '23CSE002',
            firstName: 'Rahul',
            lastName: 'Verma',
            gender: 'MALE',
            dob: new Date('2002-04-12'),
            admissionDate: new Date('2022-08-01'),
            phone: '9876543201',
            departmentId: dept.id,
            courseId: course.id,
            year: 2,
            semester: 3,
            status: 'ACTIVE'
          }
        }
      }
    });
  }
  const rahul = await prisma.student.findFirst({ where: { studentId: 'STU2023002' } });

  // Student 3: Priya Sharma
  let priyaUser = await prisma.user.findUnique({ where: { email: 'priya.sharma@example.com' } });
  if (!priyaUser) {
    priyaUser = await prisma.user.create({
      data: {
        email: 'priya.sharma@example.com',
        password: studentPassword,
        role: 'STUDENT',
        studentProfile: {
          create: {
            studentId: 'STU2023003',
            rollNumber: '23CSE003',
            firstName: 'Priya',
            lastName: 'Sharma',
            gender: 'FEMALE',
            dob: new Date('2003-09-24'),
            admissionDate: new Date('2022-08-01'),
            phone: '9876543202',
            departmentId: dept.id,
            courseId: course.id,
            year: 2,
            semester: 3,
            status: 'ACTIVE'
          }
        }
      }
    });
  }
  const priya = await prisma.student.findFirst({ where: { studentId: 'STU2023003' } });

  // 4. Assign Fees and Payments
  // Clean existing fees to avoid duplicates
  await prisma.payment.deleteMany();
  await prisma.studentFee.deleteMany();

  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 15);
  const pastDue = new Date(now.getFullYear(), now.getMonth() - 1, 20);

  // Alice: Partially Paid ₹40,000 of ₹65,000 via UPI
  if (alice) {
    const aliceFee = await prisma.studentFee.create({
      data: {
        studentId: alice.id,
        academicYear: '2026-2027',
        semester: 3,
        totalAmount: 65000,
        paidAmount: 40000,
        pendingAmount: 25000,
        dueDate: nextMonth,
        status: 'PARTIALLY_PAID',
        payments: {
          create: {
            amount: 40000,
            paymentMethod: 'UPI',
            status: 'SUCCESS',
            transactionId: 'TXN-UPI-' + Date.now().toString().slice(-6),
            paidAt: now,
            remarks: 'First installment paid via UPI QR'
          }
        }
      }
    });
  }

  // Rahul: Paid in Full ₹65,000 via NET_BANKING
  if (rahul) {
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    const rahulFee = await prisma.studentFee.create({
      data: {
        studentId: rahul.id,
        academicYear: '2026-2027',
        semester: 3,
        totalAmount: 65000,
        paidAmount: 65000,
        pendingAmount: 0,
        dueDate: nextMonth,
        status: 'PAID',
        payments: {
          create: {
            amount: 65000,
            paymentMethod: 'NET_BANKING',
            status: 'SUCCESS',
            transactionId: 'TXN-NB-' + (Date.now() + 1).toString().slice(-6),
            paidAt: twoDaysAgo,
            remarks: 'Full semester settlement via Net Banking'
          }
        }
      }
    });
  }

  // Priya: Overdue ₹65,000 (Unpaid)
  if (priya) {
    await prisma.studentFee.create({
      data: {
        studentId: priya.id,
        academicYear: '2026-2027',
        semester: 3,
        totalAmount: 65000,
        paidAmount: 0,
        pendingAmount: 65000,
        dueDate: pastDue,
        status: 'OVERDUE'
      }
    });
  }

  console.log('Successfully seeded fee accounts and payments!');
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
