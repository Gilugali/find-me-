export interface User {
  id: string;
  email: string;
  fullName: string;
  country: string;
  languages: string[];
  university: string;
  highSchool?: string;
  major?: string;
  hobbies: string[];
  profilePicture?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'rejected';
  sender?: User;
  receiver?: User;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  chatRoomId: string;
  senderId: string;
  content: string;
  sender?: User;
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  description?: string;
  type: 'country' | 'language' | 'interest';
  value: string;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  date: string;
  creatorId: string;
  creator?: User;
  createdAt: string;
  updatedAt: string;
}

