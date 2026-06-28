import { PrismaClient, Role, Difficulty } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Starting database seeding...');

  // 1. Create default admin
  const adminEmail = 'admin@secureaxis.io';
  const hashedAdminPassword = await bcrypt.hash('SecretAdmin2026!', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Root Admin',
      passwordHash: hashedAdminPassword,
      role: Role.ADMIN,
      isEmailVerified: true,
      profile: {
        create: {
          xp: 1000,
          level: 5,
          coins: 200
        }
      }
    }
  });
  console.log(`[Seed] Default Admin account verified: ${adminUser.email}`);

  // 2. Create courses
  const course1 = await prisma.course.create({
    data: {
      title: 'Introduction to Ethical Hacking',
      description: 'Start your cybersecurity journey by learning foundational concepts, terminology, and legal frameworks.',
      difficulty: Difficulty.BEGINNER,
      xpReward: 300,
      modules: {
        create: [
          {
            title: 'Foundations & Legal Limits',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Ethical Hacking Intro',
                  contentHtml: '<h3>Introduction</h3><p>Ethical hacking involves authorized target access diagnostics...</p>',
                  order: 1,
                  quizzes: {
                    create: {
                      question: 'What separates White Hats from Black Hats?',
                      options: ['Permission & Authorization', 'Hacking speed', 'Salary', 'Command tools choice'],
                      correctOption: 0,
                      explanation: 'White Hats operate with explicit authorization and target security enhancement goals.'
                    }
                  }
                }
              ]
            }
          }
        ]
      }
    }
  });
  console.log(`[Seed] Course created: ${course1.title}`);

  // 3. Create default labs
  const lab1 = await prisma.lab.create({
    data: {
      title: 'Linux File Navigation Lab',
      description: 'Practice absolute basics of Linux console navigation. Read a hidden flag inside the directory structure.',
      difficulty: Difficulty.BEGINNER,
      xpReward: 100,
      dockerImage: 'secureaxis/labs-linux-basics:latest',
      flagHash: 'SECUREAXIS{L1NUX_M4ST3R_88}',
      objectives: [
        'Navigate to the /home/agent directory',
        'Find the hidden file containing the flag',
        'Print the content of the flag file'
      ],
      hints: [
        'Use ls -la to see hidden files starting with a dot.',
        'Use cd /home/agent to change directories.'
      ],
      walkthrough: 'Execute cd /home/agent followed by cat .secret_flag.txt to extract the flag.'
    }
  });
  console.log(`[Seed] Lab created: ${lab1.title}`);

  // 4. Create CTF Jeopardy Challenges
  const ctf1 = await prisma.ctfChallenge.create({
    data: {
      title: 'Super Cipher',
      category: 'Cryptography',
      points: 50,
      description: 'We intercepted this cipher text: VGEHERNKVF_PGS_SEVRAG_01. It is ROT13 encoded. Find the flag.',
      flag: 'SECUREAXIS{GRS_01}',
      hints: ['Substitute letters offset by 13 positions (A->N, B->O).']
    }
  });
  console.log(`[Seed] CTF Challenge created: ${ctf1.title}`);

  console.log('[Seed] Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('[Seed Error]', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
