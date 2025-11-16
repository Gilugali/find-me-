import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { prisma } from '../lib/prisma.js';

export async function getCommunities(req: AuthRequest, res: Response) {
  try {
    const { type } = req.query;

    const where: any = {};
    if (type && typeof type === 'string') {
      where.type = type;
    }

    const communities = await prisma.community.findMany({
      where,
      include: {
        _count: {
          select: {
            members: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    res.json({ communities });
  } catch (error) {
    console.error('Get communities error:', error);
    res.status(500).json({ error: 'Failed to get communities' });
  }
}

export async function getCommunity(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const community = await prisma.community.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                profilePicture: true,
                country: true,
                university: true,
              },
            },
          },
        },
        _count: {
          select: {
            members: true,
          },
        },
      },
    });

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    res.json(community);
  } catch (error) {
    console.error('Get community error:', error);
    res.status(500).json({ error: 'Failed to get community' });
  }
}

export async function joinCommunity(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const community = await prisma.community.findUnique({
      where: { id },
    });

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    // Check if already a member
    const existingMember = await prisma.communityMember.findUnique({
      where: {
        userId_communityId: {
          userId: req.user!.id,
          communityId: id,
        },
      },
    });

    if (existingMember) {
      return res.status(400).json({ error: 'Already a member of this community' });
    }

    const membership = await prisma.communityMember.create({
      data: {
        userId: req.user!.id,
        communityId: id,
      },
      include: {
        community: true,
      },
    });

    res.status(201).json(membership);
  } catch (error) {
    console.error('Join community error:', error);
    res.status(500).json({ error: 'Failed to join community' });
  }
}

export async function leaveCommunity(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const membership = await prisma.communityMember.findUnique({
      where: {
        userId_communityId: {
          userId: req.user!.id,
          communityId: id,
        },
      },
    });

    if (!membership) {
      return res.status(404).json({ error: 'Not a member of this community' });
    }

    await prisma.communityMember.delete({
      where: {
        userId_communityId: {
          userId: req.user!.id,
          communityId: id,
        },
      },
    });

    res.json({ message: 'Left community successfully' });
  } catch (error) {
    console.error('Leave community error:', error);
    res.status(500).json({ error: 'Failed to leave community' });
  }
}

export async function getMyCommunities(req: AuthRequest, res: Response) {
  try {
    const memberships = await prisma.communityMember.findMany({
      where: {
        userId: req.user!.id,
      },
      include: {
        community: {
          include: {
            _count: {
              select: {
                members: true,
              },
            },
          },
        },
      },
    });

    const communities = memberships.map(m => m.community);

    res.json({ communities });
  } catch (error) {
    console.error('Get my communities error:', error);
    res.status(500).json({ error: 'Failed to get communities' });
  }
}

