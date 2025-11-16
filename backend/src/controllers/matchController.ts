import { Response } from 'express';
import { AuthRequest } from '../types/index.js';
import { findMatches } from '../services/matchingService.js';

export async function getMatches(req: AuthRequest, res: Response) {
  try {
    const { country, language, hobby } = req.query;

    const filters: {
      country?: string;
      language?: string;
      hobby?: string;
    } = {};

    if (country && typeof country === 'string') {
      filters.country = country;
    }
    if (language && typeof language === 'string') {
      filters.language = language;
    }
    if (hobby && typeof hobby === 'string') {
      filters.hobby = hobby;
    }

    const matches = await findMatches(req.user!.id, filters);

    res.json({ matches });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Failed to get matches' });
  }
}

