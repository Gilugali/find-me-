const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const MOCK_MODE = true; // Bypass API calls in mock mode

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Mock mode - return mock data for development
  if (MOCK_MODE) {
    console.log(`[MOCK] ${options.method || 'GET'} ${endpoint}`);
    
    // Return appropriate mock data based on endpoint
    if (endpoint.includes('/matches')) {
      return {
        matches: [
          {
            id: 'match-1',
            email: 'user1@drexel.edu',
            fullName: 'John Doe',
            country: 'USA',
            languages: ['English'],
            university: 'Drexel University',
            major: 'Engineering',
            hobbies: ['Basketball', 'Reading'],
            matchScore: 85,
            matchReasons: ['Same country', 'Same university', 'Interested in Basketball'],
          },
          {
            id: 'match-2',
            email: 'user2@drexel.edu',
            fullName: 'Maria Garcia',
            country: 'Spain',
            languages: ['Spanish', 'English'],
            university: 'Drexel University',
            major: 'Business',
            hobbies: ['Dancing', 'Traveling'],
            matchScore: 70,
            matchReasons: ['Speak Spanish, English', 'Same university'],
          },
        ],
      } as T;
    }
    
    if (endpoint.includes('/users/me')) {
      return {
        id: 'mock-user-id',
        email: 'demo@drexel.edu',
        fullName: 'Demo User',
        country: 'USA',
        languages: ['English', 'Spanish'],
        university: 'Drexel University',
        highSchool: 'Demo High School',
        major: 'Computer Science',
        hobbies: ['Basketball', 'Reading', 'Gaming'],
        bio: 'This is a demo user for testing',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as T;
    }
    
    if (endpoint.includes('/chat/rooms')) {
      return { chatRooms: [] } as T;
    }
    
    if (endpoint.includes('/communities')) {
      return {
        communities: [
          { id: '1', name: 'American Students', type: 'country', value: 'USA', description: 'Connect with other American students' },
          { id: '2', name: 'Spanish Speakers', type: 'language', value: 'Spanish', description: 'Connect with Spanish-speaking students' },
        ],
      } as T;
    }
    
    if (endpoint.includes('/events')) {
      return { events: [] } as T;
    }
    
    if (endpoint.includes('/friends')) {
      return { friends: [] } as T;
    }
    
    // Default mock response
    return {} as T;
  }

  const token = localStorage.getItem('accessToken');
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

// Auth API
export const authAPI = {
  register: (data: any) => apiRequest('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  login: (data: { email: string; password: string }) => apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// User API
export const userAPI = {
  getCurrentUser: () => apiRequest('/api/users/me'),
  updateProfile: (data: any) => apiRequest('/api/users/me', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  getUserById: (id: string) => apiRequest(`/api/users/${id}`),
};

// Match API
export const matchAPI = {
  getMatches: (filters?: { country?: string; language?: string; hobby?: string }) => {
    const params = new URLSearchParams();
    if (filters?.country) params.append('country', filters.country);
    if (filters?.language) params.append('language', filters.language);
    if (filters?.hobby) params.append('hobby', filters.hobby);
    return apiRequest(`/api/matches?${params.toString()}`);
  },
};

// Friend API
export const friendAPI = {
  sendFriendRequest: (receiverId: string) => apiRequest('/api/friends/request', {
    method: 'POST',
    body: JSON.stringify({ receiverId }),
  }),
  getFriendRequests: (status?: string) => apiRequest(`/api/friends/requests${status ? `?status=${status}` : ''}`),
  respondToFriendRequest: (id: string, action: 'accept' | 'reject') => apiRequest(`/api/friends/requests/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ action }),
  }),
  getFriends: () => apiRequest('/api/friends'),
};

// Chat API
export const chatAPI = {
  getChatRooms: () => apiRequest('/api/chat/rooms'),
  getChatRoom: (id: string) => apiRequest(`/api/chat/rooms/${id}`),
  getMessages: (roomId: string, limit = 50, offset = 0) => 
    apiRequest(`/api/chat/rooms/${roomId}/messages?limit=${limit}&offset=${offset}`),
  createMessage: (chatRoomId: string, content: string) => apiRequest('/api/chat/messages', {
    method: 'POST',
    body: JSON.stringify({ chatRoomId, content }),
  }),
};

// Community API
export const communityAPI = {
  getCommunities: (type?: string) => apiRequest(`/api/communities${type ? `?type=${type}` : ''}`),
  getCommunity: (id: string) => apiRequest(`/api/communities/${id}`),
  joinCommunity: (id: string) => apiRequest(`/api/communities/${id}/join`, {
    method: 'POST',
  }),
  leaveCommunity: (id: string) => apiRequest(`/api/communities/${id}/leave`, {
    method: 'POST',
  }),
  getMyCommunities: () => apiRequest('/api/communities/my'),
};

// Event API
export const eventAPI = {
  getEvents: (upcoming?: boolean) => apiRequest(`/api/events${upcoming ? '?upcoming=true' : ''}`),
  getEvent: (id: string) => apiRequest(`/api/events/${id}`),
  createEvent: (data: any) => apiRequest('/api/events', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  joinEvent: (id: string) => apiRequest(`/api/events/${id}/join`, {
    method: 'POST',
  }),
  leaveEvent: (id: string) => apiRequest(`/api/events/${id}/leave`, {
    method: 'POST',
  }),
};

