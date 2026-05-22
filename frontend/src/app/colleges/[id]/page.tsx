'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '../../../context/AppContext';
import { 
  Building2, MapPin, DollarSign, Award, ShieldCheck, 
  Users, BarChart3, Star, Clock, Globe, ArrowLeft,
  BookOpen, PlusCircle, CheckCircle, RefreshCw, MessageSquare
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer, BarChart, Bar
} from 'recharts';

interface CollegeDetails {
  _id: string;
  name: string;
  code: string;
  location: string;
  type: string;
  autonomous: boolean;
  fees: number;
  hostelFees: number;
  placements: {
    highestPackage: number;
    averagePackage: number;
    placementRate: number;
  };
  ranking: {
    state?: number;
    national?: number;
  };
  facilities: string[];
  logo?: string;
  image?: string;
  seatMatrix: { branch: string; intake: number }[];
  rating: number;
  reviewsCount: number;
  description: string;
  website: string;
}

interface CollegeReview {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function CollegeDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { token, user, toggleBookmark, savedColleges, apiUrl } = useApp();
  const collegeId = params.id as string;

  const [activeTab, setActiveTab] = useState<'overview' | 'cutoffs' | 'placements' | 'reviews'>('overview');
  const [college, setCollege] = useState<CollegeDetails | null>(null);
  const [reviews, setReviews] = useState<CollegeReview[]>([]);
  const [similarColleges, setSimilarColleges] = useState<CollegeDetails[]>([]);
  const [trendsMap, setTrendsMap] = useState<any>({});
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected filters for cutoff trends chart
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('OPEN');
  const [trendsChartData, setTrendsChartData] = useState<any[]>([]);

  // Post Review state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${apiUrl}/colleges/${collegeId}`);
        const data = await res.json();
        
