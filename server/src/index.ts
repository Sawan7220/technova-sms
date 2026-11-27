import dotenv from 'dotenv';
import * as argon2 from 'argon2';
import app from './app';
import prisma from './prisma';

dotenv.config();

const PORT = process.env.PORT || 5000;

prisma.$connect()
  .then(async () => {
    console.log('✅ PostgreSQL Database connected successfully!');
    const users = await prisma.user.findMany({ select: { email: true, role: true } });
    console.log('👥 Users in DB:', users);
    
    // Ensure admin and default passwords
    const sawanPass = await argon2.hash('Ishu@7220');
    await prisma.user.upsert({
      where: { email: 'sawankt9142@gmail.com' },
      update: { password: sawanPass, role: 'ADMIN', isActive: true },
      create: { email: 'sawankt9142@gmail.com', password: sawanPass, role: 'ADMIN', isActive: true }
    });

    const newAdminPass = await argon2.hash('Admin@123');
    const newStudentPass = await argon2.hash('Student@123');
    const newFacultyPass = await argon2.hash('Faculty@123');
    await prisma.user.updateMany({ where: { email: 'admin@example.com' }, data: { password: newAdminPass, isActive: true } });
    await prisma.user.updateMany({ where: { email: 'superadmin@example.com' }, data: { password: newAdminPass, isActive: true } });
    await prisma.user.updateMany({ where: { email: 'student@example.com' }, data: { password: newStudentPass, isActive: true } });
    await prisma.user.updateMany({ where: { email: 'faculty@example.com' }, data: { password: newFacultyPass, isActive: true } });
    console.log('🔒 Synced passwords: sawankt9142@gmail.com (ADMIN), admin@example.com, student@example.com, faculty@example.com');
  })
  .catch((err) => {
    console.error('❌ Database connection error:', err.message);
  });

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

