import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import fs from 'fs';
import path from 'path';
import User from '../models/User.js';
import College from '../models/College.js';
import { isOfflineMode } from '../config/db.js';
import { mockUsers, mockColleges } from '../utils/offlineData.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_cet_key';

const mockUsersFilePath = path.join(process.cwd(), 'local_mock_users.json');

// Helper to save users (updated)
const saveLocalMockUsers = (users: any[]) => {
  try {
    fs.writeFileSync(mockUsersFilePath, JSON.stringify(users, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing local mock users file:', err);
  }
};

// Helper to load users
const loadLocalMockUsers = (): any[] => {
  try {
    if (fs.existsSync(mockUsersFilePath)) {
      const data = fs.readFileSync(mockUsersFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading local mock users file:', err);
  }
  // Initialize file
  saveLocalMockUsers(mockUsers);
  return [...mockUsers];
};

// Offline state simulation
let localMockUsers: any[] = loadLocalMockUsers();

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (isOfflineMode) {
      const exists = localMockUsers.find(u => u.email === email);
      if (exists) return res.status(400).json({ message: 'User already exists' });

      const newUser = {
        id: `user_${Date.now()}`,
        name,
        email,
        password, // Save password in mock mode
        role: 'user' as const,
        category: 'OPEN',
        gender: 'Male',
        homeUniversity: 'Pune',
        tfws: false,
        ews: false,
        minority: false,
        savedColleges: []
      };
      localMockUsers.push(newUser);
      saveLocalMockUsers(localMockUsers);
      
      const token = jwt.sign({ id: newUser.id, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(201).json({ success: true, token, user: newUser, offline: true });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: 'user',
    });

    await user.save();
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    
    return res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        category: user.category,
        gender: user.gender,
        homeUniversity: user.homeUniversity,
      },
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Server error during signup.' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (isOfflineMode) {
      const user = localMockUsers.find(u => u.email === email);
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });
      
      // For ease of mock demonstration, check if password matches user's password or default mock passwords
      const isValid = 
        password === user.password ||
        (user.role === 'admin' && password === 'admin123') || 
        (user.role === 'user' && password === 'user123') || 
        password === 'pass123';
      if (!isValid) return res.status(400).json({ message: 'Invalid credentials. Use student@gmail.com / user123' });

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(200).json({ success: true, token, user, offline: true });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Default admin fallback check if database seeded but something went wrong
    const isPassValid = await bcrypt.compare(password, user.password || '');
    if (!isPassValid) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        cetPercentile: user.cetPercentile,
        jeePercentile: user.jeePercentile,
        category: user.category,
        gender: user.gender,
        homeUniversity: user.homeUniversity,
        tfws: user.tfws,
        ews: user.ews,
        savedColleges: user.savedColleges,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Server error during login.' });
  }
};

