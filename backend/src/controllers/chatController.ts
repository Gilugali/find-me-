import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { prisma } from '../lib/prisma.js';
import { z } from 'zod';

const createMessageSchema = z.object({
  chatRoomId: z.string().uuid(),
  content: z.string().min(1),
});

export async function getChatRooms(req: AuthRequest, res: Response) {
  try {
    const chatRooms = await prisma.chatRoom.findMany({
      where: {
        members: {
          some: {
            userId: req.user!.id,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                fullName: true,
                profilePicture: true,
              },
            },
          },
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
        _count: {
          select: {
            messages: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.json({ chatRooms });
  } catch (error) {
    console.error('Get chat rooms error:', error);
    res.status(500).json({ error: 'Failed to get chat rooms' });
  }
}

export async function getChatRoom(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const chatRoom = await prisma.chatRoom.findFirst({
      where: {
        id,
        members: {
          some: {
            userId: req.user!.id,
          },
        },
      },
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
      },
    });

    if (!chatRoom) {
      return res.status(404).json({ error: 'Chat room not found' });
    }

    res.json(chatRoom);
  } catch (error) {
    console.error('Get chat room error:', error);
    res.status(500).json({ error: 'Failed to get chat room' });
  }
}

export async function getMessages(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const { limit = '50', offset = '0' } = req.query;

    // Verify user is member of chat room
    const chatRoom = await prisma.chatRoom.findFirst({
      where: {
        id,
        members: {
          some: {
            userId: req.user!.id,
          },
        },
      },
    });

    if (!chatRoom) {
      return res.status(404).json({ error: 'Chat room not found' });
    }

    const messages = await prisma.chatMessage.findMany({
      where: { chatRoomId: id },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string),
    });

    res.json({ messages: messages.reverse() }); // Reverse to show oldest first
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
}

export async function createMessage(req: AuthRequest, res: Response) {
  try {
    const { chatRoomId, content } = createMessageSchema.parse(req.body);

    // Verify user is member of chat room
    const chatRoom = await prisma.chatRoom.findFirst({
      where: {
        id: chatRoomId,
        members: {
          some: {
            userId: req.user!.id,
          },
        },
      },
    });

    if (!chatRoom) {
      return res.status(404).json({ error: 'Chat room not found' });
    }

    const message = await prisma.chatMessage.create({
      data: {
        chatRoomId,
        senderId: req.user!.id,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
      },
    });

    // Update chat room updatedAt
    await prisma.chatRoom.update({
      where: { id: chatRoomId },
      data: { updatedAt: new Date() },
    });

    res.status(201).json(message);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create message error:', error);
    res.status(500).json({ error: 'Failed to create message' });
  }
}

