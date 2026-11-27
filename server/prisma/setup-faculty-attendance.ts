import prisma from '../src/prisma';
import * as argon2 from 'argon2';
import crypto from 'crypto';

async function main() {
  console.log('1. Creating FacultyAttendance table if not exists...');

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS FacultyAttendance (
      id VARCHAR(191) PRIMARY KEY,
      facultyId VARCHAR(191) NOT NULL,
      date DATETIME(3) NOT NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'PRESENT',
      checkIn VARCHAR(50) DEFAULT '09:00 AM',
      checkOut VARCHAR(50) DEFAULT '05:00 PM',
      remarks VARCHAR(255) NULL,
      createdAt DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3),
      updatedAt DATETIME(3) DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
      UNIQUE KEY uq_faculty_date (facultyId, date),
      FOREIGN KEY (facultyId) REFERENCES Faculty(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  console.log('FacultyAttendance table verified!');

  const departments = await prisma.department.findMany({
    include: { courses: true }
  });

  const facultyPassword = await argon2.hash('Faculty@123');

  const facultySpecs = [
    {
      deptCode: 'CSE',
      email: 'amit.verma@example.com',
      firstName: 'Prof. Amit',
      lastName: 'Verma',
      designation: 'Assistant Professor',
      dob: new Date('1989-11-22'),
      qualification: 'M.Tech in CSE (IIT Delhi)',
      phone: '+91 98765 11002',
      profilePhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Data Structures & Algorithms',
      subjectCode: 'CS302',
      semester: 3
    },
    {
      deptCode: 'IT',
      email: 'sunita.rao@example.com',
      firstName: 'Dr. Sunita',
      lastName: 'Rao',
      designation: 'Professor & HOD',
      dob: new Date('1982-01-10'),
      qualification: 'Ph.D. in Information Systems',
      phone: '+91 98765 22003',
      profilePhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Web Technologies & Cloud Computing',
      subjectCode: 'IT301',
      semester: 3
    },
    {
      deptCode: 'AIDS',
      email: 'vikram.malhotra@example.com',
      firstName: 'Dr. Vikram',
      lastName: 'Malhotra',
      designation: 'Associate Professor & HOD',
      dob: new Date('1986-06-05'),
      qualification: 'Ph.D. in Artificial Intelligence (IISc)',
      phone: '+91 98765 33004',
      profilePhoto: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Machine Learning & Neural Networks',
      subjectCode: 'AI301',
      semester: 3
    },
    {
      deptCode: 'ECE',
      email: 'priya.nair@example.com',
      firstName: 'Dr. Priya',
      lastName: 'Nair',
      designation: 'Professor & HOD',
      dob: new Date('1984-03-18'),
      qualification: 'Ph.D. in VLSI & Signal Processing',
      phone: '+91 98765 44005',
      profilePhoto: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Digital Signal Processing',
      subjectCode: 'EC301',
      semester: 3
    },
    {
      deptCode: 'ME',
      email: 'suresh.patil@example.com',
      firstName: 'Prof. Suresh',
      lastName: 'Patil',
      designation: 'Associate Professor & HOD',
      dob: new Date('1981-07-12'),
      qualification: 'M.Tech in Thermal & Fluid Systems',
      phone: '+91 98765 55006',
      profilePhoto: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Thermodynamics & Heat Transfer',
      subjectCode: 'ME301',
      semester: 3
    },
    {
      deptCode: 'CE',
      email: 'anjali.deshmukh@example.com',
      firstName: 'Dr. Anjali',
      lastName: 'Deshmukh',
      designation: 'Associate Professor & HOD',
      dob: new Date('1987-09-29'),
      qualification: 'Ph.D. in Structural Engineering',
      phone: '+91 98765 66007',
      profilePhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Structural Analysis & Design',
      subjectCode: 'CE301',
      semester: 3
    },
    {
      deptCode: 'EE',
      email: 'manoj.kumar@example.com',
      firstName: 'Prof. Manoj',
      lastName: 'Kumar',
      designation: 'Associate Professor & HOD',
      dob: new Date('1983-12-08'),
      qualification: 'M.Tech in Power Systems',
      phone: '+91 98765 77008',
      profilePhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Power Systems & Smart Grid',
      subjectCode: 'EE301',
      semester: 3
    },
    {
      deptCode: 'MGMT',
      email: 'ritu.kapoor@example.com',
      firstName: 'Dr. Ritu',
      lastName: 'Kapoor',
      designation: 'Professor & Dean of Studies',
      dob: new Date('1980-02-14'),
      qualification: 'Ph.D. in Financial Economics & MBA',
      phone: '+91 98765 88009',
      profilePhoto: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&q=80&w=400',
      subjectName: 'Corporate Finance & Management',
      subjectCode: 'MG301',
      semester: 3
    }
  ];

  for (const spec of facultySpecs) {
    const dept = departments.find(d => d.code === spec.deptCode);
    if (!dept) continue;

    // Check if user exists
    let user = await prisma.user.findUnique({ where: { email: spec.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: spec.email,
          password: facultyPassword,
          role: 'FACULTY'
        }
      });
    }

    let faculty = await prisma.faculty.findUnique({ where: { userId: user.id } });
    if (!faculty) {
      faculty = await prisma.faculty.create({
        data: {
          userId: user.id,
          employeeId: `FAC-2026-${spec.deptCode}-01`,
          firstName: spec.firstName,
          lastName: spec.lastName,
          designation: spec.designation,
          dob: spec.dob,
          qualification: spec.qualification,
          departmentId: dept.id,
          phone: spec.phone,
          profilePhoto: spec.profilePhoto
        }
      });
    }

    // Ensure subject exists for this branch
    const course = dept.courses[0];
    if (course) {
      const existingSub = await prisma.subject.findUnique({ where: { code: spec.subjectCode } });
      if (!existingSub) {
        await prisma.subject.create({
          data: {
            name: spec.subjectName,
            code: spec.subjectCode,
            credits: 4,
            semester: spec.semester,
            departmentId: dept.id,
            courseId: course.id,
            facultyId: faculty.id
          }
        });
        console.log(`Created subject ${spec.subjectCode} for ${dept.code} under ${spec.firstName}`);
      }
    }
  }

  // Populate Today's Faculty Attendance status
  const allFaculty = await prisma.faculty.findMany();
  const todayStr = new Date().toISOString().split('T')[0] + ' 00:00:00.000';

  for (let i = 0; i < allFaculty.length; i++) {
    const f = allFaculty[i];
    const status = i === 4 ? 'LEAVE' : (i === 6 ? 'LATE' : 'PRESENT');
    const checkIn = i === 6 ? '09:42 AM' : '09:05 AM';
    const remarks = i === 4 ? 'Approved Academic Leave' : 'On Campus Lecture Duty';

    await prisma.$executeRawUnsafe(`
      INSERT INTO FacultyAttendance (id, facultyId, date, status, checkIn, checkOut, remarks, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      ON DUPLICATE KEY UPDATE status = VALUES(status), checkIn = VALUES(checkIn), remarks = VALUES(remarks)
    `, crypto.randomUUID(), f.id, todayStr, status, checkIn, '05:00 PM', remarks);
  }

  console.log(`🎉 Configured ${allFaculty.length} faculty members and today's attendance records!`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
