import { Request, Response } from 'express';
import College from '../models/College.js';
import Cutoff from '../models/Cutoff.js';
import Prediction from '../models/Prediction.js';
import { isOfflineMode } from '../config/db.js';
import { mockColleges, getOfflineCutoffsCached } from '../utils/offlineData.js';
import { getPredictionCount, incrementPredictionCount } from '../utils/predictionCounter.js';

export const predictColleges = async (req: Request, res: Response) => {
  try {
    const {
      examType = 'MHT-CET',
      percentile,
      category = 'OPEN',
      gender = 'Male',
      homeUniversity = 'Pune',
      tfws = false,
      ews = false,
      branchPreference = 'All',
      capRound = 3,
      city = 'All',
      feesMax = 'All',
      autonomous = 'All',
      collegeType = 'All',
    } = req.body;

    if (percentile === undefined || percentile === null || isNaN(Number(percentile))) {
      return res.status(400).json({ message: 'Valid percentile is required' });
    }

    const userPercentile = Number(percentile);
    const roundNumber = Number(capRound) || 3;

    let colleges: any[] = [];
    let cutoffs: any[] = [];

    // 1. Fetch Colleges and Cutoffs based on Database Mode
    if (isOfflineMode) {
      colleges = mockColleges;
      cutoffs = getOfflineCutoffsCached();
    } else {
      colleges = await College.find({}).lean();
      cutoffs = await Cutoff.find({}).lean();
    }

    // Index colleges by ID for quick lookup
    const collegesMap = new Map();
    colleges.forEach(col => {
      collegesMap.set(col._id.toString(), col);
    });

    // 2. Identify eligible seat types
    // Rules:
    // MHT-CET Seat Types: e.g. GOPENH (General Open Home), GOPENO (General Open Other), LOPENH (Ladies Open Home)
    // Category mapping:
    let searchCategory = category;
    if (tfws) searchCategory = 'TFWS';
    else if (ews) searchCategory = 'EWS';

    const eligibleSeatTypes: string[] = [];

    if (examType === 'JEE') {
      // JEE seats are All India seats
      eligibleSeatTypes.push('AI');
    } else {
      // MHT-CET Seat Types
      // General Seats: G + Category + H/O
      // Ladies Seats: L + Category + H/O (only if gender is Female)
      const seatSuffixes: string[] = [];
      
      // Determine Home vs Other University
      // H: Home University, O: Other University
      // We will match both H and O but label them correctly, or filter by user's university vs college city
      seatSuffixes.push('H');
      seatSuffixes.push('O');

      if (searchCategory === 'TFWS') {
        eligibleSeatTypes.push('TFWS');
      } else if (searchCategory === 'EWS') {
        eligibleSeatTypes.push('EWS');
      } else {
        // e.g. GOPENH, GOPENO
        seatSuffixes.forEach(suff => {
          eligibleSeatTypes.push(`G${searchCategory}${suff}`);
          if (gender === 'Female') {
            eligibleSeatTypes.push(`L${searchCategory}${suff}`);
          }
        });
      }
    }

    // 3. Filter cutoffs
    let filteredCutoffs = cutoffs.filter(cut => {
      // Filter by Exam Type
      if (cut.examType !== examType) return false;

      // Filter by CAP Round
      if (cut.round !== roundNumber) return false;

      // Filter by Branch (if specified)
      if (branchPreference !== 'All') {
        if (Array.isArray(branchPreference)) {
          if (!branchPreference.includes(cut.branch)) return false;
        } else if (cut.branch !== branchPreference) {
          return false;
        }
      }

      // Filter by Category/Seat Type
      if (!eligibleSeatTypes.includes(cut.seatType)) return false;

      return true;
    });

    // 4. Match with Colleges and apply College filters
    const results: any[] = [];

    filteredCutoffs.forEach(cut => {
      const college = collegesMap.get(cut.collegeId.toString());
      if (!college) return;

      // Apply Location filter
      if (city !== 'All' && college.location !== city) return;

      // If user selected North Maharashtra University (Jalgaon), suggest colleges under that university only
      if (homeUniversity === 'Jalgaon' && college.location !== 'Jalgaon') return;

      // Apply Fees filter
      if (feesMax !== 'All' && college.fees > Number(feesMax)) return;

      // Apply Autonomous filter
      if (autonomous !== 'All') {
        const isAuto = autonomous === 'Autonomous';
        if (college.autonomous !== isAuto) return;
      }

      // Apply College Type filter (Govt vs Private)
      if (collegeType !== 'All' && college.type !== collegeType) return;

      // Determine home university status
      const isHomeUniversitySeat = cut.seatType.endsWith('H');
      const seatDescription = examType === 'JEE' 
        ? 'All India Merit Seat'
        : cut.seatType.startsWith('L')
          ? `Ladies ${category} (${isHomeUniversitySeat ? 'Home University' : 'Other University'})`
          : `${category} (${isHomeUniversitySeat ? 'Home University' : 'Other University'})`;

      // Home university score adjustment
      // If student belongs to Pune and seat is GOPENH in Pune college, they get preference.
      // If seat is GOPENO (Other university) or user is from Mumbai applying to Pune college, they get O seat.
      const userHomeMatchesCollege = (homeUniversity === college.location);
      if (examType === 'MHT-CET' && cut.seatType !== 'TFWS' && cut.seatType !== 'EWS') {
        // If candidate home university matches college, they get HU seats. If not, they get OHU seats.
        if (userHomeMatchesCollege && !isHomeUniversitySeat) return; // Skip OHU seat for HU candidate
        if (!userHomeMatchesCollege && isHomeUniversitySeat) return;  // Skip HU seat for OHU candidate
      }

      // Calculate Admission Probability
      const cutoffVal = cut.percentile;
      const diff = userPercentile - cutoffVal;

      let probability = 0;
      let status: 'Safe' | 'Moderate' | 'Dream' = 'Dream';

       if (diff >= 1.5) {
        probability = Math.min(99.9, 90 + (diff * 2));
        status = 'Safe';
      } else if (diff >= 0) {
        probability = 60 + (diff * 20);
        status = 'Safe';
      } else if (diff >= -0.5) {
        probability = 45 + (diff * 30);
        status = 'Moderate';
      } else if (diff >= -4.5) {
        probability = 10 + ((diff + 4.5) / 4.0) * 35;
        status = 'Dream';
      } else {
        probability = Math.max(1, 10 - Math.abs(diff) * 2.0);
        status = 'Dream';
      }

      probability = Math.round(probability * 10) / 10;

      // Filter out colleges where the admission probability is less than 10% (i.e. diff < -4.5%)
      // to ensure suggested colleges are realistic and actionable.
      if (probability < 10) return;

      results.push({
        collegeId: college._id,
        collegeName: college.name,
        code: college.code,
        location: college.location,
        type: college.type,
        autonomous: college.autonomous,
        fees: college.fees,
        placements: college.placements,
        ranking: college.ranking,
        branch: cut.branch,
        cutoffPercentile: cutoffVal,
        cutoffRank: cut.rank,
        seatType: cut.seatType,
        seatDescription,
        probability,
        status,
        round: cut.round,
        year: cut.year,
        image: college.image,
      });
    });

    // Sort: Safe first, then Moderate, then Dream. Within each, sort by Average package or percentile diff.
    results.sort((a, b) => {
      // Prioritize probability descending
      if (b.probability !== a.probability) {
        return b.probability - a.probability;
      }
      return (b.placements.averagePackage || 0) - (a.placements.averagePackage || 0);
    });

    // Deduplicate: Keep only the best matching seat type/cutoff for each college + branch combination
    const uniqueResults: any[] = [];
    const seen = new Set<string>();
    results.forEach(res => {
      const key = `${res.collegeId}_${res.branch}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueResults.push(res);
      }
    });

    // Limit to top 50 results
    const limitedResults = uniqueResults.slice(0, 50);

    // 5. Save prediction in database if user is logged in
    const authHeader = req.headers.authorization;
    if (authHeader && !isOfflineMode) {
      try {
        // Optional save to user prediction history
        // Real app pulls user ID from JWT, here we can save if userId is passed in body
        const { userId } = req.body;
        if (userId) {
          const predictionLog = new Prediction({
            userId,
            examType,
            percentile: userPercentile,
            category,
            gender,
            homeUniversity,
            results: limitedResults.map(r => ({
              collegeId: r.collegeId,
              collegeName: r.collegeName,
              branch: r.branch,
              cutoffPercentile: r.cutoffPercentile,
              rank: r.cutoffRank,
              round: r.round,
              year: r.year,
              probability: r.probability,
              status: r.status,
            })),
          });
          await predictionLog.save();
        }
      } catch (err) {
        console.error('Error logging prediction history:', err);
      }
    }

    await incrementPredictionCount();

    return res.status(200).json({
      success: true,
      offline: isOfflineMode,
      totalMatches: uniqueResults.length,
      predictions: limitedResults,
    });
  } catch (error: any) {
    console.error('Prediction Controller Error:', error);
    return res.status(500).json({ message: 'Internal server error during prediction calculation.' });
  }
};

export const getPredictionsCount = async (req: Request, res: Response) => {
  try {
    const count = await getPredictionCount();
    return res.status(200).json({ success: true, count });
  } catch (error) {
    console.error('Error fetching prediction count:', error);
    return res.status(500).json({ message: 'Internal server error fetching stats.' });
  }
};
