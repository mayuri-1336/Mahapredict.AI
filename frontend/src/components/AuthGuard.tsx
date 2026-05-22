'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { GraduationCap } from 'lucide-react';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthLoading } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  const isPublic = pathname === '/' || pathname === '/auth' || [
    '/about',
    '/blog',
    '/compare',
    '/trends',
    '/contact',
    '/colleges'
  ].some(route => pathname === route || pathname.startsWith(route + '/'));

  useEffect(() => {
    if (!isAuthLoading) {
      if (!user && !isPublic) {
        router.replace('/auth');
      } else if (user && pathname === '/auth') {
        router.replace('/');
      }
    }
  }, [user, isAuthLoading, pathname, router, isPublic]);

  // Premium loading screen while verifying token / user status
  if (isAuthLoading) {
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center bg-zinc-950 text-white font-sans overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/3 left-1/4 h-80 w-80 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/3 right-1/4 h-80 w-80 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col items-center gap-6 relative z-10">
          {/* Logo container with pulse & spin loader */}
          <div className="relative flex items-center justify-center">
            {/* Spinning gradient ring */}
            <div className="h-16 w-16 rounded-full border-2 border-purple-500/10 border-t-purple-500 animate-spin" />
            
            {/* Pulsing icon inside */}
            <div className="absolute flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 text-white shadow-lg shadow-purple-500/20 animate-pulse">
              <GraduationCap className="h-5.5 w-5.5" />
            </div>
          </div>

          <div className="text-center space-y-1">
            <h3 className="text-sm font-bold tracking-wider uppercase text-purple-400 bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              MahaPredict.AI
            </h3>
            <p className="text-xs text-slate-400 font-medium">
              Verifying credentials...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // If not logged in and attempting to visit a private route, hide the page layout to prevent flicker
  if (!user && !isPublic) {
    return null;
  }

  return <>{children}</>;
}
