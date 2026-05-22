import { Router } from 'express';
import { 
  register, 
  login, 
  googleLogin,
  getProfile, 
  updateProfile, 
  bookmarkCollege, 
  removeBookmark, 
  getSavedColleges 
} from '../controllers/authController.js';
import { 
  getColleges, 
  getCollegeById, 
  addReview, 
  getCutoffTrends 
} from '../controllers/collegeController.js';
import { predictColleges, getPredictionsCount } from '../controllers/predictorController.js';
import { handleAIChat } from '../controllers/aiController.js';
import { 
  getDashboardStats, 
  getPendingReviews, 
  moderateReview, 
  createBlog, 
  deleteBlog, 
  getBlogs, 
  getBlogBySlug, 
  uploadCSV 
} from '../controllers/adminController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

// ==========================================
// AUTHENTICATION & PROFILE
// ==========================================
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/google', googleLogin);
router.get('/auth/profile', authenticateToken, getProfile);
router.put('/auth/profile', authenticateToken, updateProfile);
router.post('/auth/bookmark', authenticateToken, bookmarkCollege);
router.post('/auth/bookmark/remove', authenticateToken, removeBookmark);
router.get('/auth/bookmarks', authenticateToken, getSavedColleges);

// ==========================================
// PREDICTOR ALGORITHM ENGINE
// ==========================================
router.post('/predict', predictColleges);
router.get('/stats/predictions-count', getPredictionsCount);

// ==========================================
// COLLEGE SEARCH & RATINGS & TRENDS
// ==========================================
router.get('/colleges', getColleges);
router.get('/colleges/:id', getCollegeById);
router.post('/colleges/:id/review', authenticateToken, addReview);
router.post('/trends', getCutoffTrends);

// ==========================================
// AI COUNSELLOR CHATBOT
// ==========================================
router.post('/ai/chat', handleAIChat);

// ==========================================
// BLOGS (PUBLIC SEARCH)
// ==========================================
router.get('/blogs', getBlogs);
router.get('/blogs/:slug', getBlogBySlug);

// ==========================================
// ADMIN DASHBOARD
// ==========================================
router.get('/admin/stats', authenticateToken, requireAdmin, getDashboardStats);
router.get('/admin/reviews/pending', authenticateToken, requireAdmin, getPendingReviews);
router.post('/admin/reviews/:id/moderate', authenticateToken, requireAdmin, moderateReview);
router.post('/admin/blogs', authenticateToken, requireAdmin, createBlog);
router.delete('/admin/blogs/:id', authenticateToken, requireAdmin, deleteBlog);
router.post('/admin/upload-cutoffs', authenticateToken, requireAdmin, uploadCSV);

export default router;
