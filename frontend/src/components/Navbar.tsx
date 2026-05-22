'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '../context/AppContext';
import { 
  Menu, X, Sun, Moon, LogOut, User, 
  ChevronDown, GraduationCap, LayoutDashboard, Settings
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, theme, toggleTheme } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { name: 'Predictor', href: '/predictor' },
    { name: 'Compare', href: '/compare' },
    { name: 'Trends', href: '/trends' },
    { name: 'AI Counsellor', href: '/counsellor' },
    { name: 'Blogs', href: '/blog' },
    { name: 'About', href: '/about' },
  ];

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-500 text-white shadow-lg shadow-purple-500/20">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-lg font-bold tracking-tight text-transparent dark:from-white dark:to-slate-300 light:from-slate-900 light:to-slate-700">
                MahaPredict<span className="text-purple-500 font-extrabold">.AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive(link.href)
                      ? 'text-purple-400'
                      : 'text-slate-300 hover:text-white light:text-slate-600 light:hover:text-slate-900'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-white/5 bg-white/5 hover:bg-white/10 text-slate-300 transition-colors light:text-slate-600"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>

            {/* Auth Buttons */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors light:text-slate-700"
                >
                  <User className="h-4 w-4 text-purple-400" />
                  <span>{user.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-60" />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/5 bg-slate-900/95 p-1 shadow-2xl backdrop-blur-xl ring-1 ring-black/5 light:bg-white light:border-slate-200">
                    <Link
                      href="/dashboard"
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 light:text-slate-600 light:hover:bg-slate-50"
                    >
                      <LayoutDashboard className="h-4 w-4 text-purple-400" />
                      Dashboard
                    </Link>
                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 light:text-slate-600 light:hover:bg-slate-50"
                      >
                        <Settings className="h-4 w-4 text-cyan-400" />
                        Admin Panel
                      </Link>
                    )}
                    <button
                      onClick={() => {
                        logout();
                        setShowDropdown(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth"
                className="rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-purple-500/10 hover:opacity-90 transition-opacity"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-slate-300 light:text-slate-600"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg border border-white/5 bg-white/5 text-slate-300 light:text-slate-600"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {isOpen && (
        <div className="md:hidden border-t border-white/5 bg-slate-950/95 px-4 py-4 space-y-3 backdrop-blur-xl light:bg-white light:border-slate-200">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setIsOpen(false)}
              className={`block rounded-lg px-3 py-2 text-base font-medium transition-colors ${
                isActive(link.href)
                  ? 'bg-purple-500/10 text-purple-400'
                  : 'text-slate-300 hover:bg-white/5 light:text-slate-600 light:hover:bg-slate-50'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <hr className="border-white/5 light:border-slate-100" />
          {user ? (
            <div className="space-y-2">
              <div className="px-3 text-xs text-slate-400">Signed in as {user.name}</div>
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className="block rounded-lg px-3 py-2 text-base font-medium text-slate-300 hover:bg-white/5 light:text-slate-600"
              >
                Dashboard
              </Link>
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  onClick={() => setIsOpen(false)}
                  className="block rounded-lg px-3 py-2 text-base font-medium text-slate-300 hover:bg-white/5 light:text-slate-600"
                >
                  Admin Panel
                </Link>
              )}
              <button
                onClick={() => {
                  logout();
                  setIsOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-base font-medium text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="h-5 w-5" />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/auth"
              onClick={() => setIsOpen(false)}
              className="block rounded-lg bg-gradient-to-r from-purple-600 to-cyan-500 py-2.5 text-center text-base font-semibold text-white shadow-md hover:opacity-90 transition-opacity"
            >
              Sign In
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
