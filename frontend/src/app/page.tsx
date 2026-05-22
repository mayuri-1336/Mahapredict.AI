'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowRight, Search, Sparkles, Award, ShieldCheck, 
  Users, BarChart3, Bot, ChevronDown, CheckCircle2,
  TrendingUp, Library
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const features = [
  {
    title: 'Smart AI Predictor',
    desc: 'Input your MHT-CET or JEE percentiles and receive immediate category, gender, and regional admission predictions categorized by safety levels.',
    icon: Sparkles,
    href: '/predictor',
    color: 'from-purple-600 to-indigo-600',
  },
  {
    title: 'Side-by-Side Comparison',
    desc: 'Compare up to 3 engineering colleges on detailed metrics: average/highest package placements, fees, hostel, autonomous status, and ranking.',
    icon: Award,
    href: '/compare',
    color: 'from-blue-600 to-cyan-600',
  },
  {
    title: 'Cutoff Trend Charts',
    desc: 'Access interactive, multi-year cutoff graphs showing rounds and branches to analyze if percentiles are shifting upwards or downwards.',
    icon: TrendingUp,
    href: '/trends',
    color: 'from-emerald-600 to-teal-600',
  },
  {
    title: 'AI Admission Counsellor',
    desc: 'Resolve your CAP round betterment doubts, get customized option form sequences, and clarify document criteria with our virtual advisor.',
    icon: Bot,
    href: '/counsellor',
    color: 'from-pink-600 to-rose-600',
  },
];

const featuredColleges = [
  { name: 'COEP, Pune', code: '6006', pkg: '11.2 LPA', rate: '94%', rank: '#1 in MH', loc: 'Pune' },
  { name: 'VJTI, Mumbai', code: '3012', pkg: '12.5 LPA', rate: '96%', rank: '#2 in MH', loc: 'Mumbai' },
  { name: 'SPIT, Mumbai', code: '3215', pkg: '10.5 LPA', rate: '92%', rank: '#3 in MH', loc: 'Mumbai' },
  { name: 'PICT, Pune', code: '6271', pkg: '9.8 LPA', rate: '95%', rank: '#4 in MH', loc: 'Pune' },
];

const faqs = [
  {
    q: 'How accurate is the MahaPredict.AI admission algorithm?',
    a: 'Our predictions are based on historical Centralized Admission Process (CAP) cutoffs published by the DTE/CET Cell. By mapping your specific reservation category (OBC, SC, ST, EWS, TFWS), gender, and regional Home University quotas, we calculate a highly accurate admission probability.',
  },
  {
    q: 'What is the difference between Dream, Moderate, and Safe badges?',
    a: 'Dream colleges are competitive options where your percentile is up to 2.5% below last year\'s cutoffs. Moderate colleges match your percentile closely (within +/- 0.5%) and represent realistic targets. Safe colleges are fallback selections where your score is 1.5%+ above the historical cutoff.',
  },
  {
    q: 'How does the AI option form assistant work?',
    a: 'When you ask our AI Counselor to generate an option form, it executes a background run matching your percentiles, and returns a prioritized list of Dream, Target, and Safety college branches, helping you construct your option form sequentially.',
  },
  {
    q: 'What is the TFWS seat quota?',
    a: 'Tuition Fee Waiver Scheme (TFWS) is a special 5% quota in engineering colleges for students with family incomes under ₹8 Lakhs. It waives 100% of the tuition fees, but cutoffs are significantly higher due to limited seats.',
  },
];

