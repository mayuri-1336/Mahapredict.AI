'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Bookmark, RefreshCw, Trash2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface SavedCollegeItem {
  _id: string;
  name: string;
  location: string;
  code: string;
  fees: number;
  placements: {
    averagePackage: number;
  };
  rating: number;
}

export default function SavedCollegesPage() {
  const { savedColleges, toggleBookmark, apiUrl } = useApp();
  const [colleges, setColleges] = useState<SavedCollegeItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSavedColleges = async () => {
      if (savedColleges.length === 0) {
        setColleges([]);
        return;
      }
      setLoading(true);
      try {
        const list: SavedCollegeItem[] = [];
        for (const id of savedColleges) {
          const res = await fetch(`${apiUrl}/colleges/${id}`);
          const data = await res.json();
          if (res.ok && data.success) {
            list.push(data.college);
          }
        }
        setColleges(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedColleges();
  }, [savedColleges, apiUrl]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      <div className="space-y-2 mb-8">
        <h1 className="text-2xl font-extrabold text-white light:text-slate-900 tracking-tight flex items-center gap-2">
          <Bookmark className="h-5.5 w-5.5 text-purple-400" />
          <span>My Saved Colleges</span>
        </h1>
        <p className="text-xs text-slate-400">Keep track of your favorite engineering institutions for CAP Rounds option form planning.</p>
      </div>

      {loading ? (
        <div className="flex h-64 flex-col items-center justify-center gap-3">
          <RefreshCw className="h-6 w-6 animate-spin text-purple-500" />
          <p className="text-xs text-slate-500 font-medium">Loading bookmarks...</p>
        </div>
      ) : colleges.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 space-y-4 max-w-lg mx-auto">
          <Bookmark className="h-10 w-10 text-slate-600 opacity-60 mx-auto" />
          <h3 className="text-base font-bold text-white light:text-slate-800">No Saved Bookmarks</h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
            You can bookmark colleges directly from the predictor results list to track them.
          </p>
          <div className="pt-2">
            <Link 
              href="/predictor"
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-700 transition-colors"
            >
              <span>Launch Predictor</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {colleges.map((col) => (
            <div 
              key={col._id}
              className="rounded-2xl border border-white/5 bg-slate-900/30 p-5 flex flex-col justify-between hover:bg-slate-900/60 transition-all light:bg-white light:border-slate-200 shadow-md"
            >
              <div>
                <div className="flex justify-between items-start">
                  <span className="text-[10px] font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">DTE {col.code}</span>
                  <button 
                    onClick={() => toggleBookmark(col._id)}
                    className="text-slate-500 hover:text-red-400 p-1"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <Link 
                  href={`/colleges/${col._id}`}
                  className="text-sm font-bold text-slate-200 hover:text-purple-400 hover:underline block mt-3 line-clamp-1 light:text-slate-800"
                >
                  {col.name}
                </Link>
                <p className="text-[11px] text-slate-500 mt-1">{col.location}, Maharashtra</p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 light:border-slate-100 flex justify-between items-center text-xs">
                <div>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase">Avg Placements</p>
                  <p className="font-bold text-emerald-400 mt-0.5">{col.placements.averagePackage} LPA</p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-500 font-semibold uppercase">Annual Fees</p>
                  <p className="font-bold text-white light:text-slate-800 mt-0.5">₹{(col.fees/100000).toFixed(2)}L</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
