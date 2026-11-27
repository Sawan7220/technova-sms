import prisma from '../src/prisma';
import * as argon2 from 'argon2';
import crypto from 'crypto';

const FIRST_NAMES_MALE = [
  'Aarav', 'Aditya', 'Rohan', 'Vikram', 'Kunal', 'Sameer', 'Amit', 'Rahul', 'Arjun', 'Manish',
  'Varun', 'Naveen', 'Siddharth', 'Pranav', 'Gaurav', 'Deepak', 'Alok', 'Harsh', 'Mohit', 'Sachin',
  'Ayush', 'Kartik', 'Yash', 'Mayank', 'Aniket', 'Rishabh', 'Akash', 'Suraj', 'Vikas', 'Nikhil'
];

const FIRST_NAMES_FEMALE = [
  'Ananya', 'Ishita', 'Sneha', 'Pooja', 'Tanvi', 'Riya', 'Kavya', 'Divya', 'Shreya', 'Neha',
  'Priya', 'Simran', 'Megha', 'Aditi', 'Palak', 'Bhavna', 'Kritika', 'Nandini', 'Muskan', 'Swati',
  'Sanjana', 'Anushka', 'Vidhi', 'Akanksha', 'Preeti', 'Garima', 'Aakriti', 'Pallavi', 'Tanya', 'Isha'
];

const LAST_NAMES = [
  'Sharma', 'Verma', 'Gupta', 'Singh', 'Patel', 'Kumar', 'Joshi', 'Mishra', 'Mehta', 'Reddy',
  'Chauhan', 'Yadav', 'Pandey', 'Saxena', 'Bhatia', 'Agarwal', 'Chopra', 'Malhotra', 'Nair', 'Iyer',
  'Deshmukh', 'Kulkarni', 'Mukherjee', 'Chatterjee', 'Banerjee', 'Rathore', 'Trivedi', 'Thakur', 'Tripathi', 'Goswami'
];

const CITIES = [
  'New Delhi, Delhi', 'Mumbai, Maharashtra', 'Bengaluru, Karnataka', 'Pune, Maharashtra',
  'Hyderabad, Telangana', 'Chennai, Tamil Nadu', 'Kolkata, West Bengal', 'Jaipur, Rajasthan',
  'Lucknow, Uttar Pradesh', 'Ahmedabad, Gujarat', 'Chandigarh, Punjab', 'Bhopal, Madhya Pradesh',
  'Indore, Madhya Pradesh', 'Kochi, Kerala', 'Patna, Bihar', 'Dehradun, Uttarakhand'
];

const AVATAR_PHOTOS_MALE = [
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
];

const AVATAR_PHOTOS_FEMALE = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&q=80&w=300',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
];

