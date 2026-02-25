import { PrismaClient } from './generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is not defined');
const pool = new pg.Pool({ connectionString: url });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Optional: Clean existing data
  await prisma.groupStudent.deleteMany();
  await prisma.student.deleteMany();
  await prisma.group.deleteMany();

  const groupsData = [
    { name: 'Group A', startDate: new Date('2026-01-01') },
    { name: 'Group B', startDate: new Date('2026-02-01') },
    { name: 'Group C', startDate: new Date('2026-03-01') },
  ];

  const groups = [];
  for (const data of groupsData) {
    const group = await prisma.group.create({ data });
    groups.push(group);
  }

  const students = [];
  for (let i = 1; i <= 15; i++) {
    const student = await prisma.student.create({
      data: {
        name: `Student ${i}`,
        email: `student${i}@example.com`,
      },
    });
    students.push(student);
  }

  // Assign 5 students to each group
  for (let i = 0; i < groups.length; i++) {
    const group = groups[i];
    const groupStudents = students.slice(i * 5, (i + 1) * 5);

    for (const student of groupStudents) {
      await prisma.groupStudent.create({
        data: {
          groupId: group.id,
          studentId: student.id,
        },
      });
    }
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
