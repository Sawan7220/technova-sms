import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Mail, Lock, Eye, EyeOff, ArrowLeft,
  Loader2, ShieldCheck, KeyRound, CheckCircle2, RefreshCcw, Sparkles
} from 'lucide-react';
import { toast } from 'react-toastify';
import ThemeToggle from '../../components/common/ThemeToggle';
import apiClient from '../../api/apiClient';

type Step = 'email' | 'otp' | 'newPassword' | 'success';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [isLoading, setIsLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Email address daalo!');
    setIsLoading(true);
    try {
      const res = await apiClient.post('/auth/forgot-password', { email });
      if (res.data.success) {
        if (res.data.mode === 'email') {
          // ✅ Real email sent — don't auto-fill OTP
          toast.success(`📧 OTP bhej diya! ${email} ki inbox check karo (spam folder bhi dekho)`);
          setDemoOtp('');
          setOtp('');
        } else if (res.data.demoOtp) {
          // 🔵 Demo mode — auto-fill OTP for convenience
          setDemoOtp(res.data.demoOtp);
          setOtp(res.data.demoOtp);
          toast.success('OTP sent! Demo mode mein auto-fill ho gaya 🎉');
        } else {
          toast.success('OTP sent!');
        }
        setStep('otp');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error('6-digit OTP daalo!');
    setStep('newPassword');
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return toast.error('Password kam se kam 6 characters ka hona chahiye!');
    if (newPassword !== confirmPassword) return toast.error('Dono passwords match nahi kar rahe!');
    setIsLoading(true);
    try {
      const res = await apiClient.post('/auth/reset-password', {
        email, otp, newPassword
      });
      if (res.data.success) {
        toast.success('Password reset ho gaya! Ab login karo 🎉');
        setStep('success');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Something went wrong!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen max-h-screen w-full relative flex flex-col justify-between items-center pt-16 sm:pt-20 pb-3 px-4 bg-slate-950 transition-colors duration-200 overflow-hidden">

      {/* ─── UNIVERSITY CAMPUS PHOTOGRAPHIC BACKGROUND ─── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* High-res Premium University Background Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url('/images/university-bg.jpg')` }}
        />
        {/* Multi-stop Cinematic University Campus Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/90" />
        <div className="absolute inset-0 bg-indigo-950/30 backdrop-blur-[2px]" />
      </div>

      {/* ─── FULL-WIDTH SLEEK FIXED TOP NAVBAR ─── */}
      <header className="fixed top-0 inset-x-0 z-20 w-full px-6 py-2.5 sm:py-3 flex items-center justify-between backdrop-blur-md bg-slate-950/65 border-b border-white/10 shadow-lg shadow-black/25">
        <div className="flex items-center gap-3">
          <img 
            src="/technova-logo.svg" 
            alt="TechNova University Logo" 
            className="w-9 h-9 object-contain drop-shadow-md rounded-xl"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-lg font-black tracking-wide text-white uppercase">
                TechNova <span className="text-blue-400 font-extrabold">University</span>
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
            </div>
            <span className="text-[10px] font-medium text-slate-300 -mt-0.5 tracking-wider uppercase">
              Student Management Portal
            </span>
          </div>
        </div>
        <div className="bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/15 flex items-center justify-center">
          <ThemeToggle showLabel={false} />
        </div>
      </header>

      {/* Main Card */}
      <main className="relative z-10 w-full max-w-md my-auto">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-white/40 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-black/50 transition-all">

          {/* Step Progress Indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {(['email', 'otp', 'newPassword'] as Step[]).map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  step === s ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30' :
                  (step === 'otp' && i === 0) || (step === 'newPassword' && i <= 1) || step === 'success' ?
                  'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
                }`}>
                  {((step === 'otp' && i === 0) || (step === 'newPassword' && i <= 1) || step === 'success') ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : i + 1}
                </div>
                {i < 2 && <div className={`h-0.5 w-8 rounded-full transition-all duration-300 ${
                  (step === 'newPassword' && i === 0) || (step === 'success') ? 'bg-emerald-500' :
                  step === 'otp' && i === 0 ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'
                }`} />}
              </div>
            ))}
          </div>

          {/* ── STEP 1: EMAIL ── */}
          {step === 'email' && (
            <>
              <div className="text-center space-y-1.5 mb-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Password Recovery</span>
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Forgot Password?
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Apna registered email daalo, hum OTP bhejenge
                </p>
              </div>

              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      placeholder="admin@example.com"
                      className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-500 text-slate-900 dark:text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder-slate-400 shadow-sm"
                    />
                  </div>
                </div>

                {/* Demo hint box */}
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-700 dark:text-amber-400 flex items-start gap-2">
                  <span className="text-base">💡</span>
                  <span><strong>Demo Mode:</strong> OTP screen pe auto-fill ho jayega. Try karo: <code className="bg-amber-100 dark:bg-amber-900/50 px-1 py-0.5 rounded font-mono">admin@example.com</code></span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99]"
                >
                  {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Sending OTP...</span></> : <><KeyRound className="w-4 h-4" /><span>Send OTP</span></>}
                </button>
              </form>
            </>
          )}

          {/* ── STEP 2: OTP VERIFY ── */}
          {step === 'otp' && (
            <>
              <div className="text-center space-y-1.5 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-3">
                  <KeyRound className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Enter OTP
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  OTP bheja gaya: <strong className="text-slate-700 dark:text-slate-300">{email}</strong>
                </p>
              </div>

              {/* Demo OTP Banner */}
              {demoOtp && (
                <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>Demo OTP Auto-Filled:</strong>{' '}
                    <code className="bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-lg font-mono text-sm font-bold tracking-widest">{demoOtp}</code>
                  </span>
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    6-Digit OTP
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                    required
                    placeholder="_ _ _ _ _ _"
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-500 text-slate-900 dark:text-white rounded-xl px-4 py-3 text-center text-xl font-bold tracking-[0.4em] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={otp.length !== 6}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Verify OTP</span>
                </button>

                <button
                  type="button"
                  onClick={() => { setStep('email'); setOtp(''); setDemoOtp(''); }}
                  className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCcw className="w-3.5 h-3.5" />
                  Naya OTP maango
                </button>
              </form>
            </>
          )}

          {/* ── STEP 3: NEW PASSWORD ── */}
          {step === 'newPassword' && (
            <>
              <div className="text-center space-y-1.5 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-3">
                  <Lock className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  New Password
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Apna naya strong password set karo
                </p>
              </div>

              <form onSubmit={handleResetPassword} className="space-y-4">
                {/* New Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      required
                      placeholder="Min. 6 characters"
                      className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-500 text-slate-900 dark:text-white rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder-slate-400 shadow-sm"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <Lock className="w-4 h-4" />
                    </div>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                      required
                      placeholder="Dobara daalo"
                      className={`w-full bg-slate-50 dark:bg-slate-800/80 border ${
                        confirmPassword && confirmPassword !== newPassword
                          ? 'border-rose-400 focus:border-rose-500'
                          : confirmPassword && confirmPassword === newPassword
                          ? 'border-emerald-400 focus:border-emerald-500'
                          : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600'
                      } text-slate-900 dark:text-white rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder-slate-400 shadow-sm`}
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer">
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {confirmPassword && confirmPassword !== newPassword && (
                    <p className="text-xs text-rose-500 mt-1 font-medium">Passwords match nahi kar rahe!</p>
                  )}
                  {confirmPassword && confirmPassword === newPassword && (
                    <p className="text-xs text-emerald-500 mt-1 font-medium flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Passwords match kar rahe hain!</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || newPassword !== confirmPassword || newPassword.length < 6}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
                >
                  {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /><span>Resetting...</span></> : <><ShieldCheck className="w-4 h-4" /><span>Reset Password</span></>}
                </button>
              </form>
            </>
          )}

          {/* ── STEP 4: SUCCESS ── */}
          {step === 'success' && (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4 animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                Password Reset! 🎉
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Tera password successfully reset ho gaya hai. Ab naye password se login kar!
              </p>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <ArrowLeft className="w-4 h-4" />
                Login Page Pe Jao
              </button>
            </div>
          )}

          {/* Back to Login link (all steps except success) */}
          {step !== 'success' && (
            <div className="pt-5 text-center border-t border-slate-100 dark:border-slate-800/80 mt-5">
              <Link
                to="/login"
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Wapas Login Page Pe Jao
              </Link>
            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-xl mx-auto text-center text-[11px] text-white/70 dark:text-slate-400 py-1 drop-shadow-sm font-medium">
        <span>© 2026 TechNova University • Student Management Ecosystem • Privacy & Terms</span>
      </footer>
    </div>
  );
}
