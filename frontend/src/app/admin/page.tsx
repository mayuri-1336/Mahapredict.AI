'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useRouter } from 'next/navigation';
import { 
  Settings, BarChart3, MessageSquare, Check, X, ShieldAlert, 
  FileText, Upload, RefreshCw, Sparkles, Terminal, LogIn
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend 
} from 'recharts';

interface AdminStats {
  totalColleges: number;
  totalCutoffs: number;
  totalBlogs: number;
  totalReviews: number;
  pendingReviews: number;
  visitorHits: number;
  predictionsGenerated: number;
  dailyTrend: { name: string; Predictions: number; Visitors: number }[];
}

interface PendingReview {
  _id: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
  collegeName?: string;
}

export default function AdminPanelPage() {
  const router = useRouter();
  const { user, token, apiUrl } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'metrics' | 'reviews' | 'blogs' | 'csv'>('metrics');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pendingReviews, setPendingReviews] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Blog Form State
  const [blogTitle, setBlogTitle] = useState('');
  const [blogSummary, setBlogSummary] = useState('');
  const [blogContent, setBlogContent] = useState('');
  const [blogTags, setBlogTags] = useState('');
  const [blogAuthor, setBlogAuthor] = useState('Admin Counselor');
  const [blogImage, setBlogImage] = useState('');
  const [blogSubmitting, setBlogSubmitting] = useState(false);
  const [blogSuccess, setBlogSuccess] = useState(false);

  // CSV State
  const [csvContent, setCsvContent] = useState('');
  const [csvLoading, setCsvLoading] = useState(false);
  const [csvSuccess, setCsvSuccess] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  // Fetch admin metrics & pending reviews
  useEffect(() => {
    if (!token || !user || user.role !== 'admin') {
      setLoading(false);
      return;
    }

    const fetchAdminData = async () => {
      setLoading(true);
      setErrorMsg('');
      try {
        // Fetch dashboard stats
        const statsRes = await fetch(`${apiUrl}/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const statsData = await statsRes.json();
        
        // Fetch pending reviews
        const reviewsRes = await fetch(`${apiUrl}/admin/reviews/pending`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const reviewsData = await reviewsRes.json();

        if (statsRes.ok && statsData.success) {
          setStats(statsData.stats);
        }
        if (reviewsRes.ok && reviewsData.success) {
          setPendingReviews(reviewsData.reviews);
        }
      } catch (err) {
        setErrorMsg('Failed to fetch admin parameters.');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [token, user, activeSubTab, apiUrl]);

  // Handle Review Moderation
  const handleModerate = async (reviewId: string, status: 'Approved' | 'Rejected') => {
    try {
      const res = await fetch(`${apiUrl}/admin/reviews/${reviewId}/moderate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert(`Review ${status.toLowerCase()} successfully!`);
        // Remove from list
        setPendingReviews(prev => prev.filter(r => r._id !== reviewId));
      } else {
        alert(data.message || 'Moderation action failed.');
      }
    } catch (err) {
      alert('Error connecting to API backend.');
    }
  };

  // Handle Blog Post Creation
  const handleCreateBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogTitle || !blogSummary || !blogContent) {
      alert('Please fill out all mandatory blog fields.');
      return;
    }

    setBlogSubmitting(true);
    setBlogSuccess(false);

    try {
      const res = await fetch(`${apiUrl}/admin/blogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: blogTitle,
          summary: blogSummary,
          content: blogContent,
          author: blogAuthor,
          image: blogImage || undefined,
          tags: blogTags ? blogTags.split(',').map(t => t.trim()) : undefined
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBlogSuccess(true);
        setBlogTitle('');
        setBlogSummary('');
        setBlogContent('');
        setBlogTags('');
        setBlogImage('');
      } else {
        alert(data.message || 'Blog creation failed.');
      }
    } catch (err) {
      alert('Connection lost.');
    } finally {
      setBlogSubmitting(false);
    }
  };

  // Handle CSV Cutoff sync
  const handleCSVSync = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvContent.trim()) {
      alert('CSV content cannot be empty.');
      return;
    }

    setCsvLoading(true);
    setCsvSuccess('');

    // Simulate CSV parsing
    const lines = csvContent.trim().split('\n');
    const mockProcessedRows = lines.map(line => {
      const parts = line.split(',');
      return {
        collegeCode: parts[0]?.trim(),
        branch: parts[1]?.trim(),
        category: parts[2]?.trim(),
        percentile: Number(parts[3]?.trim()) || 95.0
      };
    });

    try {
      const res = await fetch(`${apiUrl}/admin/upload-cutoffs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ csvData: mockProcessedRows })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setCsvSuccess(data.message);
        setCsvContent('');
      } else {
        alert(data.message || 'Sync failed.');
      }
    } catch (err) {
      alert('Error updating CSV.');
    } finally {
      setCsvLoading(false);
    }
  };

  // Auth guard display
  if (!user || user.role !== 'admin') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-6">
        <div className="inline-flex items-center gap-1.5 text-purple-400 bg-purple-500/5 border border-purple-500/25 p-3 rounded-full">
          <ShieldAlert className="h-6 w-6 animate-pulse" />
        </div>
        <h2 className="text-xl font-bold text-white light:text-slate-900">Administrator Access Restricted</h2>
        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
          The Admin panel dashboard requires administrative authorization credentials. To test these controls, sign out and sign in using the seeded test admin credentials.
        </p>

        <div className="bg-white/5 p-4 rounded-2xl border border-white/5 max-w-xs mx-auto text-left space-y-2 light:bg-slate-50">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Test Admin Credentials</p>
          <div className="text-xs space-y-1 text-slate-300 light:text-slate-600">
            <p>📧 Email: <span className="text-purple-400 font-mono">admin@gmail.com</span></p>
            <p>🔑 Password: <span className="text-purple-400 font-mono">password123</span></p>
          </div>
        </div>

        <div className="pt-2">
          <button 
            onClick={() => router.push('/auth')}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-purple-700"
          >
            <LogIn className="h-4 w-4" />
            <span>Go to Login Screen</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-white light:text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="h-6 w-6 text-purple-400 animate-spin" />
            <span>Administrator Control Panel</span>
          </h1>
          <p className="text-xs text-slate-400">Moderate reviews, monitor server traffic charts, publish articles, and update cutoffs.</p>
        </div>

        {/* Tab selector */}
        <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
          {[
            { id: 'metrics', label: 'Dashboard & Charts', icon: BarChart3 },
            { id: 'reviews', label: 'Moderate Reviews', icon: MessageSquare },
            { id: 'blogs', label: 'Write Blog Post', icon: FileText },
            { id: 'csv', label: 'Sync CSV Cutoffs', icon: Upload }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap ${
                  activeSubTab === tab.id
                    ? 'bg-purple-600 text-white shadow'
                    : 'bg-white/5 border border-white/5 text-slate-300 hover:bg-white/10 light:text-slate-700 light:border-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
          <p className="text-xs text-slate-500">Syncing admin dashboard datasets...</p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* TAB 1: METRICS & CHART */}
          {activeSubTab === 'metrics' && stats && (
            <div className="space-y-6">
              
              {/* KPIs */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {[
                  { label: 'Total Colleges', value: stats.totalColleges, color: 'text-purple-400' },
                  { label: 'Sync Cutoffs', value: stats.totalCutoffs, color: 'text-cyan-400' },
                  { label: 'Total Blogs', value: stats.totalBlogs, color: 'text-emerald-400' },
                  { label: 'Total Reviews', value: stats.totalReviews, color: 'text-amber-400' }
                ].map((kpi, idx) => (
                  <div key={idx} className="glass-panel border border-white/5 rounded-2xl p-5 text-center light:bg-white light:border-slate-200">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{kpi.label}</p>
                    <p className={`text-xl sm:text-2xl font-black mt-2 ${kpi.color}`}>{kpi.value}</p>
                  </div>
                ))}
              </div>

              {/* Chart */}
              <div className="glass-panel border border-white/5 rounded-2xl p-6 light:bg-white light:border-slate-200 shadow-xl">
                <h3 className="text-sm font-bold text-white light:text-slate-900 mb-6">Weekly Activity & Server Traffic</h3>
                
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.dailyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPredictions" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Area type="monotone" dataKey="Predictions" stroke="#a855f7" fillOpacity={1} fill="url(#colorPredictions)" strokeWidth={2.5} />
                      <Area type="monotone" dataKey="Visitors" stroke="#06b6d4" fillOpacity={1} fill="url(#colorVisitors)" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: REVIEW MODERATION */}
          {activeSubTab === 'reviews' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white light:text-slate-900 mb-2">Pending Student Reviews ({pendingReviews.length})</h3>
              
              {pendingReviews.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center border border-white/5 space-y-2 light:bg-white light:border-slate-200">
                  <p className="text-xs text-slate-500 font-medium">All student reviews are moderated. No pending posts left.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {pendingReviews.map((rev) => (
                    <div 
                      key={rev._id}
                      className="rounded-2xl border border-white/5 bg-slate-900/30 p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between light:bg-white light:border-slate-200"
                    >
                      <div className="space-y-1.5 flex-grow">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-200 light:text-slate-800">{rev.userName}</span>
                          <span className="text-[10px] text-amber-400 font-extrabold bg-amber-500/10 px-2 py-0.5 rounded">★ {rev.rating} Stars</span>
                        </div>
                        <p className="text-xs text-slate-400 light:text-slate-600 leading-relaxed italic">&quot;{rev.comment}&quot;</p>
                      </div>

                      <div className="flex gap-2 shrink-0 pt-2 sm:pt-0">
                        <button
                          onClick={() => handleModerate(rev._id, 'Approved')}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-bold text-white"
                        >
                          <Check className="h-4 w-4" /> Approve
                        </button>
                        <button
                          onClick={() => handleModerate(rev._id, 'Rejected')}
                          className="flex items-center gap-1 rounded-xl bg-red-600 hover:bg-red-700 px-3 py-2 text-xs font-bold text-white"
                        >
                          <X className="h-4 w-4" /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CREATE BLOG */}
          {activeSubTab === 'blogs' && (
            <div className="glass-panel border border-white/5 rounded-2xl p-6 max-w-2xl mx-auto light:bg-white light:border-slate-200 shadow-xl">
              <h3 className="text-sm font-bold text-white light:text-slate-900 mb-6 border-b border-white/5 pb-2">Publish Admission Blog Article</h3>

              <form onSubmit={handleCreateBlog} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Article Title</label>
                  <input
                    type="text"
                    placeholder="e.g. CAP Round 1 Option Form Strategies"
                    value={blogTitle}
                    onChange={(e) => setBlogTitle(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Author Display Name</label>
                  <input
                    type="text"
                    value={blogAuthor}
                    onChange={(e) => setBlogAuthor(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Cover Image URL (Optional)</label>
                  <input
                    type="text"
                    placeholder="Unsplash absolute image URL link"
                    value={blogImage}
                    onChange={(e) => setBlogImage(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Category Tags (Comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Schedule, Cutoffs, Strategy"
                    value={blogTags}
                    onChange={(e) => setBlogTags(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Summary Introduction</label>
                  <textarea
                    rows={2}
                    placeholder="Enter short paragraph preview summary..."
                    value={blogSummary}
                    onChange={(e) => setBlogSummary(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Full Content Body</label>
                  <textarea
                    rows={6}
                    placeholder="Enter detailed content..."
                    value={blogContent}
                    onChange={(e) => setBlogContent(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                {blogSuccess && (
                  <p className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 p-2.5 rounded border border-emerald-500/20">
                    Blog post published successfully! It is now active on the public blogs feed.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={blogSubmitting}
                  className="rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-purple-700 disabled:opacity-50"
                >
                  {blogSubmitting ? 'Publishing...' : 'Publish Blog Post'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: CSV CUTOFF UPLOAD */}
          {activeSubTab === 'csv' && (
            <div className="glass-panel border border-white/5 rounded-2xl p-6 max-w-2xl mx-auto light:bg-white light:border-slate-200 shadow-xl">
              <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 border-b border-white/5 pb-2">Sync CSV Cutoff Records</h3>
              <p className="text-[11px] text-slate-400 mb-6">
                Paste raw comma-separated values mapping [CollegeCode, Branch, Category, Percentile] to seed cutoffs dynamically.
              </p>

              <form onSubmit={handleCSVSync} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">CSV Formatted Payload</label>
                  <textarea
                    rows={6}
                    placeholder="6006,Computer Engineering,OPEN,99.25&#10;6006,Information Technology,OBC,98.15&#10;3012,Computer Engineering,SC,94.50"
                    value={csvContent}
                    onChange={(e) => setCsvContent(e.target.value)}
                    className="w-full text-xs font-mono rounded-xl border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>

                {csvSuccess && (
                  <p className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 p-2.5 rounded border border-emerald-500/20">
                    {csvSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={csvLoading}
                  className="rounded-xl bg-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-purple-700 disabled:opacity-50"
                >
                  {csvLoading ? 'Uploading...' : 'Sync Cutoffs Database'}
                </button>
              </form>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
