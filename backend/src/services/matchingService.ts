import { prisma } from '../lib/prisma.js';

interface MatchScore {
  userId: string;
  score: number;
  reasons: string[];
}

export async function findMatches(userId: string, filters?: {
  country?: string;
  language?: string;
  hobby?: string;
}) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Get all users except current user
  let allUsers = await prisma.user.findMany({
    where: {
      id: { not: userId },
    },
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
    },
  });

  // Apply filters
  if (filters?.country) {
    allUsers = allUsers.filter(u => u.country === filters.country);
  }
  if (filters?.language) {
    allUsers = allUsers.filter(u => u.languages.includes(filters.language!));
  }
  if (filters?.hobby) {
    allUsers = allUsers.filter(u => u.hobbies.includes(filters.hobby!));
  }

  // Calculate match scores
  const matches: MatchScore[] = allUsers.map(targetUser => {
    let score = 0;
    const reasons: string[] = [];

    // Country match (high weight)
    if (user.country === targetUser.country) {
      score += 30;
      reasons.push('Same country');
    }

    // Language matches (medium weight)
    const commonLanguages = user.languages.filter(lang => 
      targetUser.languages.includes(lang)
    );
    if (commonLanguages.length > 0) {
      score += commonLanguages.length * 20;
      reasons.push(`Speak ${commonLanguages.join(', ')}`);
    }

    // Hobby matches (medium weight)
    const commonHobbies = user.hobbies.filter(hobby => 
      targetUser.hobbies.includes(hobby)
    );
    if (commonHobbies.length > 0) {
      score += commonHobbies.length * 15;
      reasons.push(`Interested in ${commonHobbies.join(', ')}`);
    }

    // University match (high weight)
    if (user.university === targetUser.university) {
      score += 25;
      reasons.push('Same university');
    }

    // High school match (medium weight)
    if (user.highSchool && targetUser.highSchool && 
        user.highSchool === targetUser.highSchool) {
      score += 20;
      reasons.push('Same high school');
    }

    // Major match (low weight)
    if (user.major && targetUser.major && user.major === targetUser.major) {
      score += 10;
      reasons.push('Same major');
    }

    return {
      userId: targetUser.id,
      score,
      reasons,
    };
  });

  // Sort by score (highest first)
  matches.sort((a, b) => b.score - a.score);

  // Get top matches with user details
  const topMatches = matches
    .filter(m => m.score > 0) // Only include users with at least one match
    .slice(0, 50) // Top 50 matches
    .map(match => {
      const userData = allUsers.find(u => u.id === match.userId)!;
      return {
        ...userData,
        matchScore: match.score,
        matchReasons: match.reasons,
      };
    });

  return topMatches;
}

