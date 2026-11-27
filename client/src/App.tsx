import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import AdminLayout from './components/layout/AdminLayout';
import StudentList from './pages/admin/StudentList';
import AddStudent from './pages/admin/AddStudent';
import AttendanceDashboard from './pages/student/AttendanceDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import { useAuthStore } from './store/authStore';
import { LogOut, GraduationCap } from 'lucide-react';

import AcademicDashboard from './pages/admin/AcademicManagement';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminAttendance from './pages/admin/Attendance';
import AdminSettings from './pages/admin/Settings';
import StudentProfile from './pages/admin/StudentProfile';
import Assignments from './pages/admin/Assignments';
import SubmissionsList from './pages/admin/SubmissionsList';
import StudentAssignments from './pages/student/StudentAssignments';
import Tasks from './pages/admin/Tasks';
import StudentTasks from './pages/student/StudentTasks';
import Projects from './pages/admin/Projects';
import StudentProjects from './pages/student/StudentProjects';
import AdminPerformance from './pages/admin/AdminPerformance';
import StudentPerformance from './pages/student/StudentPerformance';
import Certificates from './pages/admin/Certificates';
import CertificateVerification from './pages/public/CertificateVerification';
import AdminInternships from './pages/admin/AdminInternships';
import StudentInternships from './pages/student/StudentInternships';
import AdminDocuments from './pages/admin/AdminDocuments';
import StudentDocuments from './pages/student/StudentDocuments';
import NotificationBell from './components/common/NotificationBell';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminSearch from './pages/admin/AdminSearch';
import AdminReports from './pages/admin/AdminReports';
import AdminFees from './pages/admin/AdminFees';
import StudentFees from './pages/student/StudentFees';
import ThemeToggle from './components/common/ThemeToggle';
import { Link, useLocation } from 'react-router-dom';
import FacultyLayout from './components/layout/FacultyLayout';
import FacultyDashboard from './pages/faculty/FacultyDashboard';

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const { isAuthenticated, user } = useAuthStore();
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" replace />;
  
  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        
        {/* Public Routes */}
        <Route path="/verify-certificate/:certificateId?" element={<CertificateVerification />} />

        {/* Protected Routes */}
        <Route path="/admin" element={
            <ProtectedRoute allowedRoles={['SUPER_ADMIN', 'ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="students" element={<StudentList />} />
            <Route path="students/add" element={<AddStudent />} />
            <Route path="students/:id" element={<StudentProfile />} />
            <Route path="academic" element={<AcademicDashboard />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="assignments/:id/submissions" element={<SubmissionsList />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="projects" element={<Projects />} />
            <Route path="performance" element={<AdminPerformance />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="internships" element={<AdminInternships />} />
            <Route path="documents" element={<AdminDocuments />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="search" element={<AdminSearch />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="fees" element={<AdminFees />} />
          </Route>
          
          <Route path="/faculty" element={
            <ProtectedRoute allowedRoles={['FACULTY']}>
              <FacultyLayout />
            </ProtectedRoute>
          }>
            <Route index element={<FacultyDashboard />} />
            <Route path="students" element={<StudentList />} />
            <Route path="students/:id" element={<StudentProfile />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="assignments/:id/submissions" element={<SubmissionsList />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="certificates" element={<Certificates />} />
            <Route path="documents" element={<AdminDocuments />} />
          </Route>
          
          <Route path="/student/*" element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentPortalLayout />
            </ProtectedRoute>
          } />

          <Route path="/unauthorized" element={<div className="p-8 text-center text-red-500">Unauthorized Access</div>} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

function StudentPortalLayout() {
  const { user, logout } = useAuthStore();
  const profile = user?.studentProfile;
  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : (user?.email?.split('@')[0] || 'Student');
  const initials = profile ? `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}` : 'ST';
  const studentId = profile?.studentId || '';

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-900 dark:text-white transition-colors duration-300">
      <header className="h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-8 z-30 sticky top-0 shadow-xs">
        <div className="flex items-center space-x-6 overflow-x-auto py-2 scrollbar-none">
          <Link to="/student" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                Student Portal
              </span>
              <span className="text-[10px] font-semibold text-slate-400 block -mt-0.5">Campus Workspace</span>
            </div>
          </Link>
          <nav className="flex space-x-1 shrink-0">
            <StudentNavLink to="/student" label="Dashboard" />
            <StudentNavLink to="/student/attendance" label="Attendance" />
            <StudentNavLink to="/student/fees" label="My Fees" />
            <StudentNavLink to="/student/assignments" label="Assignments" />
            <StudentNavLink to="/student/tasks" label="Tasks" />
            <StudentNavLink to="/student/projects" label="Projects" />
            <StudentNavLink to="/student/performance" label="Performance" />
            <StudentNavLink to="/student/documents" label="Documents" />
          </nav>
        </div>
        <div className="flex items-center space-x-3 shrink-0">
          <ThemeToggle />
          <NotificationBell />
          
          <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {initials}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight">{fullName}</p>
              {studentId && <p className="text-[10px] font-mono font-semibold text-slate-400">{studentId}</p>}
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              window.location.href = '/login';
            }}
            title="Logout from Student Portal"
            className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>
      <div className="p-4 sm:p-6 lg:p-8">
        <Routes>
          <Route index element={<StudentDashboard />} />
          <Route path="attendance" element={<AttendanceDashboard />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="tasks" element={<StudentTasks />} />
          <Route path="projects" element={<StudentProjects />} />
          <Route path="internships" element={<StudentInternships />} />
          <Route path="documents" element={<StudentDocuments />} />
          <Route path="fees" element={<StudentFees />} />
          <Route path="performance" element={<StudentPerformance />} />
        </Routes>
      </div>
    </div>
  );
}

function StudentNavLink({ to, label }: { to: string; label: string }) {
  const location = useLocation();
  const isActive = to === '/student' 
    ? location.pathname === '/student' 
    : location.pathname.startsWith(to);
  return (
    <Link
      to={to}
      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 ${
        isActive 
          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' 
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800'
      }`}
    >
      {label}
    </Link>
  );
}

export default App;
