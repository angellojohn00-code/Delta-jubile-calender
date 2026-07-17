import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Mail, 
  Lock, 
  User as UserIcon, 
  Calendar, 
  Sparkles, 
  AlertCircle, 
  ArrowRight,
  Database,
  ArrowUpRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LoginView: React.FC = () => {
  const { 
    login, 
    signup, 
    authLoading, 
    authError, 
    supabaseConfigured,
    emailVerificationPending,
    setEmailVerificationPending
  } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      let success = false;
      if (isSignUp) {
        success = await signup(email, password, name || undefined);
      } else {
        success = await login(email, password);
      }
      
      if (!success) {
        setError(authError || 'An error occurred during authentication.');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication request failed.');
    }
  };

  const handleGuestMode = () => {
    // To proceed in local guest/offline mode, we can set a dummy guest user
    const guestUser = {
      id: 'guest-offline',
      email: 'guest@workspace.local',
      name: 'Guest Workspace',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100&h=100'
    };
    // Trigger login
    localStorage.setItem('premium_calendar_user', JSON.stringify(guestUser));
    window.location.reload(); // Refresh to trigger contextual updates
  };

  if (emailVerificationPending) {
    return (
      <div className="min-h-screen w-full bg-[#ECECEC] dark:bg-[#111111] flex items-center justify-center p-4 transition-colors duration-300">
        <div className="w-full max-w-md space-y-6">
          
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <div className="mx-auto w-14 h-14 bg-[#4A7DFF] dark:bg-blue-600 rounded-[20px] flex items-center justify-center shadow-xl shadow-blue-500/20">
              <Calendar className="w-7 h-7 text-white" />
            </div>
            <div className="flex items-center justify-center gap-1.5 pt-2">
              <h1 className="text-2xl font-display font-black tracking-tight text-gray-900 dark:text-white">
                Workspace Hub
              </h1>
              <span className="flex items-center gap-0.5 text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full bg-blue-500/10 text-[#4A7DFF] dark:text-blue-400 border border-blue-500/15">
                <Sparkles className="w-2.5 h-2.5" /> premium
              </span>
            </div>
          </div>

          {/* Confirm Email Card */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="p-6 sm:p-8 rounded-[32px] bg-white/70 dark:bg-black/30 backdrop-blur-2xl border border-white/40 dark:border-white/5 shadow-2xl space-y-6 text-center"
          >
            <div className="mx-auto w-16 h-16 bg-blue-500/10 dark:bg-blue-500/20 rounded-full flex items-center justify-center text-[#4A7DFF] dark:text-blue-400">
              <Mail className="w-8 h-8 animate-bounce" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white">
                Confirm Your Email
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                We've sent a verification link to your email address:
              </p>
              <div className="px-3 py-2 bg-gray-100 dark:bg-white/5 border border-gray-200/40 dark:border-white/5 rounded-xl font-semibold text-xs text-gray-800 dark:text-gray-200 break-all select-all">
                {emailVerificationPending}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed pt-2">
                Please check your inbox (and spam folder) and click the link to confirm your account. Once verified, you can return here to sign in.
              </p>
            </div>

            <button
              id="confirm-email-back-btn"
              onClick={() => {
                setEmailVerificationPending(null);
                setIsSignUp(false);
              }}
              className="w-full py-3 rounded-2xl bg-[#4A7DFF] dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Back to Sign In
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#ECECEC] dark:bg-[#111111] flex items-center justify-center p-4 transition-colors duration-300">
      <div className="w-full max-w-md space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="mx-auto w-14 h-14 bg-[#4A7DFF] dark:bg-blue-600 rounded-[20px] flex items-center justify-center shadow-xl shadow-blue-500/20">
            <Calendar className="w-7 h-7 text-white" />
          </div>
          <div className="flex items-center justify-center gap-1.5 pt-2">
            <h1 className="text-2xl font-display font-black tracking-tight text-gray-900 dark:text-white">
              Workspace Hub
            </h1>
            <span className="flex items-center gap-0.5 text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full bg-blue-500/10 text-[#4A7DFF] dark:text-blue-400 border border-blue-500/15">
              <Sparkles className="w-2.5 h-2.5" /> premium
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto">
            Organize your events, habits, and tasks with real-time cloud synchronization.
          </p>
        </div>

        {/* Card Main Container */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="p-6 sm:p-8 rounded-[32px] bg-white/70 dark:bg-black/30 backdrop-blur-2xl border border-white/40 dark:border-white/5 shadow-2xl space-y-6"
        >
          {/* Sign In / Sign Up Tabs */}
          <div className="flex bg-gray-100 dark:bg-white/5 p-1 rounded-2xl">
            <button
              id="login-tab-signin"
              onClick={() => { setIsSignUp(false); setError(null); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                !isSignUp 
                  ? 'bg-white dark:bg-black/40 text-[#4A7DFF] dark:text-blue-400 shadow-sm' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              id="login-tab-signup"
              onClick={() => { setIsSignUp(true); setError(null); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isSignUp 
                  ? 'bg-white dark:bg-black/40 text-[#4A7DFF] dark:text-blue-400 shadow-sm' 
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {/* Database Mode Status Indicator */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200/30 dark:border-white/5">
            <div className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Database Engine
              </span>
            </div>
            {supabaseConfigured ? (
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Supabase Cloud
              </span>
            ) : (
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Local-Only Cache
              </span>
            )}
          </div>

          {/* Feedback Messages */}
          {(error || authError) && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-500/10 border border-red-500/15 text-red-600 dark:text-red-400 text-xs"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Authentication Issue</p>
                <p className="opacity-90">{error || authError}</p>
              </div>
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider pl-1">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                  <input
                    id="login-input-name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs pl-10 pr-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200/40 dark:border-white/5 rounded-2xl focus:outline-none focus:border-[#4A7DFF] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-black/35 transition-all text-gray-800 dark:text-white font-medium"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider pl-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                <input
                  id="login-input-email"
                  type="email"
                  required
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200/40 dark:border-white/5 rounded-2xl focus:outline-none focus:border-[#4A7DFF] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-black/35 transition-all text-gray-800 dark:text-white font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-wider pl-1">Secret Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
                <input
                  id="login-input-password"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs pl-10 pr-4 py-3 bg-gray-50 dark:bg-black/20 border border-gray-200/40 dark:border-white/5 rounded-2xl focus:outline-none focus:border-[#4A7DFF] dark:focus:border-blue-500 focus:bg-white dark:focus:bg-black/35 transition-all text-gray-800 dark:text-white font-medium"
                />
              </div>
            </div>

            <button
              id="login-submit-btn"
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-2xl bg-[#4A7DFF] dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              {authLoading ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  {isSignUp ? 'Create Workspace' : 'Sign In to Workspace'} <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Continue as Guest Button (Zero friction) */}
        <div className="text-center">
          <button
            id="login-guest-btn"
            onClick={handleGuestMode}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-all cursor-pointer bg-white/40 dark:bg-white/5 border border-white/50 dark:border-white/5 px-4.5 py-2.5 rounded-full shadow-sm hover:shadow-md"
          >
            Continue in Local-Only Offline Mode <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
          </button>
        </div>
      </div>
    </div>
  );
};
