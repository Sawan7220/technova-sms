import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@example.com';
  const password = 'password123'; // Note: The screenshot uses 8 characters (********), I'll use password
  
  const hashedPassword = await argon2.hash('password');
  
  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      password: hashedPassword,
      role: 'SUPER_ADMIN'
    },
    create: {
      email,
      password: hashedPassword,
      role: 'SUPER_ADMIN',
    }
  });
  
  console.log(`Admin created/updated: ${admin.email}`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
