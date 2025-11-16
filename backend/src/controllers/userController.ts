import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { prisma } from '../lib/prisma.js';
import { z } from 'zod';

const updateProfileSchema = z.object({
  fullName: z.string().min(1).optional(),
  country: z.string().optional(),
  languages: z.array(z.string()).optional(),
  university: z.string().optional(),
  highSchool: z.string().optional(),
  major: z.string().optional(),
  hobbies: z.array(z.string()).optional(),
  profilePicture: z.string().url().optional(),
  bio: z.string().optional(),
});

export async function getCurrentUser(req: AuthRequest, res: Response) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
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
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
}

export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    const updates = updateProfileSchema.parse(req.body);

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: updates,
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
        updatedAt: true,
      },
    });

    res.json(user);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
}

export async function getUserById(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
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
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
}

