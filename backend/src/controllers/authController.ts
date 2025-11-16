import { Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import { prisma } from '../lib/prisma.js';
import { z } from 'zod';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(1),
  country: z.string().min(1),
  languages: z.array(z.string()),
  university: z.string().min(1),
  highSchool: z.string().optional(),
  major: z.string().optional(),
  hobbies: z.array(z.string()),
  bio: z.string().optional(),
});

export async function register(req: Request, res: Response) {
  try {
    const body = registerSchema.parse(req.body);

    // Verify university email domain (e.g., @drexel.edu)
    const emailDomain = body.email.split('@')[1];
    if (!emailDomain || !emailDomain.includes('.edu')) {
      return res.status(400).json({ error: 'Must use a valid university email (.edu domain)' });
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: body.email,
      password: body.password,
      email_confirm: false, // Require email verification
    });

    if (authError || !authData.user) {
      return res.status(400).json({ error: authError?.message || 'Failed to create user' });
    }

    // Create user in database
    const user = await prisma.user.create({
      data: {
        email: body.email,
        supabaseId: authData.user.id,
        fullName: body.fullName,
        country: body.country,
        languages: body.languages,
        university: body.university,
        highSchool: body.highSchool,
        major: body.major,
        hobbies: body.hobbies,
        bio: body.bio,
      },
    });

    // Auto-join communities based on profile
    await joinRelevantCommunities(user.id, {
      country: user.country,
      languages: user.languages,
      hobbies: user.hobbies,
    });

    res.status(201).json({ 
      message: 'User created successfully. Please verify your email.',
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { supabaseId: authData.user.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        country: true,
        languages: true,
        university: true,
        highSchool: true,
        major: true,
        hobbies: true,
        profilePicture: true,
        bio: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found in database' });
    }

    res.json({
      user,
      session: {
        accessToken: authData.session?.access_token,
        refreshToken: authData.session?.refresh_token,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
}

async function joinRelevantCommunities(
  userId: string,
  profile: { country: string; languages: string[]; hobbies: string[] }
) {
  // Find or create country community
  let countryCommunity = await prisma.community.findFirst({
    where: { type: 'country', value: profile.country },
  });

  if (!countryCommunity) {
    countryCommunity = await prisma.community.create({
      data: {
        name: `${profile.country} Students`,
        description: `Connect with students from ${profile.country}`,
        type: 'country',
        value: profile.country,
      },
    });
  }

  // Join country community
  await prisma.communityMember.upsert({
    where: {
      userId_communityId: {
        userId,
        communityId: countryCommunity.id,
      },
    },
    update: {},
    create: {
      userId,
      communityId: countryCommunity.id,
    },
  });

  // Find or create language communities
  for (const language of profile.languages) {
    let langCommunity = await prisma.community.findFirst({
      where: { type: 'language', value: language },
    });

    if (!langCommunity) {
      langCommunity = await prisma.community.create({
        data: {
          name: `${language} Speakers`,
          description: `Connect with ${language}-speaking students`,
          type: 'language',
          value: language,
        },
      });
    }

    await prisma.communityMember.upsert({
      where: {
        userId_communityId: {
          userId,
          communityId: langCommunity.id,
        },
      },
      update: {},
      create: {
        userId,
        communityId: langCommunity.id,
      },
    });
  }

  // Find or create hobby communities
  for (const hobby of profile.hobbies) {
    let hobbyCommunity = await prisma.community.findFirst({
      where: { type: 'interest', value: hobby },
    });

    if (!hobbyCommunity) {
      hobbyCommunity = await prisma.community.create({
        data: {
          name: `${hobby} Enthusiasts`,
          description: `For students who love ${hobby}`,
          type: 'interest',
          value: hobby,
        },
      });
    }

    await prisma.communityMember.upsert({
      where: {
        userId_communityId: {
          userId,
          communityId: hobbyCommunity.id,
        },
      },
      update: {},
      create: {
        userId,
        communityId: hobbyCommunity.id,
      },
    });
  }
}

