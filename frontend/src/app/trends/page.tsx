'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  TrendingUp, Search, RefreshCw, BarChart3, 
  HelpCircle, Sparkles, GraduationCap, MapPin
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, 
  Legend, ResponsiveContainer 
} from 'recharts';

interface CollegeShort {
  _id: string;
  name: string;
  location: string;
  code: string;
  seatMatrix: { branch: string }[];
}

export default function CutoffTrendsPage() {
  const { apiUrl } = useApp();
  
  const [colleges, setColleges] = useState<CollegeShort[]>([]);
  const [loading, setLoading] = useState(true);

  // Selector States
  const [selectedCollegeId, setSelectedCollegeId] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('OPEN');
  
  const [chartData, setChartData] = useState<any[]>([]);
  const [fetchingChart, setFetchingChart] = useState(false);

  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const res = await fetch(`${apiUrl}/colleges`);
        const data = await res.json();
        if (res.ok && data.success) {
          setColleges(data.colleges);
          if (data.colleges.length > 0) {
            setSelectedCollegeId(data.colleges[0]._id);
            if (data.colleges[0].seatMatrix && data.colleges[0].seatMatrix.length > 0) {
              setSelectedBranch(data.colleges[0].seatMatrix[0].branch);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchColleges();
  }, [apiUrl]);

  // Sync branches dropdown when college selection changes
  useEffect(() => {
    if (!selectedCollegeId) return;
    const selectedCol = colleges.find(c => c._id === selectedCollegeId);
    if (selectedCol && selectedCol.seatMatrix && selectedCol.seatMatrix.length > 0) {
      // Keep selected branch if it exists in the new college, otherwise pick first
      const hasBranch = selectedCol.seatMatrix.some(s => s.branch === selectedBranch);
      if (!hasBranch) {
        setSelectedBranch(selectedCol.seatMatrix[0].branch);
      }
    }
  }, [selectedCollegeId, colleges, selectedBranch]);

  // Fetch Cutoff trends lines from API
  useEffect(() => {
    if (!selectedCollegeId || !selectedBranch || !selectedCategory) return;

    const fetchTrends = async () => {
      setFetchingChart(true);
      try {
        const res = await fetch(`${apiUrl}/trends`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            collegeId: selectedCollegeId,
            branch: selectedBranch,
            category: selectedCategory,
            examType: 'MHT-CET'
          })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setChartData(data.trends);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setFetchingChart(false);
      }
    };

    fetchTrends();
  }, [selectedCollegeId, selectedBranch, selectedCategory, apiUrl]);

  const activeCollege = colleges.find(c => c._id === selectedCollegeId);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="space-y-2 text-center mb-10">
        <div className="inline-flex items-center gap-1 text-purple-400 bg-purple-500/5 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/20">
          <TrendingUp className="h-3.5 w-3.5" />
          <span>Cutoff Database Analyzer</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white light:text-slate-900 tracking-tight">Cutoff Trends Visualizer</h1>
        <p className="text-xs sm:text-sm text-slate-400 light:text-slate-500 max-w-lg mx-auto">
          Contrast cutoff percentiles of multiple CAP rounds across 2023 and 2024 to make an informed betterment decision.
        </p>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
          <p className="text-xs text-slate-500">Loading Cutoffs Database indexes...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Settings panel */}
          <div className="lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-6 h-fit space-y-5 shadow-xl">
            <h3 className="text-sm font-bold text-white light:text-slate-900 border-b border-white/5 pb-2">Filter Parameters</h3>
            
            {/* College Selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">College Name</label>
              <select
                value={selectedCollegeId}
                onChange={(e) => setSelectedCollegeId(e.target.value)}
                className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
              >
                {colleges.map((c) => (
                  <option key={c._id} value={c._id}>
                    ({c.code}) {c.name.split(',')[0]}
                  </option>
                ))}
              </select>
            </div>

            {/* Branch Selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Engineering Branch</label>
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
              >
                {activeCollege?.seatMatrix.map((item, idx) => (
                  <option key={idx} value={item.branch}>{item.branch}</option>
                ))}
              </select>
            </div>

            {/* Category Selection */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Reservation Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full text-xs rounded-lg border border-white/10 bg-slate-950 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
              >
                <option value="OPEN">OPEN / General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
                <option value="TFWS">TFWS</option>
              </select>
            </div>

            <div className="rounded-xl bg-white/5 p-3.5 text-[10px] leading-relaxed text-slate-400 light:bg-slate-50 light:text-slate-500">
              📌 **Note**: All cutoffs reflect MHT-CET score percentiles. JEE Main candidates should look for OPEN category trends as All-India seats align with OPEN metrics.
            </div>
          </div>

          {/* Graph view panel */}
          <div className="lg:col-span-2 space-y-6">
            
            <div className="glass-panel border border-white/5 rounded-2xl p-6 min-h-[400px] flex flex-col justify-between light:bg-white light:border-slate-200 shadow-xl">
              
              <div className="border-b border-white/5 pb-4 mb-4 light:border-slate-100 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 light:text-slate-800">Historical Cutoff Percentiles Line Graph</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Branch: {selectedBranch} | Quota Category: {selectedCategory}
                  </p>
                </div>
                {activeCollege && (
                  <span className="text-[10px] font-semibold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded-md max-w-fit">
                    DTE Code: {activeCollege.code}
                  </span>
                )}
              </div>

              {fetchingChart ? (
                <div className="flex-grow flex flex-col items-center justify-center gap-2">
                  <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
                  <p className="text-xs text-slate-500">Querying cutoffs database...</p>
                </div>
              ) : chartData.length === 0 ? (
                <div className="flex-grow flex flex-col items-center justify-center gap-3 text-center p-8">
                  <BarChart3 className="h-10 w-10 text-slate-600 opacity-60" />
                  <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                    No cutoff metrics found. Please select another branch preference or category combobox combination.
                  </p>
                </div>
              ) : (
                <div className="flex-grow w-full h-80 pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="year" stroke="#94a3b8" fontSize={11} />
                      <YAxis domain={['dataMin - 0.5', 'dataMax + 0.2']} stroke="#94a3b8" fontSize={11} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Line type="monotone" dataKey="Round 1" stroke="#a855f7" strokeWidth={2.5} activeDot={{ r: 6 }} />
                      <Line type="monotone" dataKey="Round 2" stroke="#06b6d4" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="Round 3" stroke="#e11d48" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-white/5 light:border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-[10px] text-slate-500">
                <div className="flex gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <span>
                    **Round-by-Round Decline**: Cutoffs generally fall across Round 1, 2, and 3. Secure betterment by selecting a lower round cutoff as safety.
                  </span>
                </div>
                <div className="flex gap-2">
                  <CheckCircle2 className="h-5 w-5 text-purple-400 shrink-0" />
                  <span>
                    **Year-on-Year Growth**: Popular branches like Computer Engineering show cutoff inflation (increase in required scores) yearly.
                  </span>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Inline helper for checklist
function CheckCircle2({ className, ...props }: any) {
  return (
    <svg 
      className={className} 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
