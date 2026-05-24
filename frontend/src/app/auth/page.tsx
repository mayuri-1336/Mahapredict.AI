'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '../../context/AppContext';
import { 
  GraduationCap, Mail, Lock, User, 
  ArrowRight, ShieldAlert, Sparkles, RefreshCw,
  Trash2, LogOut, UserCheck, ChevronRight, Plus
} from 'lucide-react';

interface SavedAccount {
  name: string;
  email: string;
  role: 'user' | 'admin';
  method: 'credentials' | 'google';
  password?: string;
  avatarColor: string;
}

export default function AuthPage() {
  const router = useRouter();
  const { login, registerUser, loginWithGoogle, user, token, logout } = useApp();

  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Saved accounts states
  const [recentAccounts, setRecentAccounts] = useState<SavedAccount[]>([]);
  const [showSavedAccounts, setShowSavedAccounts] = useState(false);

  // Google mock modal states
  const [isGoogleModalOpen, setIsGoogleModalOpen] = useState(false);
  const [googleStep, setGoogleStep] = useState<'choose' | 'email' | 'password' | 'loading'>('email');
  const [googleEmail, setGoogleEmail] = useState('');
  const [googlePassword, setGooglePassword] = useState('');
  const [googleError, setGoogleError] = useState('');

  useEffect(() => {
    // Load recent accounts on mount
    try {
      const saved = localStorage.getItem('cp_recent_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        setRecentAccounts(parsed);
        if (parsed.length > 0) {
          setShowSavedAccounts(true);
        }
      }
    } catch (err) {
      console.error('Failed to load recent accounts:', err);
    }
  }, []);

  const saveAccountToRecent = (
    accName: string, 
    accEmail: string, 
    accRole: string, 
    accMethod: 'credentials' | 'google', 
    accPass?: string
  ) => {
    try {
      const saved = localStorage.getItem('cp_recent_accounts');
      const accounts: SavedAccount[] = saved ? JSON.parse(saved) : [];
      
      // Filter out existing account with same email
      const filtered = accounts.filter(acc => acc.email !== accEmail);
      
      const colors = [
        'from-purple-600 to-cyan-500',
        'from-blue-600 to-indigo-500',
        'from-emerald-500 to-teal-400',
        'from-orange-500 to-amber-400',
        'from-pink-500 to-rose-400'
      ];
      const randomColor = colors[Math.floor(Math.random() * colors.length)];
      
      filtered.unshift({
        name: accName,
        email: accEmail,
        role: accRole as 'user' | 'admin',
        method: accMethod,
        password: accPass,
        avatarColor: randomColor
      });
      
      const limited = filtered.slice(0, 4);
      localStorage.setItem('cp_recent_accounts', JSON.stringify(limited));
      setRecentAccounts(limited);
    } catch (err) {
      console.error('Error saving recent account:', err);
    }
  };

  const handleSavedAccountClick = async (account: SavedAccount) => {
    setErrorMsg('');
    setLoading(true);
    try {
      if (account.method === 'google') {
        const res = await loginWithGoogle(account.email, account.password || 'password123', account.name);
        if (res.success && res.user) {
          saveAccountToRecent(res.user.name, res.user.email, res.user.role, 'google', account.password || 'password123');
          router.push('/dashboard');
        } else {
          setErrorMsg(res.message || 'Google quick-auth failed.');
          setShowSavedAccounts(false);
          setEmail(account.email);
        }
      } else {
        if (account.password) {
          const res = await login(account.email, account.password);
          if (res.success && res.user) {
            saveAccountToRecent(res.user.name, res.user.email, res.user.role, 'credentials', account.password);
            router.push('/dashboard');
          } else {
            setErrorMsg(res.message || 'Login failed.');
            setShowSavedAccounts(false);
            setEmail(account.email);
            setPassword('');
          }
        } else {
          setEmail(account.email);
          setIsLogin(true);
          setShowSavedAccounts(false);
        }
      }
    } catch (err) {
      setErrorMsg('Quick login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveSavedAccount = (accEmail: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentAccounts.filter(acc => acc.email !== accEmail);
    localStorage.setItem('cp_recent_accounts', JSON.stringify(updated));
    setRecentAccounts(updated);
    if (updated.length === 0) {
      setShowSavedAccounts(false);
    }
  };

  const handleGoogleLoginClick = () => {
    setGoogleEmail('');
    setGooglePassword('');
    setGoogleError('');
    
    // Check if there are saved Google accounts
    const googleAccounts = recentAccounts.filter(acc => acc.method === 'google');
    if (googleAccounts.length > 0) {
      setGoogleStep('choose');
    } else {
      setGoogleStep('email');
    }
    setIsGoogleModalOpen(true);
  };

  const handleGoogleSavedAccountClick = async (account: SavedAccount) => {
    setGoogleError('');
    setGoogleStep('loading');
    try {
      const res = await loginWithGoogle(account.email, account.password || 'password123', account.name);
      if (res.success && res.user) {
        saveAccountToRecent(res.user.name, res.user.email, res.user.role, 'google', account.password || 'password123');
        setIsGoogleModalOpen(false);
        router.push('/dashboard');
      } else {
        setGoogleError(res.message || 'Google quick-auth failed.');
        setGoogleStep('email');
        setGoogleEmail(account.email);
      }
    } catch (err) {
      setGoogleError('Google Authentication failed.');
      setGoogleStep('email');
      setGoogleEmail(account.email);
    }
  };

  const handleGoogleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleError('');

    if (googleStep === 'email') {
      if (!googleEmail) {
        setGoogleError('Enter an email or phone number');
        return;
      }
      if (!googleEmail.includes('@')) {
        setGoogleError('Enter a valid email address');
        return;
      }
      setGoogleStep('password');
    } else if (googleStep === 'password') {
      if (!googlePassword) {
        setGoogleError('Enter your password');
        return;
      }
      setGoogleStep('loading');
      try {
        const derivedName = googleEmail.split('@')[0].replace(/[^a-zA-Z]/g, ' ');
        const nameFormatted = derivedName.charAt(0).toUpperCase() + derivedName.slice(1);
        
        const res = await loginWithGoogle(googleEmail, googlePassword, nameFormatted);
        if (res.success && res.user) {
          saveAccountToRecent(res.user.name, res.user.email, res.user.role, 'google', googlePassword);
          setIsGoogleModalOpen(false);
          router.push('/dashboard');
        } else {
          setGoogleError(res.message || 'Incorrect Google password.');
          setGoogleStep('password');
        }
      } catch (err) {
        setGoogleError('Google Authentication failed.');
        setGoogleStep('password');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email || !password) {
      setErrorMsg('Please fill in all mandatory fields.');
      return;
    }

    if (!isLogin) {
      if (!name) {
        setErrorMsg('Name is required for registration.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        const res = await login(email, password);
        if (res.success && res.user) {
          saveAccountToRecent(res.user.name, res.user.email, res.user.role, 'credentials', password);
          router.push('/dashboard');
        } else {
          setErrorMsg(res.message || 'Invalid credentials.');
        }
      } else {
        const res = await registerUser(name, email, password);
        if (res.success && res.user) {
          saveAccountToRecent(res.user.name, res.user.email, res.user.role, 'credentials', password);
          router.push('/dashboard');
        } else {
          setErrorMsg(res.message || 'Registration failed.');
        }
      }
    } catch (err) {
      setErrorMsg('An unexpected connection error occurred.');
    } finally {
      setLoading(false);
    }
  };

  // Render Logged In Screen if active session exists
  if (user && token) {
    return (
      <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="absolute top-1/4 left-1/3 h-72 w-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/3 h-72 w-72 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md glass-panel border border-white/5 rounded-3xl p-8 relative z-10 shadow-2xl light:bg-white light:border-slate-200 text-center">
          <div className="flex justify-center mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-purple-600 to-cyan-500 text-white shadow-lg">
              <UserCheck className="h-8 w-8" />
            </div>
          </div>
          <h2 className="text-lg font-bold text-white light:text-slate-900 tracking-tight mb-2">
            Welcome Back!
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            You are already logged in to MahaPredict.AI on this device.
          </p>

          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 mb-6 text-left light:border-slate-200 light:bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-purple-600 to-cyan-500 flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm">
                {user.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-white light:text-slate-900 truncate">{user.name}</h4>
                <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
              </div>
              <span className="shrink-0 text-[8px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30">
                {user.role === 'admin' ? 'Admin' : 'Student'}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => router.push('/dashboard')}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 py-3 text-xs font-bold text-white shadow-xl hover:opacity-90 transition-opacity"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            
            <button
              onClick={() => logout()}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-900/40 hover:bg-slate-900/80 py-3 text-xs font-bold text-slate-300 transition-all light:border-slate-200 light:bg-slate-100 light:text-slate-700"
            >
              <LogOut className="h-4 w-4 text-rose-400" />
              <span>Switch Accounts / Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-12">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/3 h-72 w-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/3 h-72 w-72 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md glass-panel border border-white/5 rounded-3xl p-8 relative z-10 shadow-2xl light:bg-white light:border-slate-200">
        
        {/* Logo and pitch */}
        <div className="text-center space-y-2 mb-8">
          <div className="flex justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-500 text-white shadow-lg shadow-purple-500/20">
              <GraduationCap className="h-5.5 w-5.5" />
            </div>
          </div>
          <h2 className="text-lg font-bold text-white light:text-slate-900 tracking-tight">
            {showSavedAccounts && recentAccounts.length > 0 
              ? 'Choose an Account' 
              : isLogin 
                ? 'Sign In to MahaPredict' 
                : 'Join MahaPredict.AI'}
          </h2>
          <p className="text-xs text-slate-400">
            {showSavedAccounts && recentAccounts.length > 0
              ? 'Select a previously logged in account to continue'
              : isLogin 
                ? 'Access your dashboard and bookmarks' 
                : 'Start predicting and organizing option forms'}
          </p>
        </div>

        {/* Dynamic Card Body */}
        {showSavedAccounts && recentAccounts.length > 0 ? (
          /* Recent Accounts List View */
          <div className="space-y-4">
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {recentAccounts.map((account) => (
                <div
                  key={account.email}
                  onClick={() => handleSavedAccountClick(account)}
                  className="flex items-center gap-3 rounded-2xl border border-white/5 bg-slate-900/40 hover:bg-slate-900/80 p-3 cursor-pointer group transition-all light:border-slate-200 light:bg-slate-50 light:hover:bg-slate-100"
                >
                  <div className={`h-8 w-8 rounded-full bg-gradient-to-tr ${account.avatarColor || 'from-purple-600 to-cyan-500'} flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm`}>
                    {account.name.charAt(0)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white light:text-slate-900 truncate group-hover:text-purple-400 transition-colors">
                      {account.name}
                    </h4>
                    <p className="text-[10px] text-slate-500 truncate">{account.email}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className={`text-[7px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded ${
                      account.method === 'google'
                        ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {account.method === 'google' ? 'Google' : 'Local'}
                    </span>
                    
                    <button
                      onClick={(e) => handleRemoveSavedAccount(account.email, e)}
                      className="p-1 rounded-lg hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                      title="Remove from device"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {errorMsg && (
              <div className="flex gap-2 rounded-xl bg-red-500/10 border border-red-500/25 p-3 text-[11px] text-red-400">
                <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              onClick={() => setShowSavedAccounts(false)}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/10 hover:border-white/20 bg-slate-950/20 hover:bg-slate-950/40 py-3 text-[11px] font-semibold text-slate-400 hover:text-slate-200 transition-all light:border-slate-200 light:text-slate-600 light:hover:text-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Use a different account</span>
            </button>
          </div>
        ) : (
          /* Normal Login/Register Form View */
          <>
            {/* Tab switch */}
            <div className="flex rounded-xl bg-slate-950 p-1 border border-white/5 mb-6 light:bg-slate-100 light:border-slate-200">
              <button
                onClick={() => { setIsLogin(true); setErrorMsg(''); }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                  isLogin 
                    ? 'bg-purple-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200 light:hover:text-slate-700'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => { setIsLogin(false); setErrorMsg(''); }}
                className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
                  !isLogin 
                    ? 'bg-purple-600 text-white shadow' 
                    : 'text-slate-400 hover:text-slate-200 light:hover:text-slate-700'
                }`}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Registration Name Field */}
              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full text-xs rounded-xl border border-white/10 bg-slate-900/60 p-3 pl-10 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                    />
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-purple-400" />
                  </div>
                </div>
              )}

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-900/60 p-3 pl-10 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-purple-400" />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full text-xs rounded-xl border border-white/10 bg-slate-900/60 p-3 pl-10 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-purple-400" />
                </div>
              </div>

              {/* Confirm Password (Signup only) */}
              {!isLogin && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300 light:text-slate-700">Confirm Password</label>
                  <div className="relative">
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full text-xs rounded-xl border border-white/10 bg-slate-900/60 p-3 pl-10 text-slate-200 outline-none focus:border-purple-500 light:border-slate-200 light:bg-white light:text-slate-800"
                    />
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-purple-400" />
                  </div>
                </div>
              )}

              {/* Error Message */}
              {errorMsg && (
                <div className="flex gap-2 rounded-xl bg-red-500/10 border border-red-500/25 p-3 text-[11px] text-red-400">
                  <ShieldAlert className="h-4.5 w-4.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 py-3 text-xs font-bold text-white shadow-xl hover:opacity-90 disabled:opacity-50 transition-opacity mt-4"
              >
                {loading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="relative my-5">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5 light:border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-[#0b0c10] px-2 text-slate-500 light:bg-white">Or</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleLoginClick}
              className="w-full flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-slate-900/40 hover:bg-slate-900/80 p-3 text-xs font-bold text-slate-200 transition-all light:border-slate-200 light:bg-slate-50 light:text-slate-700 light:hover:bg-slate-100"
            >
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99C6.16 7.49 8.87 5.04 12 5.04z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.97 3.7-8.62z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.24 14.57c-.24-.73-.38-1.5-.38-2.3s.14-1.57.38-2.3L1.39 6.98C.5 8.79 0 10.84 0 13s.5 4.21 1.39 6.02l3.85-3.03-.002-.42z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.03.69-2.35 1.11-4.23 1.11-3.13 0-5.84-2.45-6.76-5.51L1.39 16c1.98 3.89 5.96 6.56 10.61 6.56z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {recentAccounts.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSavedAccounts(true)}
                className="w-full text-center text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors mt-4"
              >
                ← Back to saved accounts
              </button>
            )}
          </>
        )}

        {/* Guest fallback notice */}
        <div className="mt-6 text-center text-[10px] text-slate-500 leading-relaxed">
          *If you prefer not to register, you can still query predictions as a guest. Logging in lets you save college bookmarks and access the Admin analytics dashboard if assigned admin permissions.
        </div>

      </div>

      {/* Google Mock OAuth Modal */}
      {isGoogleModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white text-slate-800 w-full max-w-[420px] rounded-xl shadow-2xl border border-slate-200 flex flex-col justify-between p-8 md:p-10 min-h-[460px] animate-in fade-in zoom-in-95 duration-200">
            {/* Top section: Google branding */}
            <div>
              <div className="flex justify-center mb-6">
                <svg className="h-7 w-7" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.64 0 3.12.56 4.28 1.67l3.2-3.2C17.52 1.58 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99C6.16 7.49 8.87 5.04 12 5.04z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.51h6.46c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.89c2.18-2.01 3.7-4.97 3.7-8.62z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.24 14.57c-.24-.73-.38-1.5-.38-2.3s.14-1.57.38-2.3L1.39 6.98C.5 8.79 0 10.84 0 13s.5 4.21 1.39 6.02l3.85-3.03-.002-.42z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.73-2.89c-1.03.69-2.35 1.11-4.23 1.11-3.13 0-5.84-2.45-6.76-5.51L1.39 16c1.98 3.89 5.96 6.56 10.61 6.56z"
                  />
                </svg>
              </div>

              {googleStep === 'choose' && (
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-normal text-slate-900 tracking-tight">Choose an account</h3>
                  <p className="text-xs text-slate-600">to continue to MahaPredict</p>
                  
                  <div className="mt-6 border border-slate-200 rounded-lg overflow-hidden text-left bg-white divide-y divide-slate-100 max-h-[220px] overflow-y-auto pr-0.5">
                    {recentAccounts
                      .filter(acc => acc.method === 'google')
                      .map((account) => (
                        <div
                          key={account.email}
                          onClick={() => handleGoogleSavedAccountClick(account)}
                          className="flex items-center gap-3 p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <div className={`h-8 w-8 rounded-full bg-gradient-to-tr ${account.avatarColor || 'from-purple-600 to-cyan-500'} flex items-center justify-center text-white font-bold text-xs uppercase shadow-sm shrink-0`}>
                            {account.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-slate-800 truncate">{account.name}</h4>
                            <p className="text-[10px] text-slate-500 truncate">{account.email}</p>
                          </div>
                        </div>
                      ))}
                    
                    <div
                      onClick={() => setGoogleStep('email')}
                      className="flex items-center gap-3 p-4 hover:bg-slate-50 cursor-pointer transition-colors text-[#1a73e8] font-medium"
                    >
                      <div className="h-8 w-8 rounded-full border border-slate-200 flex items-center justify-center bg-slate-50 shrink-0">
                        <Plus className="h-4 w-4 text-slate-500" />
                      </div>
                      <span className="text-xs">Use another account</span>
                    </div>
                  </div>
                </div>
              )}

              {googleStep === 'email' && (
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-normal text-slate-900 tracking-tight">Sign in with Google</h3>
                  <p className="text-xs text-slate-600">to continue to MahaPredict</p>
                </div>
              )}

              {googleStep === 'password' && (
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-normal text-slate-900 tracking-tight">Welcome</h3>
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 bg-slate-50">
                    <User className="h-3.5 w-3.5 text-slate-500" />
                    <span>{googleEmail}</span>
                  </div>
                </div>
              )}

              {googleStep === 'loading' && (
                <div className="text-center space-y-4 py-8 mt-4">
                  <RefreshCw className="h-8 w-8 animate-spin mx-auto text-[#1a73e8]" />
                  <p className="text-xs text-slate-600 font-medium">Verifying with Google...</p>
                </div>
              )}

              {/* Form fields */}
              {googleStep !== 'loading' && googleStep !== 'choose' && (
                <form onSubmit={handleGoogleNext} className="mt-8 space-y-4">
                  {googleStep === 'email' && (
                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={googleEmail}
                          onChange={(e) => setGoogleEmail(e.target.value)}
                          placeholder="Email or phone"
                          className="w-full text-sm border border-slate-300 rounded-md p-3.5 text-slate-900 outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                        />
                      </div>
                      <p className="text-[10.5px] text-slate-500 leading-relaxed pt-2">
                        To continue, Google will share your name, email address, profile picture, and preference details with MahaPredict.
                      </p>
                    </div>
                  )}

                  {googleStep === 'password' && (
                    <div className="space-y-1.5">
                      <div className="relative">
                        <input
                          type="password"
                          required
                          value={googlePassword}
                          onChange={(e) => setGooglePassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full text-sm border border-slate-300 rounded-md p-3.5 text-slate-900 outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <button
                          type="button"
                          onClick={() => setGoogleStep('email')}
                          className="text-[#1a73e8] font-medium hover:underline"
                        >
                          Forgot email?
                        </button>
                      </div>
                    </div>
                  )}

                  {googleError && (
                    <div className="flex gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-[11px] text-red-600 mt-2">
                      <ShieldAlert className="h-4 w-4 shrink-0" />
                      <span>{googleError}</span>
                    </div>
                  )}

                  {/* Buttons footer */}
                  <div className="flex items-center justify-between mt-8 pt-4">
                    {googleStep === 'email' ? (
                      <button
                        type="button"
                        onClick={() => setIsGoogleModalOpen(false)}
                        className="text-xs text-slate-600 hover:text-slate-900 font-semibold px-2 py-1.5"
                      >
                        Cancel
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => { setGoogleStep('email'); setGoogleError(''); }}
                        className="text-xs text-slate-600 hover:text-slate-900 font-semibold px-2 py-1.5"
                      >
                        Back
                      </button>
                    )}

                    <button
                      type="submit"
                      className="rounded-md bg-[#1a73e8] hover:bg-[#1557b0] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors"
                    >
                      {googleStep === 'email' ? 'Next' : 'Sign in'}
                    </button>
                  </div>
                </form>
              )}

              {/* Choose step cancel footer */}
              {googleStep === 'choose' && (
                <div className="flex items-center justify-between mt-8 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsGoogleModalOpen(false)}
                    className="text-xs text-slate-600 hover:text-slate-900 font-semibold px-2 py-1.5"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {/* Bottom branding footer */}
            <div className="flex justify-between items-center text-[10px] text-slate-500 pt-6 border-t border-slate-100 mt-8">
              <span className="cursor-pointer hover:text-slate-800">English (United States)</span>
              <div className="flex gap-3">
                <span className="cursor-pointer hover:text-slate-800">Help</span>
                <span className="cursor-pointer hover:text-slate-800">Privacy</span>
                <span className="cursor-pointer hover:text-slate-800">Terms</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
