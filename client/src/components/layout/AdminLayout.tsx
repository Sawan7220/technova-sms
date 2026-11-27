import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, BookOpen, Calendar, Settings, LogOut, 
  CheckSquare, Building2, TrendingUp, Award, Menu, X, GraduationCap, 
  Briefcase, FileText, BarChart3, IndianRupee, ChevronRight, Bell
} from 'lucide-react';
import NotificationBell from '../common/NotificationBell';
import GlobalSearch from '../common/GlobalSearch';
import ThemeToggle from '../common/ThemeToggle';
import { useAuthStore } from '../../store/authStore';
import { authApi } from '../../api/authApi';

interface NavItem {
  name: string;
  path: string;
  icon: React.ReactNode;
  iconColor: string;
  badge?: string;
  badgeColor?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { await authApi.logout(); } finally { logout(); navigate('/login'); }
  };

  const navGroups: NavGroup[] = [
    {
      label: 'Main',
      items: [
        { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard className="w-4 h-4" />, iconColor: 'text-blue-600' },
      ]
    },
    {
      label: 'Academics',
      items: [
        { name: 'Departments', path: '/admin/academic', icon: <Building2 className="w-4 h-4" />, iconColor: 'text-indigo-600' },
        { name: 'Students', path: '/admin/students', icon: <Users className="w-4 h-4" />, iconColor: 'text-emerald-600', badge: '5.3k', badgeColor: 'bg-emerald-100 text-emerald-800' },
        { name: 'Attendance', path: '/admin/attendance', icon: <Calendar className="w-4 h-4" />, iconColor: 'text-teal-600' },
        { name: 'Assignments', path: '/admin/assignments', icon: <BookOpen className="w-4 h-4" />, iconColor: 'text-amber-600' },
        { name: 'Performance', path: '/admin/performance', icon: <TrendingUp className="w-4 h-4" />, iconColor: 'text-rose-600' },
      ]
    },
    {
      label: 'Projects & Career',
      items: [
        { name: 'Tasks', path: '/admin/tasks', icon: <CheckSquare className="w-4 h-4" />, iconColor: 'text-purple-600' },
        { name: 'Projects', path: '/admin/projects', icon: <TrendingUp className="w-4 h-4" />, iconColor: 'text-sky-600' },
        { name: 'Internships', path: '/admin/internships', icon: <Briefcase className="w-4 h-4" />, iconColor: 'text-cyan-600' },
        { name: 'Certificates', path: '/admin/certificates', icon: <Award className="w-4 h-4" />, iconColor: 'text-amber-500' },
      ]
    },
    {
      label: 'Administration',
      items: [
        { name: 'Fee Ledger', path: '/admin/fees', icon: <IndianRupee className="w-4 h-4" />, iconColor: 'text-emerald-600' },
        { name: 'Documents', path: '/admin/documents', icon: <FileText className="w-4 h-4" />, iconColor: 'text-violet-600' },
        { name: 'Reports', path: '/admin/reports', icon: <BarChart3 className="w-4 h-4" />, iconColor: 'text-indigo-600' },
      ]
    },
    {
      label: 'Settings',
      items: [
        { name: 'Notifications', path: '/admin/notifications', icon: <Bell className="w-4 h-4" />, iconColor: 'text-amber-600' },
        { name: 'Configuration', path: '/admin/settings', icon: <Settings className="w-4 h-4" />, iconColor: 'text-slate-600' },
      ]
    }
  ];

  const initials = user?.email?.substring(0, 2).toUpperCase() || 'AD';
  const displayName = user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Administrator';

  const currentNav = navGroups
    .flatMap(g => g.items)
    .find(item => item.path === location.pathname);

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex antialiased transition-colors duration-150">
      
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)} 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden" 
        />
      )}

      {/* ─── COLORFUL MODERN SIDEBAR ─── */}
      <aside className={`
        fixed lg:sticky top-0 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800
        flex flex-col z-50 transition-transform duration-200 ease-in-out shrink-0 shadow-sm
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <Link to="/admin" className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 dark:text-white leading-tight block">SMS Admin</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block -mt-0.5">Management Portal</span>
            </div>
          </Link>

          <button 
            onClick={() => setSidebarOpen(false)} 
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tree */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                {group.label}
              </p>
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all
                      ${isActive 
                        ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 shadow-xs' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className={`p-1 rounded-lg ${isActive ? 'bg-blue-600 text-white' : item.iconColor}`}>
                        {item.icon}
                      </span>
                      <span>{item.name}</span>
                    </div>
                    {item.badge && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                        item.badgeColor || 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User Profile Strip */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs">
            <div className="flex items-center space-x-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {user?.email || 'admin@example.com'}
                </p>
              </div>
            </div>

            <button 
              onClick={handleLogout} 
              title="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ─── MAIN CONTENT ─── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 z-30 sticky top-0 shadow-xs">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors lg:hidden"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Breadcrumb Path */}
            <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="text-slate-400 dark:text-slate-500">Portal</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
              <span className="text-blue-600 dark:text-blue-400 font-bold">{currentNav?.name || 'Dashboard'}</span>
            </div>

            {/* Global Search Bar */}
            <div className="w-full max-w-xs sm:max-w-md ml-0 sm:ml-4">
              <GlobalSearch />
            </div>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0 ml-4">
            
            {/* Live Status Pill */}
            <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Campus Live</span>
            </div>

            {/* Dark Mode Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            <NotificationBell />

            {/* User Avatar */}
            <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {initials}
            </div>
          </div>
        </header>

        {/* Page Content Container */}
        <main className="flex-1 p-5 sm:p-6 lg:p-8 bg-[#f8fafc] dark:bg-slate-950 transition-colors duration-150">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
}
