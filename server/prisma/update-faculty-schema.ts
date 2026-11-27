import prisma from '../src/prisma';

async function main() {
  console.log('Altering Faculty table...');

  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Faculty ADD COLUMN designation VARCHAR(191) NULL DEFAULT 'Associate Professor'`
    );
    console.log('Added designation column');
  } catch (err: any) {
    console.log('Designation column notice:', err.message);
  }

  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Faculty ADD COLUMN dob DATETIME(3) NULL`
    );
    console.log('Added dob column');
  } catch (err: any) {
    console.log('DOB column notice:', err.message);
  }

  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Faculty ADD COLUMN employeeId VARCHAR(191) NULL`
    );
    console.log('Added employeeId column');
  } catch (err: any) {
    console.log('EmployeeId column notice:', err.message);
  }

  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Faculty ADD COLUMN qualification VARCHAR(191) NULL DEFAULT 'Ph.D., Computer Science'`
    );
    console.log('Added qualification column');
  } catch (err: any) {
    console.log('Qualification column notice:', err.message);
  }

  // Update existing faculty member with realistic and complete profile
  const updated = await prisma.$executeRawUnsafe(`
    UPDATE Faculty 
    SET 
      firstName = 'Dr. Rajesh',
      lastName = 'Sharma',
      designation = 'Associate Professor & HOD', 
      dob = '1985-08-15 00:00:00.000', 
      employeeId = 'FAC-2026-089',
      qualification = 'Ph.D. in Computer Science & Engineering',
      phone = '+91 98765 43210',
      profilePhoto = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
    WHERE userId IN (SELECT id FROM User WHERE role = 'FACULTY')
  `);
  console.log('Updated existing faculty rows:', updated);

  const faculty = await prisma.$queryRawUnsafe(`SELECT * FROM Faculty LIMIT 1`);
  console.log('Current faculty row:', faculty);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