export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    if (isOfflineMode) {
      let user = localMockUsers.find(u => u.email === email);
      
      if (user) {
        // User exists, verify password
        const isValid = 
          password === user.password ||
          (user.role === 'admin' && password === 'admin123') || 
          (user.role === 'user' && password === 'user123') || 
          password === 'pass123';
        if (!isValid) {
          return res.status(400).json({ message: 'Invalid credentials for this Google account.' });
        }
      } else {
        // User does not exist, auto-register
        user = {
          id: `user_${Date.now()}`,
          name: name || email.split('@')[0],
          email,
          password, // Save password in mock mode
          role: 'user' as const,
          category: 'OPEN',
          gender: 'Male',
          homeUniversity: 'Pune',
          tfws: false,
          ews: false,
          minority: false,
          savedColleges: []
        };
        localMockUsers.push(user);
        saveLocalMockUsers(localMockUsers);
      }

      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
      return res.status(200).json({ success: true, token, user, offline: true });
    }

    let user = await User.findOne({ email });
    if (user) {
      const isPassValid = await bcrypt.compare(password, user.password || '');
      if (!isPassValid) {
        return res.status(400).json({ message: 'Invalid credentials for this Google account.' });
      }
    } else {
      const hashedPassword = await bcrypt.hash(password, 10);
      user = new User({
        name: name || email.split('@')[0],
        email,
        password: hashedPassword,
        role: 'user',
      });
      await user.save();
    }

    const token = jwt.sign({ id: user._id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        cetPercentile: user.cetPercentile,
        jeePercentile: user.jeePercentile,
        category: user.category,
        gender: user.gender,
        homeUniversity: user.homeUniversity,
        tfws: user.tfws,
        ews: user.ews,
        savedColleges: user.savedColleges,
      },
    });
  } catch (error) {
    console.error('Google login error:', error);
    return res.status(500).json({ message: 'Server error during Google authentication.' });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    if (isOfflineMode) {
      const user = localMockUsers.find(u => u.id === userId);
      if (!user) return res.status(404).json({ message: 'User not found' });
      return res.status(200).json({ success: true, user, offline: true });
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ message: 'Server error retrieving profile.' });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const updates = req.body;

    if (isOfflineMode) {
      const idx = localMockUsers.findIndex(u => u.id === userId);
      if (idx === -1) return res.status(404).json({ message: 'User not found' });
      
      localMockUsers[idx] = { ...localMockUsers[idx], ...updates };
      saveLocalMockUsers(localMockUsers);
      return res.status(200).json({ success: true, user: localMockUsers[idx], offline: true });
    }

    const user = await User.findByIdAndUpdate(userId, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    return res.status(200).json({ success: true, user });
  } catch (error) {
    return res.status(500).json({ message: 'Server error updating profile.' });
  }
};

export const bookmarkCollege = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { collegeId } = req.body;

    if (!collegeId) return res.status(400).json({ message: 'College ID is required' });

    if (isOfflineMode) {
      const idx = localMockUsers.findIndex(u => u.id === userId);
      if (idx === -1) return res.status(404).json({ message: 'User not found' });
      
      const collegeExists = mockColleges.some(c => c._id === collegeId);
      if (!collegeExists) return res.status(404).json({ message: 'College not found' });

      const bookmarks = localMockUsers[idx].savedColleges || [];
      if (!bookmarks.includes(collegeId)) {
        bookmarks.push(collegeId);
      }
      localMockUsers[idx].savedColleges = bookmarks;
      saveLocalMockUsers(localMockUsers);

      return res.status(200).json({ success: true, savedColleges: bookmarks, offline: true });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!user.savedColleges.includes(collegeId)) {
      user.savedColleges.push(collegeId);
      await user.save();
    }

    return res.status(200).json({ success: true, savedColleges: user.savedColleges });
  } catch (error) {
    return res.status(500).json({ message: 'Server error bookmarking college.' });
  }
};

export const removeBookmark = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { collegeId } = req.body;

    if (!collegeId) return res.status(400).json({ message: 'College ID is required' });

    if (isOfflineMode) {
      const idx = localMockUsers.findIndex(u => u.id === userId);
      if (idx === -1) return res.status(404).json({ message: 'User not found' });

      let bookmarks = localMockUsers[idx].savedColleges || [];
      bookmarks = bookmarks.filter((id: any) => id !== collegeId);
      localMockUsers[idx].savedColleges = bookmarks;
      saveLocalMockUsers(localMockUsers);

      return res.status(200).json({ success: true, savedColleges: bookmarks, offline: true });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.savedColleges = user.savedColleges.filter((id: any) => id.toString() !== collegeId);
    await user.save();

    return res.status(200).json({ success: true, savedColleges: user.savedColleges });
  } catch (error) {
    return res.status(500).json({ message: 'Server error removing bookmark.' });
  }
};

export const getSavedColleges = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    if (isOfflineMode) {
      const user = localMockUsers.find(u => u.id === userId);
      if (!user) return res.status(404).json({ message: 'User not found' });

      const bookmarks = user.savedColleges || [];
      const savedList = mockColleges.filter(col => bookmarks.includes(col._id));
      return res.status(200).json({ success: true, savedColleges: savedList, offline: true });
    }

    const user = await User.findById(userId).populate('savedColleges');
    if (!user) return res.status(404).json({ message: 'User not found' });

    return res.status(200).json({ success: true, savedColleges: user.savedColleges });
  } catch (error) {
    return res.status(500).json({ message: 'Server error fetching bookmarked colleges.' });
  }
};
