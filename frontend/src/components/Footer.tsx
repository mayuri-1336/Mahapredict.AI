'use client';

import React from 'react';
import Link from 'next/link';
import { GraduationCap, Mail, HelpCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-slate-950/70 py-12 backdrop-blur-md light:bg-slate-50 light:border-slate-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Logo & Pitch */}
          <div className="space-y-4 col-span-1 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-500 text-white">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <span className="text-base font-bold text-white light:text-slate-900">
                MahaPredict<span className="text-purple-500 font-extrabold">.AI</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400 light:text-slate-500">
              State-of-the-art AI-powered college prediction platform helper for MHT-CET and JEE Main engineering aspirants. Plan your CAP rounds option form with confidence.
            </p>
            <div className="flex items-center gap-3 pt-2 text-slate-400">
              <a href="#" className="hover:text-purple-400 transition-colors">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                </svg>
              </a>
              <a href="#" className="hover:text-purple-400 transition-colors">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
                  <path d="M9 18c-4.51 2-5-2-7-2" />
                </svg>
              </a>
              <a href="mailto:support@mahapredict.ai" className="hover:text-purple-400 transition-colors"><Mail className="h-4 w-4" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 light:text-slate-700">Predictor Tools</h3>
            <ul className="mt-4 space-y-2 text-xs text-slate-400 light:text-slate-500">
              <li><Link href="/predictor" className="hover:text-purple-400 transition-colors">College Predictor</Link></li>
              <li><Link href="/compare" className="hover:text-purple-400 transition-colors">College Comparison</Link></li>
              <li><Link href="/trends" className="hover:text-purple-400 transition-colors">Cutoff Trend Visualizer</Link></li>
              <li><Link href="/counsellor" className="hover:text-purple-400 transition-colors">AI Counselling Chatbot</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 light:text-slate-700">Resources</h3>
            <ul className="mt-4 space-y-2 text-xs text-slate-400 light:text-slate-500">
              <li><Link href="/blog" className="hover:text-purple-400 transition-colors">Admission Blogs</Link></li>
              <li><Link href="/about" className="hover:text-purple-400 transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-purple-400 transition-colors">Contact Support</Link></li>
              <li><a href="https://fe2025.mahacet.org" target="_blank" rel="noopener noreferrer" className="hover:text-purple-400 transition-colors">Official MahaCET Portal</a></li>
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 light:text-slate-700">Legal Disclaimer</h3>
            <div className="flex gap-2 rounded-lg bg-white/5 p-3 text-[10px] leading-relaxed text-slate-400 light:bg-slate-200/50 light:text-slate-500">
              <HelpCircle className="h-6 w-6 text-purple-400 shrink-0" />
              <span>
                Predictions are generated based on historical CAP round cutoff statistics of previous years. Actual allotments depend on dynamic registration numbers, vacancies, and CET Cell rules.
              </span>
            </div>
          </div>

        </div>

        <div className="mt-8 border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 light:border-slate-200">
          <span>&copy; {new Date().getFullYear()} MahaPredict.AI. All rights reserved.</span>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
