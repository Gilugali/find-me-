import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create sample users
  const user1 = await prisma.user.upsert({
    where: { email: 'john@drexel.edu' },
    update: {},
    create: {
      email: 'john@drexel.edu',
      supabaseId: 'sample-supabase-id-1',
      fullName: 'John Doe',
      country: 'USA',
      languages: ['English', 'Spanish'],
      university: 'Drexel University',
      highSchool: 'Lincoln High School',
      major: 'Computer Science',
      hobbies: ['Basketball', 'Reading', 'Gaming'],
      bio: 'Love coding and playing basketball!',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'maria@drexel.edu' },
    update: {},
    create: {
      email: 'maria@drexel.edu',
      supabaseId: 'sample-supabase-id-2',
      fullName: 'Maria Garcia',
      country: 'Spain',
      languages: ['Spanish', 'English'],
      university: 'Drexel University',
      highSchool: 'Madrid High School',
      major: 'Business',
      hobbies: ['Dancing', 'Traveling', 'Photography'],
      bio: 'International student from Spain!',
    },
  });

  const user3 = await prisma.user.upsert({
    where: { email: 'sarah@drexel.edu' },
    update: {},
    create: {
      email: 'sarah@drexel.edu',
      supabaseId: 'sample-supabase-id-3',
      fullName: 'Sarah Johnson',
      country: 'USA',
      languages: ['English'],
      university: 'Drexel University',
      highSchool: 'Lincoln High School',
      major: 'Engineering',
      hobbies: ['Basketball', 'Hiking', 'Cooking'],
      bio: 'Engineering student who loves outdoor activities!',
    },
  });

  console.log('✅ Created users:', { user1, user2, user3 });

  // Create sample communities
  const existingUSA = await prisma.community.findFirst({
    where: { type: 'country', value: 'USA' },
  });
  const usaCommunity = existingUSA || await prisma.community.create({
    data: {
      name: 'American Students',
      description: 'Connect with other American students',
      type: 'country',
      value: 'USA',
    },
  });

  const existingSpanish = await prisma.community.findFirst({
    where: { type: 'language', value: 'Spanish' },
  });
  const spanishCommunity = existingSpanish || await prisma.community.create({
    data: {
      name: 'Spanish Speakers',
      description: 'Connect with Spanish-speaking students',
      type: 'language',
      value: 'Spanish',
    },
  });

  const existingBasketball = await prisma.community.findFirst({
    where: { type: 'interest', value: 'Basketball' },
  });
  const basketballCommunity = existingBasketball || await prisma.community.create({
    data: {
      name: 'Basketball Enthusiasts',
      description: 'For students who love basketball',
      type: 'interest',
      value: 'Basketball',
    },
  });

  console.log('✅ Created communities:', { usaCommunity, spanishCommunity, basketballCommunity });

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

