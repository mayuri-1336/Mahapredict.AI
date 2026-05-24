'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  cetPercentile?: number;
  jeePercentile?: number;
  category: string;
  gender: string;
  homeUniversity: string;
  tfws: boolean;
  ews: boolean;
}

interface AppContextType {
  token: string | null;
  user: UserProfile | null;
  theme: 'dark' | 'light';
  savedColleges: string[];
  isAuthLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; message?: string; user?: UserProfile }>;
  registerUser: (name: string, email: string, pass: string) => Promise<{ success: boolean; message?: string; user?: UserProfile }>;
  loginWithGoogle: (email: string, pass: string, name?: string) => Promise<{ success: boolean; message?: string; user?: UserProfile }>;
  logout: () => void;
  updateProfile: (profileData: Partial<UserProfile>) => Promise<boolean>;
  toggleBookmark: (collegeId: string) => Promise<boolean>;
  toggleTheme: () => void;
  apiUrl: string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [savedColleges, setSavedColleges] = useState<string[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    // Sync states from local storage on mount
    const storedToken = localStorage.getItem('cp_token');
    const storedUser = localStorage.getItem('cp_user');
    const storedTheme = localStorage.getItem('cp_theme') as 'dark' | 'light';

    if (storedToken) setToken(storedToken);
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setSavedColleges(parsedUser.savedColleges || []);
    }
    if (storedTheme) {
      setTheme(storedTheme);
    } else {
      localStorage.setItem('cp_theme', 'dark');
    }
    setIsAuthLoading(false);
  }, []);

  useEffect(() => {
    // Apply theme to document root
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('cp_theme', theme);
  }, [theme]);

  const login = async (email: string, pass: string) => {
    try {
      const res = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed.');
      }
      setToken(data.token);
      setUser(data.user);
      setSavedColleges(data.user.savedColleges || []);
      localStorage.setItem('cp_token', data.token);
      localStorage.setItem('cp_user', JSON.stringify(data.user));
      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const registerUser = async (name: string, email: string, pass: string) => {
    try {
      const res = await fetch(`${apiUrl}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }
      setToken(data.token);
      setUser(data.user);
      setSavedColleges([]);
      localStorage.setItem('cp_token', data.token);
      localStorage.setItem('cp_user', JSON.stringify(data.user));
      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const loginWithGoogle = async (email: string, pass: string, name?: string) => {
    try {
      const res = await fetch(`${apiUrl}/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: pass, name }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Google authentication failed.');
      }
      setToken(data.token);
      setUser(data.user);
      setSavedColleges(data.user.savedColleges || []);
      localStorage.setItem('cp_token', data.token);
      localStorage.setItem('cp_user', JSON.stringify(data.user));
      return { success: true, user: data.user };
    } catch (err: any) {
      return { success: false, message: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setSavedColleges([]);
    localStorage.removeItem('cp_token');
    localStorage.removeItem('cp_user');
  };

  const updateProfile = async (profileData: Partial<UserProfile>) => {
    if (!token) return false;
    try {
      const res = await fetch(`${apiUrl}/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const updated = { ...user, ...data.user };
        setUser(updated);
        localStorage.setItem('cp_user', JSON.stringify(updated));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to update profile:', err);
      return false;
    }
  };

  const toggleBookmark = async (collegeId: string) => {
    if (!token) {
      // Guest local bookmarks fallback
      let updated: string[];
      if (savedColleges.includes(collegeId)) {
        updated = savedColleges.filter(id => id !== collegeId);
      } else {
        updated = [...savedColleges, collegeId];
      }
      setSavedColleges(updated);
      if (user) {
        const updatedUser = { ...user, savedColleges: updated };
        setUser(updatedUser);
        localStorage.setItem('cp_user', JSON.stringify(updatedUser));
      }
      return true;
    }

    const isBookmarked = savedColleges.includes(collegeId);
    const endpoint = isBookmarked ? '/auth/bookmark/remove' : '/auth/bookmark';
    try {
      const res = await fetch(`${apiUrl}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ collegeId }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSavedColleges(data.savedColleges);
        if (user) {
          const updatedUser = { ...user, savedColleges: data.savedColleges };
          setUser(updatedUser);
          localStorage.setItem('cp_user', JSON.stringify(updatedUser));
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Bookmark update failed:', err);
      return false;
    }
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <AppContext.Provider
      value={{
        token,
        user,
        theme,
        savedColleges,
        isAuthLoading,
        login,
        registerUser,
        loginWithGoogle,
        logout,
        updateProfile,
        toggleBookmark,
        toggleTheme,
        apiUrl,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