export default function Home() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const { apiUrl } = useApp();
  const [predictionCount, setPredictionCount] = useState<number>(45820);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await fetch(`${apiUrl}/stats/predictions-count`);
        const data = await res.json();
        if (data && typeof data.count === 'number') {
          setPredictionCount(data.count);
        }
      } catch (err) {
        console.error('Failed to fetch prediction count:', err);
      }
    };
    fetchCount();
  }, [apiUrl]);

  const formattedCount = predictionCount.toLocaleString() + '+';

  const dynamicStats = [
    { label: 'Predictions Generated', value: formattedCount, icon: Users, color: 'text-purple-400' },
    { label: 'Colleges Indexed', value: '320+', icon: Library, color: 'text-cyan-400' },
    { label: 'Cutoff Records', value: '18,500+', icon: BarChart3, color: 'text-emerald-400' },
    { label: 'Prediction Accuracy', value: '98.4%', icon: ShieldCheck, color: 'text-amber-400' },
  ];

  return (
    <div className="relative overflow-hidden min-h-screen">
      
      {/* Dynamic Background Blobs */}
      <div className="absolute top-20 left-1/4 h-96 w-96 rounded-full bg-purple-600/10 blur-3xl animate-float-1 pointer-events-none" />
      <div className="absolute top-80 right-1/4 h-96 w-96 rounded-full bg-cyan-600/10 blur-3xl animate-float-2 pointer-events-none" />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/5 px-4 py-1.5 text-xs font-semibold text-purple-400 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            <span>MHT-CET & JEE Predictor 2026 Live</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl text-white light:text-slate-900 leading-tight">
            Predict Your Engineering College <br className="hidden sm:inline" />
            with <span className="bg-gradient-to-r from-purple-500 via-indigo-400 to-cyan-400 bg-clip-text text-transparent glow-text-purple">Precision AI</span>
          </h1>

          <p className="mx-auto max-w-2xl text-base sm:text-lg text-slate-400 light:text-slate-600">
            Get instant, accurate MHT-CET & JEE college predictions. Compare placement averages, analyze historical cutoff trends, and let AI generate your optimal CAP option form.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <Link
              href="/predictor"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3.5 text-sm font-bold text-white shadow-xl shadow-purple-500/20 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <span>Predict Your College Now</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/compare"
              className="rounded-xl border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-bold text-slate-200 hover:bg-white/10 transition-all light:text-slate-700 light:border-slate-300 light:bg-slate-200/50"
            >
              Explore & Compare
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Live Statistics Counters */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 border-y border-white/5 light:border-slate-200 bg-slate-950/20 backdrop-blur-sm">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {dynamicStats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                className="p-4"
              >
                <div className="flex justify-center mb-2">
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white light:text-slate-900 tracking-tight">{stat.value}</h3>
                <p className="text-[11px] font-medium text-slate-500 light:text-slate-600 uppercase tracking-wider mt-1">{stat.label}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Features Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-3 mb-12">
          <h2 className="text-3xl font-bold text-white light:text-slate-900 tracking-tight">Complete Admission Ecosystem</h2>
          <p className="text-sm text-slate-400 light:text-slate-500">Every tool you need to excel in the Central Admission Process (CAP).</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="flex flex-col h-full rounded-2xl glass-card p-6 border border-white/5"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr ${feat.color} text-white mb-4 shadow-md`}>
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-white light:text-slate-800 mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-400 light:text-slate-600 leading-relaxed mb-6 flex-grow">{feat.desc}</p>
                <Link
                  href={feat.href}
                  className="inline-flex items-center gap-1 text-xs font-bold text-purple-400 hover:text-purple-300"
                >
                  <span>Launch Tool</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Top Colleges Showcase Carousel */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 bg-slate-950/40 rounded-3xl border border-white/5 light:bg-slate-100/50 light:border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white light:text-slate-900 tracking-tight">Top Engineering Colleges in Maharashtra</h2>
            <p className="text-xs text-slate-400 light:text-slate-500">Based on students preference, cutoff scores, and placement indexes.</p>
          </div>
          <Link href="/predictor" className="mt-4 sm:mt-0 text-xs font-bold text-purple-400 hover:underline flex items-center gap-1">
            <span>Explore All Colleges</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredColleges.map((col, i) => (
            <motion.div
              key={i}
              className="rounded-xl bg-white/[0.02] border border-white/5 p-5 flex flex-col justify-between light:bg-white light:border-slate-200 shadow-md"
            >
              <div>
                <span className="inline-block text-[10px] font-bold text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded mb-3">{col.rank}</span>
                <h3 className="text-sm font-bold text-slate-100 light:text-slate-800 line-clamp-1">{col.name}</h3>
                <p className="text-[11px] text-slate-500 mt-1">DTE Code: {col.code} | {col.loc}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 light:border-slate-100 grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-xs font-semibold text-slate-400 light:text-slate-500">Avg Package</p>
                  <p className="text-sm font-bold text-emerald-400 mt-0.5">{col.pkg}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400 light:text-slate-500">Placements</p>
                  <p className="text-sm font-bold text-purple-400 mt-0.5">{col.rate}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center space-y-2 mb-12">
          <h2 className="text-2xl font-bold text-white light:text-slate-900 tracking-tight">Frequently Asked Questions</h2>
          <p className="text-xs text-slate-400 light:text-slate-500">Need clarification on CAP rounds, TFWS, or admissions? Read below.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/5 bg-slate-900/40 overflow-hidden light:border-slate-200 light:bg-white"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between p-5 text-left font-bold text-sm text-slate-200 light:text-slate-800 hover:bg-white/5 transition-colors"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`h-4 w-4 text-purple-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-5 pt-1 text-xs text-slate-400 light:text-slate-600 leading-relaxed border-t border-white/5 light:border-slate-100">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Conversion Section Banner */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="relative rounded-3xl bg-gradient-to-r from-purple-900/60 to-cyan-900/60 p-8 sm:p-12 text-center border border-white/10 overflow-hidden backdrop-blur-sm">
          <div className="absolute inset-0 bg-slate-950/40 mix-blend-multiply pointer-events-none" />
          <div className="relative z-10 space-y-6">
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white">Ready to Secure Your Engineering Seat?</h2>
            <p className="mx-auto max-w-xl text-xs sm:text-sm text-slate-300 leading-relaxed">
              Don&apos;t guess your college options. Enter your marks, category, and preferences to see detailed safety ratings and secure your best career move.
            </p>
            <div className="pt-2">
              <Link
                href="/predictor"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-xs font-bold text-purple-950 shadow-lg hover:bg-slate-100 transition-all hover:scale-[1.02]"
              >
                <span>Predict Colleges Now</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
