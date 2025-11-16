import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { prisma } from '../lib/prisma.js';
import { z } from 'zod';

const sendFriendRequestSchema = z.object({
  receiverId: z.string().uuid(),
});

export async function sendFriendRequest(req: AuthRequest, res: Response) {
  try {
    const { receiverId } = sendFriendRequestSchema.parse(req.body);

    if (receiverId === req.user!.id) {
      return res.status(400).json({ error: 'Cannot send friend request to yourself' });
    }

    // Check if receiver exists
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if request already exists
    const existingRequest = await prisma.friendRequest.findFirst({
      where: {
        OR: [
          { senderId: req.user!.id, receiverId },
          { senderId: receiverId, receiverId: req.user!.id },
        ],
      },
    });

    if (existingRequest) {
      return res.status(400).json({ 
        error: 'Friend request already exists',
        request: existingRequest,
      });
    }

    const friendRequest = await prisma.friendRequest.create({
      data: {
        senderId: req.user!.id,
        receiverId,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
        receiver: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
      },
    });

    res.status(201).json(friendRequest);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Send friend request error:', error);
    res.status(500).json({ error: 'Failed to send friend request' });
  }
}

export async function getFriendRequests(req: AuthRequest, res: Response) {
  try {
    const { status } = req.query;

    const where: any = {
      OR: [
        { senderId: req.user!.id },
        { receiverId: req.user!.id },
      ],
    };

    if (status && typeof status === 'string') {
      where.status = status;
    }

    const requests = await prisma.friendRequest.findMany({
      where,
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
            country: true,
            university: true,
          },
        },
        receiver: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
            country: true,
            university: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ requests });
  } catch (error) {
    console.error('Get friend requests error:', error);
    res.status(500).json({ error: 'Failed to get friend requests' });
  }
}

export async function respondToFriendRequest(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!['accept', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be "accept" or "reject"' });
    }

    const friendRequest = await prisma.friendRequest.findUnique({
      where: { id },
    });

    if (!friendRequest) {
      return res.status(404).json({ error: 'Friend request not found' });
    }

    if (friendRequest.receiverId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to respond to this request' });
    }

    if (friendRequest.status !== 'pending') {
      return res.status(400).json({ error: 'Friend request already processed' });
    }

    const status = action === 'accept' ? 'accepted' : 'rejected';

    const updatedRequest = await prisma.friendRequest.update({
      where: { id },
      data: { status },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
        receiver: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
      },
    });

    // If accepted, create a chat room for direct messaging
    if (status === 'accepted') {
      // Check if chat room already exists
      const existingRooms = await prisma.chatRoom.findMany({
        where: {
          type: 'direct',
        },
        include: {
          members: true,
        },
      });

      const existingRoom = existingRooms.find(room => {
        const memberIds = room.members.map(m => m.userId);
        return memberIds.includes(friendRequest.senderId) && 
               memberIds.includes(friendRequest.receiverId);
      });

      if (!existingRoom) {
        await prisma.chatRoom.create({
          data: {
            type: 'direct',
            members: {
              create: [
                { userId: friendRequest.senderId },
                { userId: friendRequest.receiverId },
              ],
            },
          },
        });
      }
    }

    res.json(updatedRequest);
  } catch (error) {
    console.error('Respond to friend request error:', error);
    res.status(500).json({ error: 'Failed to respond to friend request' });
  }
}

export async function getFriends(req: AuthRequest, res: Response) {
  try {
    const acceptedRequests = await prisma.friendRequest.findMany({
      where: {
        status: 'accepted',
        OR: [
          { senderId: req.user!.id },
          { receiverId: req.user!.id },
        ],
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
            fullName: true,
            country: true,
            languages: true,
            university: true,
            major: true,
            hobbies: true,
            profilePicture: true,
            bio: true,
          },
        },
        receiver: {
          select: {
            id: true,
            email: true,
            fullName: true,
            country: true,
            languages: true,
            university: true,
            major: true,
            hobbies: true,
            profilePicture: true,
            bio: true,
          },
        },
      },
    });

    const friends = acceptedRequests.map(request => {
      return request.senderId === req.user!.id ? request.receiver : request.sender;
    });

    res.json({ friends });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ error: 'Failed to get friends' });
  }
}

