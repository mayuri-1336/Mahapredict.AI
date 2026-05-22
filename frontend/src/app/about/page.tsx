'use client';

import React from 'react';
import { ShieldCheck, Award, Users, GraduationCap, MapPin, Code } from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Hero section */}
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-1.5 text-purple-400 bg-purple-500/5 border border-purple-500/25 px-3 py-1 rounded-full text-xs font-semibold">
          <GraduationCap className="h-4 w-4" />
          <span>Our Vision</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white light:text-slate-900 sm:text-4xl tracking-tight leading-tight">
          Empowering Maharashtra&apos;s Engineering Aspirants
        </h1>
        <p className="text-sm text-slate-400 light:text-slate-600 leading-relaxed">
          MahaPredict.AI was engineered to demystify the Centralized Admission Process (CAP) for MHT-CET and JEE candidates. By combining state-of-the-art predictive matching with student-first UX, we help thousands secure their dream college branches.
        </p>
      </section>

      {/* Core Values / Why us */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            title: 'Precision Analytics',
            desc: 'Our algorithms process multi-year CAP round cutoffs, accounting for regional home universities (home vs other university seats) and gender quotas.',
            icon: ShieldCheck,
            color: 'text-purple-400 bg-purple-500/10 border-purple-500/20'
          },
          {
            title: 'Unbiased Data Integrity',
            desc: 'We are completely independent. Our comparison metrics (placements, packages, college fees, ratings) are sourced from official DTE publications and student reviews.',
            icon: Award,
            color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20'
          },
          {
            title: 'Virtual Counselors',
            desc: 'Admissions are complex. Our AI counselor guides students on option form sequences, helping them avoid critical seat forfeiture mistakes.',
            icon: Users,
            color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
          }
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="rounded-2xl border border-white/5 bg-slate-900/30 p-6 light:bg-white light:border-slate-200 shadow-md space-y-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${item.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white light:text-slate-800">{item.title}</h3>
              <p className="text-xs text-slate-400 light:text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      {/* Technology & Stack details */}
      <section className="rounded-3xl border border-white/5 bg-slate-950/40 p-8 sm:p-12 light:bg-slate-100/50 light:border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white light:text-slate-900 tracking-tight">Built with Cutting-Edge Technology</h2>
            <p className="text-xs text-slate-400 light:text-slate-600 leading-relaxed">
              Our architecture is designed for peak speed and correctness under heavy concurrent loads during CAP rounds. By using a decoupled headless stack, predictions generate in milliseconds.
            </p>
            <div className="space-y-3">
              {[
                'Next.js 14 & React Client interfaces with Framer Motion UI',
                'Node.js & Express RESTful API backends with JWT verification',
                'Mongoose schemas with stateful memory offline fallbacks',
                'Recharts vector data rendering engines for cutoff visual lines'
              ].map((tech, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-300 light:text-slate-700">
                  <Code className="h-4 w-4 text-purple-400 shrink-0" />
                  <span>{tech}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative rounded-2xl overflow-hidden aspect-video border border-white/5 bg-slate-900 flex items-center justify-center">
            <div className="text-center p-6 space-y-3">
              <GraduationCap className="h-12 w-12 text-purple-500 mx-auto animate-float-1" />
              <p className="text-sm font-bold text-slate-200">MahaPredict.AI Portal</p>
              <p className="text-[10px] text-slate-500">v1.2.0 Production Ready</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
