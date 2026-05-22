import { Request, Response } from 'express';
import College from '../models/College.js';
import Cutoff from '../models/Cutoff.js';
import Review from '../models/Review.js';
import { isOfflineMode } from '../config/db.js';
import { mockColleges, getOfflineCutoffsCached, mockReviews } from '../utils/offlineData.js';

let localMockReviews = [...mockReviews];

export const getColleges = async (req: Request, res: Response) => {
  try {
    const { search = '', location = 'All', autonomous = 'All', type = 'All' } = req.query;

    let colleges: any[] = [];
    if (isOfflineMode) {
      colleges = mockColleges;
    } else {
      colleges = await College.find({}).lean();
    }

    // Filter list
    let filtered = colleges.filter(col => {
      const nameMatch = col.name.toLowerCase().includes(String(search).toLowerCase()) ||
                        col.code.includes(String(search));
      const locMatch = location === 'All' || col.location === location;
      const typeMatch = type === 'All' || col.type === type;
      let autoMatch = true;
      if (autonomous !== 'All') {
        autoMatch = col.autonomous === (autonomous === 'Autonomous');
      }
      return nameMatch && locMatch && typeMatch && autoMatch;
    });

    return res.status(200).json({ success: true, count: filtered.length, colleges: filtered });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving colleges.' });
  }
};

export const getCollegeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    let college: any = null;
    let reviews: any[] = [];
    let cutoffs: any[] = [];

    if (isOfflineMode) {
      college = mockColleges.find(c => c._id === id);
      reviews = localMockReviews.filter(r => r.collegeId === id && r.status === 'Approved');
      cutoffs = getOfflineCutoffsCached().filter(c => c.collegeId === id);
    } else {
      college = await College.findById(id).lean();
      if (college) {
        reviews = await Review.find({ collegeId: id, status: 'Approved' }).lean();
        cutoffs = await Cutoff.find({ collegeId: id }).lean();
      }
    }

    if (!college) {
      return res.status(404).json({ message: 'College not found.' });
    }

    // Group cutoffs by Branch, Category, and Year to compute average trend
    const branchCutoffMap: Record<string, Record<string, Record<number, number>>> = {};
    cutoffs.forEach(c => {
      if (!branchCutoffMap[c.branch]) branchCutoffMap[c.branch] = {};
      if (!branchCutoffMap[c.branch][c.category]) branchCutoffMap[c.branch][c.category] = {};
      branchCutoffMap[c.branch][c.category][c.year] = c.percentile;
    });

    // Suggest similar colleges in the same location or rank range
    let allColleges: any[] = isOfflineMode ? mockColleges : await College.find({}).lean() as any;
    const similarColleges = allColleges
      .filter(col => col._id.toString() !== id && (col.location === college.location || Math.abs(((col.ranking?.national || 100) as number) - ((college.ranking?.national || 100) as number)) <= 30))
      .slice(0, 3);

    return res.status(200).json({
      success: true,
      college,
      reviews,
      trends: branchCutoffMap,
      similarColleges,
    });
  } catch (error) {
    console.error('Error fetching college details:', error);
    return res.status(500).json({ message: 'Error fetching college details.' });
  }
};

export const addReview = async (req: Request, res: Response) => {
  try {
    const { id: collegeId } = req.params;
    const { rating, comment } = req.body;
    const user = (req as any).user;

    if (!rating || !comment) {
      return res.status(400).json({ message: 'Rating and comment are required.' });
    }

    if (isOfflineMode) {
      const newReview = {
        _id: `rev_${Date.now()}`,
        collegeId,
        userId: user.id,
        userName: user.name || 'Anonymous Student',
        rating: Number(rating),
        comment,
        status: 'Approved' as const, // Auto-approve in offline mode for demonstration
        createdAt: new Date(),
      };
      localMockReviews.unshift(newReview);
      return res.status(201).json({ success: true, message: 'Review posted successfully (offline mode).', review: newReview });
    }

    const review = new Review({
      collegeId,
      userId: user.id,
      userName: user.name,
      rating: Number(rating),
      comment,
      status: 'Pending', // Needs admin approval in DB mode
    });

    await review.save();
    return res.status(201).json({ success: true, message: 'Review submitted. It will appear after admin approval.', review });
  } catch (error) {
    return res.status(500).json({ message: 'Error adding review.' });
  }
};

export const getCutoffTrends = async (req: Request, res: Response) => {
  try {
    const { collegeId, branch, category, examType = 'MHT-CET' } = req.body;

    if (!collegeId || !branch || !category) {
      return res.status(400).json({ message: 'CollegeId, branch, and category are required.' });
    }

    let cutoffs: any[] = [];
    if (isOfflineMode) {
      cutoffs = getOfflineCutoffsCached();
    } else {
      cutoffs = await Cutoff.find({ collegeId }).lean();
    }

    // Filter cutoffs for college, branch, category, examType
    const matchingCutoffs = cutoffs.filter(c => 
      c.collegeId.toString() === collegeId.toString() &&
      c.branch === branch &&
      c.category === category &&
      c.examType === examType
    );

    // Group cutoffs by year and CAP round
    const chartData: Record<number, Record<string, number>> = {};
    matchingCutoffs.forEach(c => {
      if (!chartData[c.year]) chartData[c.year] = {};
      chartData[c.year][`Round ${c.round}`] = c.percentile;
    });

    // Format for Recharts: [{ year: 2023, Round 1: 98.2, Round 2: 97.8, Round 3: 97.5 }]
    const formattedData = Object.keys(chartData).map(yrStr => {
      const yr = Number(yrStr);
      return {
        year: yr,
        ...chartData[yr]
      };
    }).sort((a, b) => a.year - b.year);

    return res.status(200).json({
      success: true,
      trends: formattedData,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching cutoff trends.' });
  }
};
