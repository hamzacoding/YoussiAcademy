import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Hash passwords
  const defaultPassword = await bcrypt.hash('YoussiAcademy2025!', 10);

  // 1. Create Instructor Account: Yousra ZEROUALA
  const instructor = await prisma.user.upsert({
    where: { email: 'admin@youssieyelashes.com' },
    update: {},
    create: {
      email: 'admin@youssieyelashes.com',
      name: 'ZEROUALA Yousra',
      password: defaultPassword,
      roles: ['STUDENT', 'INSTRUCTOR'],
      emailVerified: new Date(),
      bio: 'Formatrice professionnelle spécialisée en extensions de cils et maquillage',
      country: 'FR',
      language: 'fr',
    },
  });

  console.log('✅ Instructor account created:', instructor.email);

  // 2. Create Admin Account: Hamza ZEROUALA
  const admin = await prisma.user.upsert({
    where: { email: 'hamzacoding@gmail.com' },
    update: {},
    create: {
      email: 'hamzacoding@gmail.com',
      name: 'ZEROUALA Hamza',
      password: defaultPassword,
      roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'],
      emailVerified: new Date(),
      bio: 'Administrateur de la plateforme YoussiAcademy',
      country: 'FR',
      language: 'fr',
    },
  });

  console.log('✅ Admin account created:', admin.email);

  console.log('');
  console.log('🎉 Seeding completed!');
  console.log('');
  console.log('📧 Default Accounts:');
  console.log('   Instructor: admin@youssieyelashes.com');
  console.log('   Admin: hamzacoding@gmail.com');
  console.log('   Password: YoussiAcademy2025!');
  console.log('');
  console.log('⚠️  IMPORTANT: Changez ces mots de passe en production!');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Error seeding database:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
