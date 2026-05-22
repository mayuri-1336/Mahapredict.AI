'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp, UserProfile } from '../../context/AppContext';
import { 
  User, GraduationCap, Settings, Bookmark, Trash2, CheckCircle2,
  ListTodo, Sparkles, RefreshCw, LogOut, ArrowRight, ShieldAlert
} from 'lucide-react';
import Link from 'next/link';

interface BookmarkedCollege {
  _id: string;
  name: string;
  location: string;
  code: string;
  fees: number;
  placements: {
    averagePackage: number;
  };
}

export default function UserDashboard() {
  const router = useRouter();
  const { user, token, logout, updateProfile, savedColleges, toggleBookmark, apiUrl } = useApp();

  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  // Bookmarks details state
  const [bookmarks, setBookmarks] = useState<BookmarkedCollege[]>([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);

  // Profile Form States
  const [formData, setFormData] = useState({
    name: '',
    cetPercentile: '',
    jeePercentile: '',
    category: 'OPEN',
    gender: 'Male',
    homeUniversity: 'Pune',
    tfws: false,
    ews: false,
  });

  // Sync form states with user context
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        cetPercentile: user.cetPercentile?.toString() || '',
        jeePercentile: user.jeePercentile?.toString() || '',
        category: user.category || 'OPEN',
        gender: user.gender || 'Male',
        homeUniversity: user.homeUniversity || 'Pune',
        tfws: !!user.tfws,
        ews: !!user.ews,
      });
    }
  }, [user]);

  // Redirect if guest visits dashboard page without token
  useEffect(() => {
    if (!token && !localStorage.getItem('cp_token')) {
      router.push('/auth');
    }
  }, [token, router]);

  // Fetch full details of bookmarked colleges
  useEffect(() => {
    const fetchBookmarksDetails = async () => {
      if (savedColleges.length === 0) {
        setBookmarks([]);
        return;
      }
      
      setLoadingBookmarks(true);
      try {
        const fetched: BookmarkedCollege[] = [];
        for (const collegeId of savedColleges) {
          const res = await fetch(`${apiUrl}/colleges/${collegeId}`);
          const data = await res.json();
          if (res.ok && data.success) {
            fetched.push(data.college);
          }
        }
        setBookmarks(fetched);
      } catch (err) {
        console.error('Error fetching bookmark details:', err);
      } finally {
        setLoadingBookmarks(false);
      }
    };

    fetchBookmarksDetails();
  }, [savedColleges, apiUrl]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      let val = value;
      if (name === 'cetPercentile' || name === 'jeePercentile') {
        // Enforce numeric only: allow digits and at most one decimal point
        const cleaned = value.replace(/[^0-9.]/g, '');
        const parts = cleaned.split('.');
        val = parts[0] + (parts.length > 1 ? '.' + parts.slice(1).join('') : '');
      }
      setFormData(prev => ({ ...prev, [name]: val }));
    }
  };

  const handleUpdateProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);
    setProfileMsg('');
    setProfileErr('');

    const payload: Partial<UserProfile> = {
      name: formData.name,
      category: formData.category,
      gender: formData.gender,
      homeUniversity: formData.homeUniversity,
      tfws: formData.tfws,
      ews: formData.ews,
    };

    if (formData.cetPercentile) {
      const cetVal = Number(formData.cetPercentile);
      if (isNaN(cetVal) || cetVal < 0 || cetVal > 100) {
        setProfileErr('CET Percentile must be between 0 and 100.');
        setLoadingProfile(false);
        return;
      }
      payload.cetPercentile = cetVal;
    }

    if (formData.jeePercentile) {
      const jeeVal = Number(formData.jeePercentile);
      if (isNaN(jeeVal) || jeeVal < 0 || jeeVal > 100) {
        setProfileErr('JEE Percentile must be between 0 and 100.');
        setLoadingProfile(false);
        return;
      }
      payload.jeePercentile = jeeVal;
    }

    const ok = await updateProfile(payload);
    setLoadingProfile(false);
    if (ok) {
      setProfileMsg('Academic parameters updated successfully.');
    } else {
      setProfileErr('Failed to synchronize profile changes.');
    }
  };

  if (!user) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-3">
        <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
        <p className="text-xs text-slate-400">Loading user session...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-white light:text-slate-900 tracking-tight">Student Dashboard</h1>
          <p className="text-xs text-slate-400">Welcome back, {user.name}. Manage your reservation profiles and bookmarks.</p>
        </div>

        <button
          onClick={() => { logout(); router.push('/'); }}
          className="flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 border border-red-500/20 bg-red-500/5 px-4 py-2.5 rounded-xl self-start sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Edit Profile Profile Details */}
        <div className="lg:col-span-1 space-y-6">
          
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl light:bg-white light:border-slate-200">
            <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 flex items-center gap-2">
              <Settings className="h-4.5 w-4.5 text-purple-400" /> Academic Profile
            </h3>

            <form onSubmit={handleUpdateProfileSubmit} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">CET Score (%)</label>
                  <input
                    type="text"
                    name="cetPercentile"
                    placeholder="None"
                    value={formData.cetPercentile}
                    onChange={handleChange}
                    className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">JEE Score (%)</label>
                  <input
                    type="text"
                    name="jeePercentile"
                    placeholder="None"
                    value={formData.jeePercentile}
                    onChange={handleChange}
                    className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Reservation Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                >
                  <option value="OPEN">OPEN / General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                  <option value="EWS">EWS</option>
                  <option value="TFWS">TFWS</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Home University</label>
                <select
                  name="homeUniversity"
                  value={formData.homeUniversity}
                  onChange={handleChange}
                  className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-2.5 text-slate-200 outline-none light:border-slate-200 light:bg-white light:text-slate-800"
                >
                  <option value="Pune">Pune University (SPPU)</option>
                  <option value="Mumbai">Mumbai University (MU)</option>
                  <option value="Nagpur">Nagpur University (RTMNU)</option>
                  <option value="Aurangabad">Aurangabad University (BAMU)</option>
                  <option value="Sangli">Shivaji University (SU) - Sangli/Kolhapur</option>
                  <option value="Jalgaon">North Maharashtra University (NMU/KBCNMU) - Jalgaon</option>
                  <option value="Nashik">Nashik / SPPU Region</option>
                  <option value="Amravati">Amravati University (SGBAU)</option>
                  <option value="Nanded">Nanded University (SRTMUN)</option>
                  <option value="Solapur">Solapur University (PAHSUS)</option>
                  <option value="Gadchiroli">Gondwana University</option>
                  <option value="Lonere">Dr. Babasaheb Ambedkar Technological University (DBATU)</option>
                </select>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="tfws"
                    name="tfws"
                    checked={formData.tfws}
                    onChange={handleChange}
                    className="rounded border-white/10 bg-slate-950 text-purple-600 focus:ring-purple-500 h-4 w-4"
                  />
                  <label htmlFor="tfws" className="text-xs font-semibold text-slate-300 light:text-slate-700">TFWS Quota Eligibility</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="ews"
                    name="ews"
                    checked={formData.ews}
                    onChange={handleChange}
                    className="rounded border-white/10 bg-slate-950 text-purple-600 focus:ring-purple-500 h-4 w-4"
                  />
                  <label htmlFor="ews" className="text-xs font-semibold text-slate-300 light:text-slate-700">EWS Quota Status</label>
                </div>
              </div>

              {profileMsg && (
                <p className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 p-2 rounded">{profileMsg}</p>
              )}
              {profileErr && (
                <p className="text-[11px] font-bold text-red-400 bg-red-500/10 p-2 rounded">{profileErr}</p>
              )}

              <button
                type="submit"
                disabled={loadingProfile}
                className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white shadow hover:bg-purple-700 disabled:opacity-50"
              >
                {loadingProfile ? <RefreshCw className="h-4.5 w-4.5 animate-spin" /> : null}
                <span>Save Profile Changes</span>
              </button>

            </form>
          </div>

        </div>

        {/* Right Column: Bookmarks & Checklist */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bookmarks Section */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl light:bg-white light:border-slate-200">
            <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 flex items-center gap-2">
              <Bookmark className="h-4.5 w-4.5 text-cyan-400" /> Bookmarked Colleges ({savedColleges.length})
            </h3>

            {loadingBookmarks ? (
              <div className="flex justify-center py-6">
                <RefreshCw className="h-5 w-5 animate-spin text-cyan-400" />
              </div>
            ) : bookmarks.length === 0 ? (
              <div className="text-center py-8 space-y-3">
                <p className="text-xs text-slate-500">You haven&apos;t bookmarked any colleges yet.</p>
                <Link href="/predictor" className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 hover:underline">
                  <span>Go to Predictor</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {bookmarks.map((col) => (
                  <div 
                    key={col._id}
                    className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-4 rounded-xl hover:bg-white/[0.04] transition-all light:bg-slate-50 light:border-slate-100"
                  >
                    <div>
                      <Link 
                        href={`/colleges/${col._id}`} 
                        className="text-xs font-bold text-slate-200 hover:text-purple-400 hover:underline line-clamp-1 light:text-slate-800"
                      >
                        {col.name}
                      </Link>
                      <p className="text-[10px] text-slate-500 mt-0.5">DTE Code: {col.code} | Location: {col.location}</p>
                    </div>

                    <button
                      onClick={() => toggleBookmark(col._id)}
                      className="text-slate-500 hover:text-red-400 transition-colors p-1"
                      title="Remove bookmark"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* CAP Rounds Admission Steps Checklist */}
          <div className="glass-panel border border-white/5 rounded-2xl p-6 shadow-xl light:bg-white light:border-slate-200">
            <h3 className="text-sm font-bold text-white light:text-slate-900 mb-4 flex items-center gap-2">
              <ListTodo className="h-4.5 w-4.5 text-emerald-400" /> Admission CAP Checklist
            </h3>

            <div className="space-y-3">
              {[
                { title: 'Online Registration & Form Submission', desc: 'Complete DTE Mahacet registration and get an application ID.', done: true },
                { title: 'E-Scrutiny Document Verification', desc: 'Upload documents or visit facilitation center (FC) to get verified status.', done: true },
                { title: 'Provisional Merit List Release', desc: 'Verify state/reservation rank assignment, submit grievances if any.', done: true },
                { title: 'CAP Round 1 Option Form Submission', desc: 'Enter sequential college preferences codes.', done: false },
                { title: 'Seat Allotment & Betterment Choice', desc: 'Accept seat, pay ₹1,000 online fee, select Self-Freeze or Betterment.', done: false },
                { title: 'Reporting to Assigned College', desc: 'Produce original files and finalize fee structure payment.', done: false }
              ].map((step, idx) => (
                <div key={idx} className="flex gap-3 text-xs">
                  <CheckCircle2 className={`h-5 w-5 shrink-0 ${step.done ? 'text-emerald-400' : 'text-slate-600'}`} />
                  <div>
                    <h4 className={`font-bold ${step.done ? 'text-slate-300 light:text-slate-800' : 'text-slate-500'}`}>{step.title}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">{step.desc}</p>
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