async function main() {
  console.log('🚀 Starting generation of 500 new students across all branches...');

  const departments = await prisma.department.findMany({
    include: { courses: true }
  });

  if (departments.length === 0) {
    throw new Error('No departments found! Please check departments in database.');
  }

  console.log(`Found ${departments.length} departments/branches: ${departments.map(d => d.code).join(', ')}`);

  // Pre-hash password once for speed
  const defaultPasswordHash = await argon2.hash('Student@123');

  const existingStudentCount = await prisma.student.count();
  console.log(`Current existing students: ${existingStudentCount}`);

  const startSeq = existingStudentCount + 100;
  const targetNewStudents = 500;

  const usersToCreate: any[] = [];
  const studentsToCreate: any[] = [];

  const existingEmails = new Set(
    (await prisma.user.findMany({ select: { email: true } })).map(u => u.email)
  );

  let createdCount = 0;

  for (let i = 0; i < targetNewStudents; i++) {
    const seq = startSeq + i;
    const dept = departments[i % departments.length];
    const course = dept.courses[0] || { id: dept.id, code: `${dept.code}-GEN` };

    const isFemale = i % 2 === 0;
    const firstName = isFemale 
      ? FIRST_NAMES_FEMALE[i % FIRST_NAMES_FEMALE.length]
      : FIRST_NAMES_MALE[i % FIRST_NAMES_MALE.length];
    const lastName = LAST_NAMES[(i * 3 + seq) % LAST_NAMES.length];

    const gender = isFemale ? 'FEMALE' : 'MALE';
    const photoList = isFemale ? AVATAR_PHOTOS_FEMALE : AVATAR_PHOTOS_MALE;
    const profilePhoto = photoList[i % photoList.length];

    // Branch code and academic year
    const year = (i % 4) + 1; // 1 to 4
    const semester = (year - 1) * 2 + ((i % 2) + 1); // 1 to 8
    const admissionYear = 2026 - year;
    const graduationYear = admissionYear + 4;

    const padSeq = String(seq).padStart(4, '0');
    const studentId = `STU${admissionYear}${dept.code}${padSeq}`;
    const rollNumber = `${String(admissionYear).slice(-2)}${dept.code}${padSeq}`;

    let email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${dept.code.toLowerCase()}${seq}@campus.edu`;
    if (existingEmails.has(email)) {
      email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${seq}.${Date.now().toString().slice(-4)}@campus.edu`;
    }
    existingEmails.add(email);

    const userId = crypto.randomUUID();
    const studentDbId = crypto.randomUUID();

    // Random DOB (18 to 22 years ago)
    const birthYear = admissionYear - 18;
    const birthMonth = (i % 12);
    const birthDay = ((i * 7) % 28) + 1;
    const dob = new Date(birthYear, birthMonth, birthDay);

    const city = CITIES[i % CITIES.length];
    const phone = `+91 98${String(10000000 + (seq * 137) % 89999999)}`;
    const guardianPhone = `+91 97${String(10000000 + (seq * 239) % 89999999)}`;
    const guardianName = `Mr. Ramesh ${lastName}`;

    usersToCreate.push({
      id: userId,
      email,
      password: defaultPasswordHash,
      role: 'STUDENT',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    studentsToCreate.push({
      id: studentDbId,
      userId,
      studentId,
      rollNumber,
      firstName,
      lastName,
      gender,
      dob,
      phone,
      address: `Flat ${101 + (i % 40)}, Green Campus Enclave, ${city}`,
      profilePhoto,
      departmentId: dept.id,
      courseId: course.id,
      year,
      semester,
      admissionDate: new Date(admissionYear, 6, 15),
      graduationYear,
      status: i % 25 === 0 ? 'INACTIVE' : 'ACTIVE',
      guardianName,
      guardianPhone,
      guardianEmail: `parent.${lastName.toLowerCase()}${seq}@gmail.com`,
      guardianAddress: `${city}, India`,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    createdCount++;
  }

  console.log(`Generated ${usersToCreate.length} users and ${studentsToCreate.length} student records in memory.`);

  // Chunk insert users in batches of 100
  const BATCH_SIZE = 100;
  for (let b = 0; b < usersToCreate.length; b += BATCH_SIZE) {
    const userChunk = usersToCreate.slice(b, b + BATCH_SIZE);
    await prisma.user.createMany({
      data: userChunk,
      skipDuplicates: true
    });
    console.log(`Inserted users batch ${b + 1} to ${Math.min(b + BATCH_SIZE, usersToCreate.length)}`);
  }

  // Chunk insert students in batches of 100
  for (let b = 0; b < studentsToCreate.length; b += BATCH_SIZE) {
    const studentChunk = studentsToCreate.slice(b, b + BATCH_SIZE);
    await prisma.student.createMany({
      data: studentChunk,
      skipDuplicates: true
    });
    console.log(`Inserted students batch ${b + 1} to ${Math.min(b + BATCH_SIZE, studentsToCreate.length)}`);
  }

  const finalCount = await prisma.student.count();
  console.log(`🎉 SUCCESS! Total students in database is now: ${finalCount} (Added ${createdCount} students)`);

  const breakdown = await prisma.department.findMany({
    include: { _count: { select: { students: true } } }
  });
  console.log('\n📊 Updated Branch-wise Distribution:');
  breakdown.forEach(d => {
    console.log(` - ${d.name} (${d.code}): ${d._count.students} students`);
  });
}

main()
  .catch((e) => {
    console.error('Seed Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
