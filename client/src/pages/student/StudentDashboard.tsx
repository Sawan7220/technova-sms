import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import { attendanceApi } from '../../api/attendanceApi';
import { feeApi } from '../../api/feeApi';
import { assignmentApi } from '../../api/assignmentApi';
import { performanceApi } from '../../api/performanceApi';
import { taskApi } from '../../api/taskApi';
import { Link } from 'react-router-dom';
import { 
  GraduationCap, 
  Calendar, 
  CheckCircle2, 
  CreditCard, 
  BookOpen, 
  TrendingUp, 
  Clock, 
  Mail, 
  Phone, 
  ArrowRight, 
  CheckSquare, 
  FileText,
  AlertCircle
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const profile = user?.studentProfile;

  // 1. Attendance Summary
  const { data: attendanceRes } = useQuery({
    queryKey: ['my-attendance'],
    queryFn: async () => {
      const res = await attendanceApi.getStudentSummary();
      return res.data;
    }
  });

  // 2. Fees
  const { data: feesData } = useQuery({
    queryKey: ['studentMyFees'],
    queryFn: feeApi.getMyFees
  });

  // 3. Assignments
  const { data: assignmentsRes } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: () => assignmentApi.getAll()
  });

  // 4. Performance
  const { data: performanceRes } = useQuery({
    queryKey: ['my-performance', user?.id],
    queryFn: () => performanceApi.getByStudent(user?.id || '')
  });

  // 5. Tasks
  const { data: tasksRes } = useQuery({
    queryKey: ['student-tasks'],
    queryFn: () => taskApi.getAll()
  });

  const attendance = attendanceRes;
  const overallPercentage = attendance?.overallPercentage ?? 0;
  const totalClasses = attendance?.totalClasses ?? 0;
  const totalPresent = attendance?.totalPresent ?? 0;

  const fees = feesData?.data || [];
  const pendingFeeTotal = fees
    .filter((f: any) => f.status !== 'PAID')
    .reduce((acc: number, f: any) => acc + (f.pendingAmount ?? f.totalAmount ?? 0), 0);

  const assignments = assignmentsRes?.data || [];
  const pendingAssignments = assignments.filter((a: any) => {
    const sub = a.submissions?.[0];
    return !sub || sub.status === 'PENDING';
  });

  const performanceRecords = performanceRes?.data || [];
  const latestPerformance = performanceRecords[performanceRecords.length - 1];

  const tasks = tasksRes?.data?.data || tasksRes?.data || [];
  const activeTasks = Array.isArray(tasks) ? tasks.filter((t: any) => t.status !== 'COMPLETED') : [];

  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : (user?.email?.split('@')[0] || 'Student');
  const initials = profile ? `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}` : 'ST';
  const studentId = profile?.studentId || 'STU-PENDING';
  const courseName = profile?.course?.name || 'Academic Degree Program';
  const deptName = profile?.department?.name || 'Department of Studies';
  const semesterNum = profile?.semester || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 dark:from-blue-700 dark:via-indigo-800 dark:to-slate-900 text-white p-6 sm:p-8 shadow-lg shadow-blue-500/10">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute right-32 -bottom-16 w-48 h-48 bg-purple-500/20 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold text-blue-100 border border-white/20">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Academic Session 2026-2027 • Active Student
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Welcome back, {fullName}! 👋
            </h1>

            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-100">
              <span className="bg-white/15 px-2.5 py-1 rounded-lg backdrop-blur-xs flex items-center gap-1.5 border border-white/10">
                <GraduationCap className="w-3.5 h-3.5 text-blue-200" />
                {courseName}
              </span>
              <span className="bg-white/15 px-2.5 py-1 rounded-lg backdrop-blur-xs border border-white/10">
                Semester {semesterNum}
              </span>
              <span className="bg-white/15 px-2.5 py-1 rounded-lg backdrop-blur-xs font-mono border border-white/10">
                ID: {studentId}
              </span>
              {profile?.rollNumber && (
                <span className="bg-white/15 px-2.5 py-1 rounded-lg backdrop-blur-xs font-mono border border-white/10">
                  Roll: {profile.rollNumber}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <Link
              to="/student/attendance"
              className="px-4 py-2.5 bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span>View Attendance</span>
            </Link>
            <Link
              to="/student/fees"
              className="px-4 py-2.5 bg-white/15 hover:bg-white/25 text-white font-bold text-xs rounded-xl backdrop-blur-md border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
            >
              <CreditCard className="w-4 h-4" />
              <span>Fees Portal</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Executive KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Attendance Rate
              </span>
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {overallPercentage}%
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                ({totalPresent}/{totalClasses} sessions)
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            {totalClasses === 0 ? (
              <span className="text-blue-600 dark:text-blue-400 font-medium">Session in progress</span>
            ) : overallPercentage >= 75 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Good Standing
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> Action Needed (&lt;75%)
              </span>
            )}
            <Link to="/student/attendance" className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-0.5">
              Details <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Fees Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-500 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pending Tuition Dues
              </span>
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                ₹{pendingFeeTotal.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            {pendingFeeTotal === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Fully Cleared
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 font-bold">Payment Due</span>
            )}
            <Link to="/student/fees" className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-0.5">
              Pay Online <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Assignments Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-purple-400 dark:hover:border-purple-500 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pending Coursework
              </span>
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200/60 dark:border-purple-800/60">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {pendingAssignments.length}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                of {assignments.length} assignments
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            {pendingAssignments.length === 0 ? (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> All Up to Date
              </span>
            ) : (
              <span className="text-amber-600 dark:text-amber-400 font-bold">Needs Submission</span>
            )}
            <Link to="/student/assignments" className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-0.5">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Academic GPA Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-amber-400 dark:hover:border-amber-500 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Academic Standing
              </span>
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/60">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-slate-900 dark:text-white">
                {latestPerformance?.gpa ? Number(latestPerformance.gpa).toFixed(2) : 'Active'}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {latestPerformance?.gpa ? 'GPA Score' : 'Semester 3'}
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-emerald-600 dark:text-emerald-400 font-bold">Good Standing</span>
            <Link to="/student/performance" className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center gap-0.5">
              Report <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main 2-Column SaaS Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Academic Activity & Shortcuts (2 cols wide) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Academic Shortcuts */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Student Portal Quick Services
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Link 
                to="/student/assignments" 
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/30 dark:hover:bg-slate-800/50 transition-all flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">Assignments</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{pendingAssignments.length} Pending</span>
              </Link>

              <Link 
                to="/student/fees" 
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500 hover:bg-emerald-50/30 dark:hover:bg-slate-800/50 transition-all flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <CreditCard className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">Fee Receipts</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Pay & Receipts</span>
              </Link>

              <Link 
                to="/student/tasks" 
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-500 hover:bg-purple-50/30 dark:hover:bg-slate-800/50 transition-all flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <CheckSquare className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">My Tasks</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{activeTasks.length} Active</span>
              </Link>

              <Link 
                to="/student/documents" 
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500 hover:bg-amber-50/30 dark:hover:bg-slate-800/50 transition-all flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">KYC Documents</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Certificates & KYC</span>
              </Link>
            </div>
          </div>

          {/* Attendance Overview Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Attendance Standing & Class Participation
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Track your real-time subject-wise lecture attendance.
                </p>
              </div>
              <Link 
                to="/student/attendance"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                Full Attendance Log <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6">
              {totalClasses === 0 ? (
                <div className="py-8 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 flex items-center justify-center mb-3">
                    <Calendar className="w-7 h-7" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                    No Attendance Logged Yet
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">
                    Your semester timetable and course sessions are active. Daily lecture records will automatically update here as faculties mark attendance.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {(attendance?.subjectBreakdown || []).slice(0, 4).map((sub: any, i: number) => {
                    const isLow = sub.percentage < 75;
                    return (
                      <div key={i} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-4">
                        <div className="flex-1">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">{sub.name}</p>
                          <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden mt-2">
                            <div 
                              className={`h-full rounded-full ${isLow ? 'bg-rose-500' : 'bg-emerald-500'}`} 
                              style={{ width: `${Math.min(sub.percentage, 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className={`text-xs font-bold ${isLow ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {sub.percentage}%
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {sub.present}/{sub.total} classes
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Pending Coursework List */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  Upcoming Assignments & Coursework
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Deadlines and submission statuses for this semester.
                </p>
              </div>
              <Link 
                to="/student/assignments"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
              >
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-6">
              {assignments.length === 0 ? (
                <div className="py-8 text-center text-slate-400 dark:text-slate-500 text-xs italic">
                  No assignments posted by course faculty yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {assignments.slice(0, 3).map((item: any) => {
                    const sub = item.submissions?.[0];
                    const isSubmitted = sub && sub.status !== 'PENDING';
                    return (
                      <div key={item.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-xl shrink-0 ${isSubmitted ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600' : 'bg-blue-50 dark:bg-blue-950/50 text-blue-600'}`}>
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Subject: {item.subject?.name || 'Core'} • Due: {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'TBA'}
                            </p>
                          </div>
                        </div>
                        <div>
                          {isSubmitted ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                              Submitted
                            </span>
                          ) : (
                            <Link 
                              to="/student/assignments"
                              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                            >
                              Submit
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Redesigned Student Profile Card (1 col wide) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex flex-col items-center text-center pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="relative mb-3">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-blue-500/20">
                  {initials}
                </div>
                <span className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Active Student"></span>
              </div>

              <h3 className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
                {fullName}
              </h3>
              <p className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                {studentId}
              </p>
              <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 text-[11px] font-bold">
                Semester {semesterNum} • {courseName}
              </div>
            </div>

            {/* Profile Info Items */}
            <div className="py-4 space-y-3 text-xs border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="font-medium flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address
                </span>
                <span className="font-bold text-slate-900 dark:text-white truncate max-w-[150px]">
                  {user?.email || 'N/A'}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="font-medium flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" /> Phone
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {profile?.phone || 'N/A'}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="font-medium flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" /> Department
                </span>
                <span className="font-bold text-slate-900 dark:text-white truncate max-w-[150px]" title={deptName}>
                  {deptName}
                </span>
              </div>

              {profile?.rollNumber && (
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="font-medium flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-slate-400" /> Roll Number
                  </span>
                  <span className="font-bold font-mono text-slate-900 dark:text-white">
                    {profile.rollNumber}
                  </span>
                </div>
              )}

              {profile?.dob && (
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> Date of Birth
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {new Date(profile.dob).toLocaleDateString('en-GB')}
                  </span>
                </div>
              )}

              {profile?.admissionDate && (
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> Admission Date
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {new Date(profile.admissionDate).toLocaleDateString('en-GB')}
                  </span>
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className="pt-4 space-y-2">
              <Link 
                to="/student/documents" 
                className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-between transition-colors"
              >
                <span>Upload KYC Documents</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link 
                to="/student/performance" 
                className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-between transition-colors"
              >
                <span>Full Grade & CGPA Transcript</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Academic Help & Support Card */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-slate-900 dark:to-slate-800/80 rounded-2xl border border-indigo-100 dark:border-slate-800 p-5 shadow-xs">
            <h4 className="text-xs font-bold text-indigo-950 dark:text-indigo-300 uppercase tracking-wider mb-1">
              Academic Support & Notice Desk
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
              Need assistance with registration, exams, or fee receipts? Contact the university academic registrar.
            </p>
            <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 space-y-1">
              <p>📍 Registrar Office, Admin Block</p>
              <p>⏱ Mon - Fri: 9:00 AM - 5:00 PM</p>
              <p>✉ support@university.edu</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
