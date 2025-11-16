import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { prisma } from '../lib/prisma.js';
import { z } from 'zod';

const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  date: z.string().datetime(),
});

export async function getEvents(req: AuthRequest, res: Response) {
  try {
    const { upcoming } = req.query;

    const where: any = {};
    if (upcoming === 'true') {
      where.date = {
        gte: new Date(),
      };
    }

    const events = await prisma.event.findMany({
      where,
      include: {
        creator: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
        _count: {
          select: {
            participants: true,
          },
        },
      },
      orderBy: {
        date: 'asc',
      },
    });

    res.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to get events' });
  }
}

export async function getEvent(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
            country: true,
            university: true,
          },
        },
        participants: {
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
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to get event' });
  }
}

export async function createEvent(req: AuthRequest, res: Response) {
  try {
    const { title, description, location, date } = createEventSchema.parse(req.body);

    const event = await prisma.event.create({
      data: {
        title,
        description,
        location,
        date: new Date(date),
        creatorId: req.user!.id,
      },
      include: {
        creator: {
          select: {
            id: true,
            fullName: true,
            profilePicture: true,
          },
        },
      },
    });

    res.status(201).json(event);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation error', details: error.errors });
    }
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
}

export async function joinEvent(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if already a participant
    const existingParticipant = await prisma.eventParticipant.findUnique({
      where: {
        eventId_userId: {
          eventId: id,
          userId: req.user!.id,
        },
      },
    });

    if (existingParticipant) {
      return res.status(400).json({ error: 'Already participating in this event' });
    }

    const participant = await prisma.eventParticipant.create({
      data: {
        eventId: id,
        userId: req.user!.id,
      },
      include: {
        event: true,
      },
    });

    res.status(201).json(participant);
  } catch (error) {
    console.error('Join event error:', error);
    res.status(500).json({ error: 'Failed to join event' });
  }
}

export async function leaveEvent(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;

    const participant = await prisma.eventParticipant.findUnique({
      where: {
        eventId_userId: {
          eventId: id,
          userId: req.user!.id,
        },
      },
    });

    if (!participant) {
      return res.status(404).json({ error: 'Not participating in this event' });
    }

    await prisma.eventParticipant.delete({
      where: {
        eventId_userId: {
          eventId: id,
          userId: req.user!.id,
        },
      },
    });

    res.json({ message: 'Left event successfully' });
  } catch (error) {
    console.error('Leave event error:', error);
    res.status(500).json({ error: 'Failed to leave event' });
  }
}

