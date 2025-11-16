import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { authAPI, userAPI } from '../lib/api';
import { User } from '../types';

// Mock mode - bypass Supabase for development
const MOCK_MODE = true;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  country: string;
  languages: string[];
  university: string;
  highSchool?: string;
  major?: string;
  hobbies: string[];
  bio?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (MOCK_MODE) {
      // Mock user for development
      const mockUser: User = {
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
      };
      setUser(mockUser);
      localStorage.setItem('accessToken', 'mock-token');
      setLoading(false);
      return;
    }

    // Check if Supabase is configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const isConfigured = supabaseUrl && 
      supabaseUrl !== 'your_supabase_project_url' &&
      (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'));

    if (!isConfigured) {
      setLoading(false);
      return;
    }

    // Check for existing session
    checkSession();
    
    // Listen for auth changes
    let subscription: { unsubscribe: () => void } | null = null;
    
    try {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (session) {
          localStorage.setItem('accessToken', session.access_token);
          await loadUser();
        } else {
          localStorage.removeItem('accessToken');
          setUser(null);
        }
      });
      subscription = data;
    } catch (error) {
      console.error('Error setting up auth listener:', error);
      setLoading(false);
    }

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, []);

  async function checkSession() {
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const isConfigured = supabaseUrl && 
        supabaseUrl !== 'your_supabase_project_url' &&
        (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'));

      if (!isConfigured) {
        setLoading(false);
        return;
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        localStorage.setItem('accessToken', session.access_token);
        await loadUser();
      }
    } catch (error) {
      console.error('Session check error:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadUser() {
    try {
      const userData = await userAPI.getCurrentUser();
      setUser(userData as User);
    } catch (error) {
      console.error('Load user error:', error);
      setUser(null);
    }
  }

  async function login(email: string, password: string) {
    if (MOCK_MODE) {
      // Mock login - just set the mock user
      const mockUser: User = {
        id: 'mock-user-id',
        email: email || 'demo@drexel.edu',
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
      };
      setUser(mockUser);
      localStorage.setItem('accessToken', 'mock-token');
      return;
    }

    try {
      const response = await authAPI.login({ email, password }) as any;
      if (response.session?.accessToken) {
        localStorage.setItem('accessToken', response.session.accessToken);
      }
      setUser(response.user);
    } catch (error: any) {
      console.error('Login error:', error);
      throw error;
    }
  }

  async function register(data: RegisterData) {
    if (MOCK_MODE) {
      // Mock register - create mock user from data
      const mockUser: User = {
        id: 'mock-user-id',
        email: data.email,
        fullName: data.fullName,
        country: data.country,
        languages: data.languages,
        university: data.university,
        highSchool: data.highSchool,
        major: data.major,
        hobbies: data.hobbies,
        bio: data.bio,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setUser(mockUser);
      localStorage.setItem('accessToken', 'mock-token');
      return;
    }

    try {
      await authAPI.register(data);
      // User will be logged in after email verification
    } catch (error: any) {
      console.error('Register error:', error);
      throw error;
    }
  }

  async function logout() {
    if (MOCK_MODE) {
      localStorage.removeItem('accessToken');
      setUser(null);
      return;
    }

    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const isConfigured = supabaseUrl && 
        supabaseUrl !== 'your_supabase_project_url' &&
        (supabaseUrl.startsWith('http://') || supabaseUrl.startsWith('https://'));

      if (isConfigured) {
        await supabase.auth.signOut();
      }
      localStorage.removeItem('accessToken');
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear local state even if Supabase call fails
      localStorage.removeItem('accessToken');
      setUser(null);
    }
  }

  async function refreshUser() {
    await loadUser();
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

