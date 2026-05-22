'use client';

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Search, Sparkles, Filter, SlidersHorizontal, BookMarked, 
  ArrowRight, ArrowLeft, RefreshCw, Download, Layers,
  MapPin, DollarSign, Award, GraduationCap, CheckCircle
} from 'lucide-react';
import Link from 'next/link';

interface PredictResult {
  collegeId: string;
  collegeName: string;
  code: string;
  location: string;
  type: string;
  autonomous: boolean;
  fees: number;
  placements: {
    highestPackage: number;
    averagePackage: number;
    placementRate: number;
  };
  ranking: {
    state?: number;
    national?: number;
  };
  branch: string;
  cutoffPercentile: number;
  cutoffRank: number;
  seatType: string;
  seatDescription: string;
  probability: number;
  status: 'Safe' | 'Moderate' | 'Dream';
  image?: string;
}

export default function PredictorPage() {
  const { token, savedColleges, toggleBookmark, apiUrl } = useApp();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PredictResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    examType: 'MHT-CET',
    percentile: '',
    category: 'OPEN',
    gender: 'Male',
    homeUniversity: 'Pune',
    tfws: false,
    ews: false,
    branchPreference: 'All',
    capRound: '3',
    city: 'All',
    feesMax: 'All',
    autonomous: 'All',
    collegeType: 'All',
  });

  const [validationError, setValidationError] = useState('');

  // Handle Form changes
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      let val = value;
      if (name === 'percentile') {
        // Enforce numeric only: allow digits and at most one decimal point
        const cleaned = value.replace(/[^0-9.]/g, '');
        const parts = cleaned.split('.');
        val = parts[0] + (parts.length > 1 ? '.' + parts.slice(1).join('') : '');
      }
      setFormData(prev => ({ ...prev, [name]: val }));
    }
    setValidationError('');
  };

  const handlePredict = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    const pctNum = Number(formData.percentile);
    if (!formData.percentile || isNaN(pctNum) || pctNum < 0 || pctNum > 100) {
      setValidationError('Please enter a valid percentile between 0 and 100.');
      return;
    }

    setLoading(true);
    setValidationError('');

    try {
      const res = await fetch(`${apiUrl}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          percentile: pctNum,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setResults(data.predictions);
        setHasSearched(true);
        // Scroll to results
        setTimeout(() => {
          document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      } else {
        setValidationError(data.message || 'Error executing predictor search.');
      }
    } catch (err) {
      console.error(err);
      setValidationError('Failed to connect to API server.');
    } finally {
      setLoading(false);
    }
  };

  // Compare List local storage hook
  const handleAddToCompare = (col: PredictResult) => {
    const stored = localStorage.getItem('cp_compare_list');
    let compareList: any[] = stored ? JSON.parse(stored) : [];
    
    // Check if already in compare
    const exists = compareList.some(item => item.collegeId === col.collegeId && item.branch === col.branch);
    if (exists) {
      alert(`${col.collegeName} (${col.branch}) is already in comparison list.`);
      return;
    }

    if (compareList.length >= 3) {
      alert('You can compare a maximum of 3 colleges side-by-side.');
      return;
    }

    compareList.push({
      collegeId: col.collegeId,
      collegeName: col.collegeName,
      branch: col.branch,
      location: col.location,
      fees: col.fees,
      avgPackage: col.placements.averagePackage,
      highestPackage: col.placements.highestPackage,
      placementRate: col.placements.placementRate,
      type: col.type,
      autonomous: col.autonomous,
      ranking: col.ranking.national || 'N/A'
    });

    localStorage.setItem('cp_compare_list', JSON.stringify(compareList));
    alert(`Added ${col.collegeName} - ${col.branch} to comparison list!`);
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Title */}
      <div className="space-y-2 text-center mb-10">
        <div className="inline-flex items-center gap-1 text-purple-400 bg-purple-500/5 px-3 py-1 rounded-full text-xs font-semibold border border-purple-500/20">
          <Sparkles className="h-3.5 w-3.5" />
          <span>CAP Round Predictor</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white light:text-slate-900 sm:text-4xl tracking-tight">AI College Predictor Wizard</h1>
        <p className="text-xs sm:text-sm text-slate-400 light:text-slate-500 max-w-xl mx-auto">
          Complete the details below to analyze which top colleges and engineering branches are open to you.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Predictor Form Card (Step Wizard) */}
        <div className="lg:col-span-1 glass-panel border border-white/5 rounded-2xl p-6 h-fit sticky top-20 shadow-xl">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-base font-bold text-white light:text-slate-900">Predictor Form</h2>
            <span className="text-xs text-purple-400 font-semibold bg-purple-500/10 px-2 py-0.5 rounded">Step {step} of 3</span>
          </div>

          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden mb-6 light:bg-slate-200">
            <div 
              className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
            
            {/* STEP 1: SCORE & EXAM TYPE */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Exam Type</label>
                  <select 
                    name="examType" 
                    value={formData.examType} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="MHT-CET">MHT-CET (Maharashtra Candidates)</option>
                    <option value="JEE">JEE Main (All India Candidates)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Entrance Percentile</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      name="percentile"
                      value={formData.percentile} 
                      onChange={handleChange}
                      placeholder="e.g. 98.75"
                      className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 pl-10 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                    />
                    <GraduationCap className="absolute left-3.5 top-3.5 h-4 w-4 text-purple-400" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">CAP Round Target</label>
                  <select 
                    name="capRound" 
                    value={formData.capRound} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="1">CAP Round 1 (Initial allotments)</option>
                    <option value="2">CAP Round 2 (Subsequent betterment)</option>
                    <option value="3">CAP Round 3 (Final counseling list)</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 2: CATEGORY & RESERVATION */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Reservation Category</label>
                  <select 
                    name="category" 
                    value={formData.category} 
                    onChange={handleChange}
                    disabled={formData.examType === 'JEE'}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 disabled:opacity-50 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="OPEN">OPEN / General</option>
                    <option value="OBC">OBC (Other Backward Class)</option>
                    <option value="SC">SC (Scheduled Caste)</option>
                    <option value="ST">ST (Scheduled Tribe)</option>
                    <option value="EWS">EWS (Economically Weaker Section)</option>
                    <option value="TFWS">TFWS (Fee Waiver Scheme)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Gender</label>
                  <select 
                    name="gender" 
                    value={formData.gender} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="Male">Male / General seats</option>
                    <option value="Female">Female (Eligible for Ladies & General seats)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Home University Region</label>
                  <select 
                    name="homeUniversity" 
                    value={formData.homeUniversity} 
                    onChange={handleChange}
                    disabled={formData.examType === 'JEE'}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 disabled:opacity-50 light:border-slate-300 light:bg-white light:text-slate-800"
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

                {formData.examType === 'MHT-CET' && (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="tfws"
                        name="tfws"
                        checked={formData.tfws} 
                        onChange={handleChange}
                        className="rounded border-white/10 bg-slate-900/60 text-purple-600 focus:ring-purple-500 h-4 w-4"
                      />
                      <label htmlFor="tfws" className="text-xs font-medium text-slate-300 light:text-slate-700">TFWS Quota (Tuition Fee Waiver)</label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        id="ews"
                        name="ews"
                        checked={formData.ews} 
                        onChange={handleChange}
                        className="rounded border-white/10 bg-slate-900/60 text-purple-600 focus:ring-purple-500 h-4 w-4"
                      />
                      <label htmlFor="ews" className="text-xs font-medium text-slate-300 light:text-slate-700">Apply EWS Quota</label>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: PREFERENCES & FILTER */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Branch Preference</label>
                  <select 
                    name="branchPreference" 
                    value={formData.branchPreference} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="All">All Branches</option>
                    <option value="Computer Engineering">Computer Engineering / CSE</option>
                    <option value="Information Technology">Information Technology</option>
                    <option value="Artificial Intelligence & Data Science">AI & Data Science</option>
                    <option value="Electronics & Telecommunication">Electronics & Telecom (ENTC)</option>
                    <option value="Mechanical Engineering">Mechanical Engineering</option>
                    <option value="Civil Engineering">Civil Engineering</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">College Location</label>
                  <select 
                    name="city" 
                    value={formData.city} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="All">All Cities</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Pune">Pune</option>
                    <option value="Nagpur">Nagpur</option>
                    <option value="Nashik">Nashik</option>
                    <option value="Jalgaon">Jalgaon</option>
                    <option value="Aurangabad">Aurangabad</option>
                    <option value="Sangli">Sangli</option>
                    <option value="Amravati">Amravati</option>
                    <option value="Nanded">Nanded</option>
                    <option value="Solapur">Solapur</option>
                    <option value="Gadchiroli">Gadchiroli</option>
                    <option value="Lonere">Lonere</option>
                    <option value="Kolhapur">Kolhapur</option>
                    <option value="Latur">Latur</option>
                    <option value="Chandrapur">Chandrapur</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Autonomous Status</label>
                  <select 
                    name="autonomous" 
                    value={formData.autonomous} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="All">All Colleges</option>
                    <option value="Autonomous">Autonomous Only</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">College Type</label>
                  <select 
                    name="collegeType" 
                    value={formData.collegeType} 
                    onChange={handleChange}
                    className="w-full text-sm rounded-xl border border-white/10 bg-slate-900/60 p-3 text-slate-200 outline-none focus:border-purple-500 light:border-slate-300 light:bg-white light:text-slate-800"
                  >
                    <option value="All">All Types</option>
                    <option value="Govt">Government Only</option>
                    <option value="Private">Private Only</option>
                  </select>
                </div>
              </div>
            )}

            {validationError && (
              <p className="text-[11px] font-medium text-red-400 bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">{validationError}</p>
            )}

            {/* Navigation buttons */}
            <div className="flex gap-3 pt-4 border-t border-white/5 light:border-slate-100">
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs text-slate-200 hover:bg-white/10 light:text-slate-700 light:border-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 1 && !formData.percentile) {
                      setValidationError('Percentile score is required.');
                      return;
                    }
                    setStep(step + 1);
                  }}
                  className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white hover:bg-purple-700"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handlePredict()}
                  disabled={loading}
                  className="flex-grow flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 py-2.5 text-xs font-bold text-white shadow-lg hover:opacity-90 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Get Predictions</span>
                    </>
                  )}
                </button>
              )}
            </div>

          </form>
        </div>

        {/* Results Pane */}
        <div id="results-section" className="lg:col-span-2 space-y-6">
          
          {hasSearched ? (
            <div className="space-y-6">
              
              {/* Header panel */}
              <div className="flex items-center justify-between bg-white/[0.02] border border-white/5 rounded-2xl p-4 light:bg-slate-100 light:border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-slate-100 light:text-slate-800">
                    Predicted Colleges for <span className="text-purple-400">{formData.percentile}%</span> ({formData.examType})
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Category: {formData.category} | University: {formData.homeUniversity} | Round: {formData.capRound}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={handleDownloadPDF}
                    className="flex items-center gap-1.5 rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 light:text-slate-700 light:border-slate-200"
                  >
                    <Download className="h-3.5 w-3.5 text-purple-400" />
                    <span>Print Report</span>
                  </button>
                </div>
              </div>

              {results.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center border border-white/5 space-y-3">
                  <Layers className="h-10 w-10 text-purple-400 mx-auto opacity-55" />
                  <h3 className="text-base font-bold text-white light:text-slate-800">No Eligible Colleges Found</h3>
                  <p className="text-xs text-slate-400 light:text-slate-500 max-w-md mx-auto">
                    Try choosing a lower CAP Round, clearing location/autonomous filters, or altering branch preferences to see matching cutoffs.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {results.map((col, idx) => {
                    const isSaved = savedColleges.includes(col.collegeId);
                    
                    return (
                      <div 
                        key={idx}
                        className="rounded-2xl border border-white/5 bg-slate-900/30 p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between hover:bg-slate-900/60 transition-all duration-300 light:bg-white light:border-slate-200"
                      >
                        {/* Left Content */}
                        <div className="space-y-3 flex-grow">
                          
                          {/* Badges row */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              col.status === 'Safe' 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                : col.status === 'Moderate'
                                  ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                  : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                            }`}>
                              {col.status} Badge
                            </span>
                            <span className="text-[10px] font-medium text-slate-400 bg-white/5 border border-white/5 px-2 py-0.5 rounded light:bg-slate-100">
                              Cutoff: {col.cutoffPercentile}%
                            </span>
                            {col.autonomous && (
                              <span className="text-[10px] font-medium text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                                Autonomous
                              </span>
                            )}
                            <span className="text-[10px] font-medium text-slate-500">DTE: {col.code}</span>
                          </div>

                          {/* College Name & Branch */}
                          <div>
                            <Link 
                              href={`/colleges/${col.collegeId}`} 
                              className="text-base font-bold text-slate-100 hover:text-purple-400 hover:underline transition-colors light:text-slate-800 line-clamp-1"
                            >
                              {col.collegeName}
                            </Link>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Branch: <span className="text-slate-200 font-semibold light:text-slate-700">{col.branch}</span>
                            </p>
                          </div>

                          {/* Placements & Fees mini details */}
                          <div className="grid grid-cols-3 gap-4 pt-2 text-slate-400 border-t border-white/5 light:border-slate-100 max-w-sm">
                            <div>
                              <p className="text-[10px] text-slate-500 font-medium">Avg Package</p>
                              <p className="text-xs font-bold text-emerald-400 mt-0.5">{col.placements.averagePackage} LPA</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-500 font-medium">Placement Rate</p>
                              <p className="text-xs font-bold text-white mt-0.5 light:text-slate-800">{col.placements.placementRate}%</p>
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-500 font-medium">Annual Fees</p>
                              <p className="text-xs font-bold text-white mt-0.5 light:text-slate-800">₹{(col.fees/100000).toFixed(2)}L</p>
                            </div>
                          </div>

                        </div>

                        {/* Right Content: Probability ring & CTA buttons */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 w-full sm:w-auto shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-white/5">
                          
                          {/* Circular Meter representation */}
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-[10px] text-slate-500 font-semibold">Admission Chance</p>
                              <p className={`text-base font-extrabold ${
                                col.status === 'Safe' ? 'text-emerald-400' : col.status === 'Moderate' ? 'text-amber-400' : 'text-purple-400'
                              }`}>{col.probability}%</p>
                            </div>
                            
                            <div className="relative h-10 w-10 flex items-center justify-center">
                              <svg className="h-full w-full transform -rotate-90">
                                <circle 
                                  cx="20" cy="20" r="16" 
                                  className="stroke-white/5 fill-transparent light:stroke-slate-200" 
                                  strokeWidth="3.5"
                                />
                                <circle 
                                  cx="20" cy="20" r="16" 
                                  className={`fill-transparent transition-all duration-500 ${
                                    col.status === 'Safe' ? 'stroke-emerald-400' : col.status === 'Moderate' ? 'stroke-amber-400' : 'stroke-purple-500'
                                  }`} 
                                  strokeWidth="3.5"
                                  strokeDasharray="100"
                                  strokeDashoffset={100 - col.probability}
                                />
                              </svg>
                            </div>
                          </div>

                          {/* Quick buttons */}
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAddToCompare(col)}
                              className="rounded-lg border border-white/5 bg-white/5 px-2.5 py-1.5 text-[10px] font-bold text-slate-300 hover:bg-white/10 light:text-slate-700 light:border-slate-200"
                              title="Add to compare side-by-side"
                            >
                              Compare
                            </button>
                            <button
                              onClick={() => toggleBookmark(col.collegeId)}
                              className={`rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition-all ${
                                isSaved 
                                  ? 'bg-purple-600 border-purple-600 text-white' 
                                  : 'bg-white/5 border-white/5 text-slate-300 hover:bg-white/10 light:text-slate-700 light:border-slate-200'
                              }`}
                            >
                              {isSaved ? 'Saved' : 'Save'}
                            </button>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 space-y-4">
              <Sparkles className="h-12 w-12 text-purple-400 mx-auto animate-pulse" />
              <h3 className="text-lg font-bold text-white light:text-slate-800">Enter Details to Predict</h3>
              <p className="text-xs text-slate-400 light:text-slate-500 max-w-sm mx-auto">
                Fill out the step wizard form on the left, click &apos;Get Predictions&apos; and see detailed, matching college options instantly.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
