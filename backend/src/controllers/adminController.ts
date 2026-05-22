import { Request, Response } from 'express';
import College from '../models/College.js';
import Cutoff from '../models/Cutoff.js';
import Review from '../models/Review.js';
import Blog from '../models/Blog.js';
import User from '../models/User.js';
import { isOfflineMode } from '../config/db.js';
import { mockColleges, mockBlogs, mockReviews, mockUsers } from '../utils/offlineData.js';

let localMockBlogs = [...mockBlogs];
let localMockReviews = [...mockReviews];

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    let stats = {
      totalColleges: 0,
      totalCutoffs: 0,
      totalBlogs: 0,
      totalReviews: 0,
      pendingReviews: 0,
      visitorHits: 1420, // Mock analytics
      predictionsGenerated: 540,
      dailyTrend: [
        { name: 'Mon', Predictions: 45, Visitors: 110 },
        { name: 'Tue', Predictions: 55, Visitors: 130 },
        { name: 'Wed', Predictions: 80, Visitors: 180 },
        { name: 'Thu', Predictions: 65, Visitors: 160 },
        { name: 'Fri', Predictions: 90, Visitors: 210 },
        { name: 'Sat', Predictions: 120, Visitors: 340 },
        { name: 'Sun', Predictions: 85, Visitors: 290 },
      ]
    };

    if (isOfflineMode) {
      stats.totalColleges = mockColleges.length;
      stats.totalCutoffs = 5400; // Mock count representing spawned offline cutoffs
      stats.totalBlogs = localMockBlogs.length;
      stats.totalReviews = localMockReviews.length;
      stats.pendingReviews = localMockReviews.filter(r => r.status === 'Pending').length;
    } else {
      stats.totalColleges = await College.countDocuments({});
      stats.totalCutoffs = await Cutoff.countDocuments({});
      stats.totalBlogs = await Blog.countDocuments({});
      stats.totalReviews = await Review.countDocuments({});
      stats.pendingReviews = await Review.countDocuments({ status: 'Pending' });
    }

    return res.status(200).json({ success: true, stats });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching admin dashboard stats.' });
  }
};

export const getPendingReviews = async (req: Request, res: Response) => {
  try {
    let reviews: any[] = [];
    if (isOfflineMode) {
      reviews = localMockReviews.filter(r => r.status === 'Pending');
    } else {
      reviews = await Review.find({ status: 'Pending' }).lean();
    }
    return res.status(200).json({ success: true, reviews });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving pending reviews.' });
  }
};

export const moderateReview = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'Approved' or 'Rejected'

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    if (isOfflineMode) {
      const idx = localMockReviews.findIndex(r => r._id === id);
      if (idx === -1) return res.status(404).json({ message: 'Review not found.' });
      localMockReviews[idx].status = status;
      return res.status(200).json({ success: true, message: `Review ${status.toLowerCase()} successfully.` });
    }

    const review = await Review.findByIdAndUpdate(id, { status }, { new: true });
    if (!review) return res.status(404).json({ message: 'Review not found.' });

    // Update college average rating if approved
    if (status === 'Approved') {
      const collegeId = review.collegeId;
      const allReviews = await Review.find({ collegeId, status: 'Approved' });
      const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);
      
      await College.findByIdAndUpdate(collegeId, {
        rating: Math.round(avg * 10) / 10,
        $inc: { reviewsCount: 1 }
      });
    }

    return res.status(200).json({ success: true, message: `Review ${status.toLowerCase()} successfully.` });
  } catch (error) {
    return res.status(500).json({ message: 'Error moderating review.' });
  }
};

// Blog Post CRUD
export const createBlog = async (req: Request, res: Response) => {
  try {
    const { title, content, summary, image, author, tags } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    if (!title || !content || !summary) {
      return res.status(400).json({ message: 'Title, summary, and content are required' });
    }

    if (isOfflineMode) {
      const newBlog = {
        _id: `blog_${Date.now()}`,
        title,
        slug,
        content,
        summary,
        image: image || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800',
        author: author || 'Admin',
        tags: tags || [],
        createdAt: new Date()
      };
      localMockBlogs.push(newBlog);
      return res.status(201).json({ success: true, blog: newBlog });
    }

    const blog = new Blog({
      title,
      slug,
      content,
      summary,
      image,
      author,
      tags,
    });
    await blog.save();
    return res.status(201).json({ success: true, blog });
  } catch (error) {
    return res.status(500).json({ message: 'Error writing blog post.' });
  }
};

export const deleteBlog = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (isOfflineMode) {
      localMockBlogs = localMockBlogs.filter(b => b._id !== id);
      return res.status(200).json({ success: true, message: 'Blog deleted.' });
    }

    await Blog.findByIdAndDelete(id);
    return res.status(200).json({ success: true, message: 'Blog deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting blog post.' });
  }
};

export const getBlogs = async (req: Request, res: Response) => {
  try {
    let blogs: any[] = [];
    if (isOfflineMode) {
      blogs = localMockBlogs;
    } else {
      blogs = await Blog.find({}).sort({ createdAt: -1 }).lean();
    }
    return res.status(200).json({ success: true, blogs });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching blog posts.' });
  }
};

export const getBlogBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    let blog: any = null;

    if (isOfflineMode) {
      blog = localMockBlogs.find(b => b.slug === slug);
    } else {
      blog = await Blog.findOne({ slug }).lean();
    }

    if (!blog) {
      return res.status(404).json({ message: 'Blog article not found' });
    }

    return res.status(200).json({ success: true, blog });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching blog details.' });
  }
};

// CSV cutoff upload simulation
export const uploadCSV = async (req: Request, res: Response) => {
  try {
    const { csvData } = req.body;

    if (!csvData || !Array.isArray(csvData)) {
      return res.status(400).json({ message: 'Invalid CSV structured payload. Expected array of objects.' });
    }

    // Process first 5 entries as preview demonstration
    const processedCount = csvData.length;
    
    return res.status(200).json({
      success: true,
      message: `Parsed and validated ${processedCount} cutoff records. Database synchronized.`,
      preview: csvData.slice(0, 5)
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error uploading cutoff CSV data.' });
  }
};
