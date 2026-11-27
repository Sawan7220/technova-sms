import { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Users, BookOpen, Calendar, LogOut, 
  CheckSquare, Award, Menu, X, GraduationCap, 
  FileText, ChevronRight, Sparkles
} from 'lucide-react';
import NotificationBell from '../common/NotificationBell';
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

export default function FacultyLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try { 
      await authApi.logout(); 
    } finally { 
      logout(); 
      navigate('/login'); 
    }
  };

  const navGroups: NavGroup[] = [
    {
      label: 'Main',
      items: [
        { 
          name: 'Faculty Dashboard', 
          path: '/faculty', 
          icon: <LayoutDashboard className="w-4 h-4" />, 
          iconColor: 'text-emerald-600 dark:text-emerald-400' 
        },
      ]
    },
    {
      label: 'Teaching & Classroom',
      items: [
        { 
          name: 'Attendance Register', 
          path: '/faculty/attendance', 
          icon: <Calendar className="w-4 h-4" />, 
          iconColor: 'text-teal-600 dark:text-teal-400',
          badge: 'Daily',
          badgeColor: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800'
        },
        { 
          name: 'Assignments & Grading', 
          path: '/faculty/assignments', 
          icon: <BookOpen className="w-4 h-4" />, 
          iconColor: 'text-amber-600 dark:text-amber-400' 
        },
        { 
          name: 'Student Directory', 
          path: '/faculty/students', 
          icon: <Users className="w-4 h-4" />, 
          iconColor: 'text-blue-600 dark:text-blue-400' 
        },
      ]
    },
    {
      label: 'Mentorship & Verification',
      items: [
        { 
          name: 'Tasks & Follow-ups', 
          path: '/faculty/tasks', 
          icon: <CheckSquare className="w-4 h-4" />, 
          iconColor: 'text-purple-600 dark:text-purple-400' 
        },
        { 
          name: 'Document Approvals', 
          path: '/faculty/documents', 
          icon: <FileText className="w-4 h-4" />, 
          iconColor: 'text-indigo-600 dark:text-indigo-400',
          badge: 'Verify',
          badgeColor: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
        },
        { 
          name: 'Certificates & Honors', 
          path: '/faculty/certificates', 
          icon: <Award className="w-4 h-4" />, 
          iconColor: 'text-amber-500 dark:text-amber-400' 
        },
      ]
    }
  ];

  const profile = user?.facultyProfile;
  const displayName = profile?.firstName 
    ? `${profile.firstName} ${profile.lastName}`.trim() 
    : 'Faculty Member';
  const designation = profile?.designation || 'Department Instructor';
  const profilePhoto = profile?.profilePhoto;
  const initials = profile?.firstName 
    ? `${profile.firstName[0]}${profile.lastName?.[0] || ''}`.toUpperCase() 
    : (user?.email?.substring(0, 2).toUpperCase() || 'FC');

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

      {/* ─── FACULTY MODERN SIDEBAR ─── */}
      <aside className={`
        fixed lg:sticky top-0 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800
        flex flex-col z-50 transition-transform duration-200 ease-in-out shrink-0 shadow-xs
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
          <Link to="/faculty" className="flex items-center space-x-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 dark:text-white leading-tight block">Faculty Portal</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block -mt-0.5">Academic Workspace</span>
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
                const isActive = location.pathname === item.path || (item.path !== '/faculty' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setSidebarOpen(false)}
                    className={`
                      flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all
                      ${isActive 
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-xs' 
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                      }
                    `}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className={`p-1 rounded-lg ${isActive ? 'bg-emerald-600 text-white' : item.iconColor}`}>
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
              {profilePhoto ? (
                <img 
                  src={profilePhoto} 
                  alt={displayName} 
                  className="h-9 w-9 rounded-lg object-cover ring-1 ring-emerald-500/30 shrink-0" 
                />
              ) : (
                <div className="h-9 w-9 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {displayName}
                </p>
                <p className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 truncate">
                  {designation}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                  {user?.email || 'faculty@example.com'}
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
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="text-slate-400 dark:text-slate-500">Faculty Workspace</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600" />
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">{currentNav?.name || 'Dashboard'}</span>
            </div>
          </div>

          {/* Right Header Utilities */}
          <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0 ml-4">
            
            {/* Live Faculty Status Pill */}
            <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 shadow-2xs">
              <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" />
              <span>Teaching Active</span>
            </div>

            {/* Dark Mode Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            <NotificationBell />

            {/* User Avatar */}
            {profilePhoto ? (
              <img 
                src={profilePhoto} 
                alt={displayName} 
                className="h-8 w-8 rounded-lg object-cover ring-1 ring-emerald-500/30 shadow-xs" 
              />
            ) : (
              <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {initials}
              </div>
            )}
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