        if (res.ok && data.success) {
          setCollege(data.college);
          setReviews(data.reviews);
          setSimilarColleges(data.similarColleges);
          setTrendsMap(data.trends);
          
          // Set initial branch for trend filter
          if (data.college.seatMatrix && data.college.seatMatrix.length > 0) {
            setSelectedBranch(data.college.seatMatrix[0].branch);
          }
        } else {
          setError(data.message || 'College not found.');
        }
      } catch (err) {
        setError('Failed to load college details.');
      } finally {
        setLoading(false);
      }
    };

    if (collegeId) fetchDetails();
  }, [collegeId, apiUrl]);

  // Handle Cutoff Trends Chart Update
  useEffect(() => {
    if (!collegeId || !selectedBranch || !selectedCategory) return;

    const fetchTrendsData = async () => {
      try {
        const res = await fetch(`${apiUrl}/trends`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            collegeId,
            branch: selectedBranch,
            category: selectedCategory,
            examType: 'MHT-CET',
          }),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setTrendsChartData(data.trends);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchTrendsData();
  }, [collegeId, selectedBranch, selectedCategory, apiUrl]);

  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      alert('Please log in to submit a review.');
      router.push('/auth');
      return;
    }

    if (!reviewComment.trim()) {
      alert('Review comment cannot be empty.');
      return;
    }

    setReviewSubmitting(true);
    setReviewMsg('');

    try {
      const res = await fetch(`${apiUrl}/colleges/${collegeId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setReviewMsg(data.message);
        setReviewComment('');
        // If offline mode, review is auto-approved so we prepend it locally
        if (data.review) {
          setReviews(prev => [data.review, ...prev]);
        }
      } else {
        alert(data.message || 'Failed to submit review.');
      }
    } catch (err) {
      alert('Error connecting to backend.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
        <p className="text-xs text-slate-400">Loading College Profile Details...</p>
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-red-400">{error || 'College details could not be found.'}</h2>
        <button onClick={() => router.back()} className="inline-flex items-center gap-1 text-sm text-purple-400 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to Predictor
        </button>
      </div>
    );
  }

  const isSaved = savedColleges.includes(college._id);

  // Placements chart data
  const placementChartData = [
    { name: 'Average Package', Package: college.placements.averagePackage },
    { name: 'Highest Package', Package: college.placements.highestPackage },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Back Button */}
      <button 
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-6 light:text-slate-600 light:hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Predictor / Search</span>
      </button>

      {/* College Banner Block */}
      <div className="relative rounded-3xl overflow-hidden border border-white/5 bg-slate-900/40 p-6 sm:p-8 mb-8 light:bg-white light:border-slate-200">
        
        {/* Unsplash Background layer */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-10 blur-[1px] pointer-events-none"
          style={{ backgroundImage: `url(${college.image})` }}
        />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">DTE {college.code}</span>
              <span className="text-[10px] font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">{college.type}</span>
              {college.autonomous && (
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Autonomous</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white light:text-slate-900">{college.name}</h1>
            
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-purple-400" /> {college.location}, Maharashtra</span>
              <span className="flex items-center gap-1"><Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" /> {college.rating} ({college.reviewsCount} reviews)</span>
              <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5 text-cyan-400" /> <a href={college.website} target="_blank" rel="noopener noreferrer" className="hover:underline">{college.website}</a></span>
            </div>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <button
              onClick={() => toggleBookmark(college._id)}
              className={`flex-grow md:flex-none flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all ${
                isSaved
                  ? 'bg-purple-600 border-purple-600 text-white shadow-lg shadow-purple-500/15'
                  : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 light:text-slate-700 light:border-slate-200'
              }`}
            >
              <span>{isSaved ? 'Bookmarked' : 'Bookmark College'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 mb-8 light:border-slate-200 overflow-x-auto">
        {(['overview', 'cutoffs', 'placements', 'reviews'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-3 text-xs font-bold border-b-2 capitalize tracking-wider transition-all whitespace-nowrap ${
              activeTab === tab 
                ? 'border-purple-500 text-purple-400' 
                : 'border-transparent text-slate-400 hover:text-slate-200 light:hover:text-slate-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols (Main Tab Panel Content) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              
              {/* Description */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-3">About College</h3>
                <p className="text-xs text-slate-400 light:text-slate-600 leading-relaxed">{college.description}</p>
              </div>

              {/* Seat Matrix */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4">Offered Branches & Intake</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-400 light:border-slate-100 pb-2">
                        <th className="py-2.5 font-semibold">Branch Name</th>
                        <th className="py-2.5 font-semibold text-right">CAP Intake Seats</th>
                      </tr>
                    </thead>
                    <tbody>
                      {college.seatMatrix.map((item, idx) => (
                        <tr key={idx} className="border-b border-white/[0.02] text-slate-300 light:border-slate-100 light:text-slate-700">
                          <td className="py-3 font-medium">{item.branch}</td>
                          <td className="py-3 text-right font-bold text-purple-400">{item.intake}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Campus Infrastructure & Facilities */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4">Infrastructure & Facilities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {college.facilities.map((fac, idx) => (
                    <div key={idx} className="flex items-center gap-2 rounded-xl bg-white/[0.02] p-3 text-xs border border-white/5 light:bg-slate-50 light:border-slate-100">
                      <CheckCircle className="h-4 w-4 text-emerald-400" />
                      <span className="text-slate-300 light:text-slate-700">{fac}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: CUTOFF TRENDS */}
          {activeTab === 'cutoffs' && (
            <div className="space-y-6">
              
              {/* Trends selectors */}
              <div className="glass-panel border border-white/5 rounded-2xl p-5 flex flex-col sm:flex-row gap-4 light:bg-white light:border-slate-200">
                <div className="flex-1 space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Branch</label>
                  <select
                    value={selectedBranch}
                    onChange={(e) => setSelectedBranch(e.target.value)}
                    className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                  >
                    {college.seatMatrix.map((item, idx) => (
                      <option key={idx} value={item.branch}>{item.branch}</option>
                    ))}
                  </select>
                </div>
                
                <div className="flex-1 space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Category</label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="OBC">OBC</option>
                    <option value="SC">SC</option>
                    <option value="ST">ST</option>
                    <option value="EWS">EWS</option>
                    <option value="TFWS">TFWS</option>
                  </select>
                </div>
              </div>

              {/* Trends Line Chart */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-6">Cutoff Percentile Trends (MHT-CET)</h3>
                
                {trendsChartData.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-10">No cutoff datasets recorded for this specific branch/category combo.</p>
                ) : (
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                        <YAxis domain={['dataMin - 1', 'dataMax + 0.5']} stroke="#94a3b8" fontSize={11} />
                        <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Line type="monotone" dataKey="Round 1" stroke="#a855f7" strokeWidth={2.5} activeDot={{ r: 6 }} />
                        <Line type="monotone" dataKey="Round 2" stroke="#06b6d4" strokeWidth={2.5} />
                        <Line type="monotone" dataKey="Round 3" stroke="#e11d48" strokeWidth={2.5} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}

                <div className="mt-4 text-[10px] text-slate-500 leading-relaxed bg-white/5 p-3 rounded-lg light:bg-slate-50">
                  💡 **Trend Analysis**: Analyze the slope of the lines. An ascending slope means competition is hardening (cutoffs are increasing), whereas a descending slope means it is easing.
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: PLACEMENTS */}
          {activeTab === 'placements' && (
            <div className="space-y-6">
              
              {/* Placements Cards */}
              <div className="grid grid-cols-3 gap-4">
                <div className="glass-panel border border-white/5 rounded-xl p-4 text-center light:bg-white light:border-slate-200">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Highest Package</p>
                  <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">{college.placements.highestPackage} LPA</p>
                </div>
                <div className="glass-panel border border-white/5 rounded-xl p-4 text-center light:bg-white light:border-slate-200">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Average Package</p>
                  <p className="text-xl sm:text-2xl font-black text-purple-400 mt-1">{college.placements.averagePackage} LPA</p>
                </div>
                <div className="glass-panel border border-white/5 rounded-xl p-4 text-center light:bg-white light:border-slate-200">
                  <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Placement Rate</p>
                  <p className="text-xl sm:text-2xl font-black text-white light:text-slate-800 mt-1">{college.placements.placementRate}%</p>
                </div>
              </div>

              {/* Placement packages chart */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-6">Package Breakdown (LPA)</h3>
                
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={placementChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                      <Bar dataKey="Package" fill="#a855f7" radius={[10, 10, 0, 0]} maxBarSize={60} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              
              {/* Review Form */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 flex items-center gap-1.5">
                  <PlusCircle className="h-4.5 w-4.5 text-purple-400" /> Write a Review
                </h3>

                <form onSubmit={handlePostReview} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs text-slate-300 light:text-slate-700 flex justify-between">
                      <span>Rating (Stars)</span>
                      <span className="font-extrabold text-purple-400">{reviewRating} / 5</span>
                    </label>
                    <input 
                      type="range" 
                      min="1" 
                      max="5"
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full accent-purple-500 h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-300 light:text-slate-700">Comment</label>
                    <textarea 
                      rows={4}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share your feedback about placements, academics, faculty, hostel, or campus life..."
                      className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                  </div>

                  {reviewMsg && (
                    <p className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20">{reviewMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={reviewSubmitting}
                    className="rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-purple-700 disabled:opacity-50"
                  >
                    {reviewSubmitting ? 'Posting...' : 'Submit Review'}
                  </button>
                </form>
              </div>

              {/* Reviews Feed */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-2">Student Reviews ({reviews.length})</h3>
                {reviews.length === 0 ? (
                  <p className="text-center text-xs text-slate-500 py-6">No approved reviews yet. Be the first to leave one!</p>
                ) : (
                  reviews.map((rev) => (
                    <div key={rev._id} className="rounded-xl border border-white/5 bg-white/[0.01] p-4 space-y-2 light:bg-white light:border-slate-200">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-purple-500/15 flex items-center justify-center text-[10px] font-bold text-purple-400">
                            {rev.userName.slice(0,2).toUpperCase()}
                          </div>
                          <span className="text-xs font-bold text-slate-200 light:text-slate-800">{rev.userName}</span>
                        </div>
                        <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded text-[10px] text-amber-400 font-extrabold">
                          <Star className="h-3 w-3 fill-amber-400" />
                          <span>{rev.rating}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 light:text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}

        </div>

        {/* Right 1 Col (Quick Specs Sidebar) */}
        <div className="space-y-6">
          
          {/* Key Specs Card */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200 shadow-lg">
            <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 border-b border-white/5 pb-2 light:border-slate-100">Quick Specs</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">State Ranking</span>
                <span className="font-bold text-purple-400">#{college.ranking.state || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">National NIRF Rank</span>
                <span className="font-bold text-cyan-400">#{college.ranking.national || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Annual Tuition Fee</span>
                <span className="font-bold text-white light:text-slate-800">₹{college.fees.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Hostel Boarding Fee</span>
                <span className="font-bold text-white light:text-slate-800">₹{college.hostelFees.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Admission Route</span>
                <span className="font-bold text-emerald-400">MHT-CET / JEE</span>
              </div>
            </div>
          </div>

          {/* Similar Colleges Card */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200 shadow-lg">
            <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 border-b border-white/5 pb-2 light:border-slate-100">Similar Colleges</h3>
            
            <div className="space-y-4">
              {similarColleges.map((col) => (
                <div key={col._id} className="space-y-1.5 border-b border-white/5 pb-3 last:border-b-0 last:pb-0 light:border-slate-100">
                  <Link 
                    href={`/colleges/${col._id}`}
                    className="text-xs font-bold text-slate-200 hover:text-purple-400 hover:underline transition-colors block light:text-slate-800 line-clamp-1"
                  >
                    {col.name}
                  </Link>
                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                    <span>{col.location} | {col.type}</span>
                    <span className="font-bold text-emerald-400">Avg {col.placements.averagePackage} LPA</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
