import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { authApi, loginSchema, type LoginData } from '../../api/authApi';
import { useAuthStore } from '../../store/authStore';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Loader2, 
  ArrowRight, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Users, 
  BookOpen, 
  Sparkles, 
  CheckCircle2 
} from 'lucide-react';
import { toast } from 'react-toastify';
import ThemeToggle from '../../components/common/ThemeToggle';

type RoleKey = 'ADMIN' | 'FACULTY' | 'STUDENT';

interface RoleConfig {
  label: string;
  sublabel: string;
  icon: typeof ShieldCheck;
  email: string;
  pass: string;
  badge: string;
  buttonText: string;
  buttonGradient: string;
  activePill: string;
  tagColor: string;
  description: string;
}

const ROLES: Record<RoleKey, RoleConfig> = {
  ADMIN: {
    label: 'Admin',
    sublabel: 'Executive',
    icon: ShieldCheck,
    email: 'sawankt9142@gmail.com',
    pass: 'Ishu@7220',
    badge: 'Superuser Access',
    buttonText: 'Sign In to Admin Console',
    buttonGradient: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md shadow-blue-500/25',
    activePill: 'bg-blue-600 text-white shadow-md shadow-blue-500/30',
    tagColor: 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    description: 'Full administrative rights: departments, fee ledgers, users & reports.'
  },
  FACULTY: {
    label: 'Faculty',
    sublabel: 'Professor',
    icon: BookOpen,
    email: 'faculty@example.com',
    pass: 'Faculty@123',
    badge: 'Instructor Access',
    buttonText: 'Sign In to Faculty Portal',
    buttonGradient: 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-md shadow-emerald-500/25',
    activePill: 'bg-emerald-600 text-white shadow-md shadow-emerald-500/30',
    tagColor: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    description: 'Teaching workspace: bulk attendance, assignment grading & records.'
  },
  STUDENT: {
    label: 'Student',
    sublabel: 'Scholar',
    icon: Users,
    email: 'student@example.com',
    pass: 'Student@123',
    badge: 'Learner Access',
    buttonText: 'Sign In to Student Portal',
    buttonGradient: 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 shadow-md shadow-indigo-500/25',
    activePill: 'bg-indigo-600 text-white shadow-md shadow-indigo-500/30',
    tagColor: 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    description: 'Student portal: attendance tracker, coursework, tasks & fees.'
  }
};

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleKey>('ADMIN');

  const setAuth = useAuthStore((state) => state.setAuth);
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const selectRole = (role: RoleKey) => {
    setSelectedRole(role);
  };

  const onSubmit = async (data: LoginData) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data);
      if (response.success) {
        setAuth(response.data.user, response.data.accessToken);
        toast.success('Welcome back!');
        
        const role = response.data.user.role;
        if (role === 'SUPER_ADMIN' || role === 'ADMIN') navigate('/admin');
        else if (role === 'FACULTY') navigate('/faculty');
        else navigate('/student');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  const currentRole = ROLES[selectedRole];

  return (
    <div className="h-screen max-h-screen w-full relative flex flex-col justify-between items-center pt-16 sm:pt-20 pb-3 px-4 bg-slate-950 transition-colors duration-200 overflow-hidden">
      
      {/* ─── UNIVERSITY CAMPUS PHOTOGRAPHIC BACKGROUND ─── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* High-res Premium University Architecture Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{ backgroundImage: `url('/images/university-bg.jpg')` }}
        />
        {/* Multi-stop Cinematic Overlay to ensure high contrast & elegant look */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950/90" />
        <div className="absolute inset-0 bg-indigo-950/30 backdrop-blur-[2px]" />
      </div>

      {/* ─── FULL-WIDTH SLEEK FIXED TOP NAVBAR ─── */}
      <header className="fixed top-0 inset-x-0 z-20 w-full px-6 py-2.5 sm:py-3 flex items-center justify-between backdrop-blur-md bg-slate-950/65 border-b border-white/10 shadow-lg shadow-black/25">
        {/* TechNova Institutional Logo */}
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

        {/* Utilities Pill */}
        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Campus Online</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/15 flex items-center justify-center">
            <ThemeToggle showLabel={false} />
          </div>
        </div>
      </header>

      {/* ─── MAIN AUTHENTICATION CARD ─── */}
      <main className="relative z-10 w-full max-w-md my-auto">
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-white/40 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-black/50 transition-all">
          
          {/* Card Header */}
          <div className="text-center space-y-1 mb-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Institutional Sign In</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Welcome Back
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sign in to your account with your email and password
            </p>
          </div>

          {/* ─── SEGMENTED ROLE SWITCHER ─── */}
          <div className="mb-3">
            <div className="p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl flex items-center gap-1 border border-slate-200/80 dark:border-slate-700/60">
              {(Object.keys(ROLES) as RoleKey[]).map((key) => {
                const config = ROLES[key];
                const Icon = config.icon;
                const isSelected = selectedRole === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => selectRole(key)}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? config.activePill
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{config.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Role Capability Badge */}
            <div className={`mt-2 p-2 rounded-xl border flex items-start gap-2 transition-all text-[11px] ${currentRole.tagColor}`}>
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="font-bold">{currentRole.badge}: </span>
                <span className="opacity-90">{currentRole.description}</span>
              </div>
            </div>
          </div>

          {/* ─── CREDENTIALS FORM ─── */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 pt-0.5">
            
            {/* Email Field */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                Gmail / Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  autoComplete="email"
                  {...register('email')}
                  className={`w-full bg-slate-50 dark:bg-slate-800/80 border ${
                    errors.email 
                      ? 'border-rose-400 focus:border-rose-500' 
                      : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-500'
                  } text-slate-900 dark:text-white rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder-slate-400 shadow-2xs`}
                  placeholder="name@example.com"
                />
              </div>
              {errors.email && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={`w-full bg-slate-50 dark:bg-slate-800/80 border ${
                    errors.password 
                      ? 'border-rose-400 focus:border-rose-500' 
                      : 'border-slate-200 dark:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-500'
                  } text-slate-900 dark:text-white rounded-xl pl-9 pr-9 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 transition-all placeholder-slate-400 shadow-2xs`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[11px] text-rose-500 mt-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            {/* Remember Me Toggle */}
            <div className="flex items-center pt-0.5">
              <input
                id="remember"
                type="checkbox"
                defaultChecked
                className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
              />
              <label htmlFor="remember" className="ml-2 block text-xs font-medium text-slate-600 dark:text-slate-400 cursor-pointer select-none">
                Keep me signed in on this computer
              </label>
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 active:scale-[0.99] ${currentRole.buttonGradient}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>{currentRole.buttonText}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>

          {/* Encryption Footer Note */}
          <div className="pt-2.5 text-center border-t border-slate-100 dark:border-slate-800/80 mt-3">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Institutional 256-bit SSL secured authentication</span>
            </p>
          </div>

        </div>
      </main>

      {/* ─── BOTTOM LEGAL / VERSION FOOTER ─── */}
      <footer className="relative z-10 w-full max-w-xl mx-auto text-center text-[11px] text-white/70 dark:text-slate-400 py-1 drop-shadow-sm font-medium">
        <span>© 2026 TechNova University • Student Management Ecosystem • Privacy & Terms</span>
      </footer>

    </div>
  );
}
