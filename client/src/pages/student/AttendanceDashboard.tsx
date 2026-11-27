import { useQuery } from '@tanstack/react-query';
import { attendanceApi } from '../../api/attendanceApi';
import { Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip } from 'recharts';
import { Activity, BookOpen, AlertTriangle, CheckCircle, Mail, Phone, Calendar, GraduationCap, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { Link } from 'react-router-dom';

export default function AttendanceDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-attendance'],
    queryFn: async () => {
      const res = await attendanceApi.getStudentSummary();
      return res.data;
    }
  });

  const { user } = useAuthStore();
  const profile = user?.studentProfile;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  const summary = data;
  const overallPercentage = summary?.overallPercentage || 0;
  const totalClasses = summary?.totalClasses || 0;
  const totalPresent = summary?.totalPresent || 0;
  const subjectBreakdown = summary?.subjectBreakdown || [];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-700 p-3 rounded-xl shadow-xl text-white text-xs">
          <p className="font-bold mb-1">{label || payload[0].name}</p>
          <p className="text-blue-400 font-semibold">{`${payload[0].value}${payload[0].name === 'Attendance %' ? '%' : ' Classes'}`}</p>
        </div>
      );
    }
    return null;
  };

  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : (user?.email?.split('@')[0] || 'Student');
  const initials = profile ? `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}` : 'ST';
  const studentId = profile?.studentId || 'STU-ID';
  const courseName = profile?.course?.name || 'Academic Degree Program';
  const deptName = profile?.department?.name || 'Department of Studies';

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/student" className="text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Student Portal
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Attendance</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-200/60 dark:border-blue-800/60">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            Attendance & Class Participation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track your semester lecture attendance, subject percentage thresholds, and session status.
          </p>
        </div>

        {/* Dynamic Status Badge */}
        <div>
          {totalClasses === 0 ? (
            <div className="px-3.5 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-blue-700 dark:text-blue-400 text-xs font-bold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Semester Active • Awaiting First Log</span>
            </div>
          ) : overallPercentage >= 75 ? (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Eligible & On Track (&ge;75%)</span>
            </div>
          ) : (
            <div className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>Attendance Shortage (&lt;75%)</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Column: Modern Student Profile Card (Clean, NO N/A spam, NO flat blue banner) */}
        <div className="w-full lg:w-80 shrink-0 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs">
            <div className="flex flex-col items-center text-center pb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="relative mb-3">
                <div className="w-18 h-18 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-blue-500/20">
                  {initials}
                </div>
                <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Enrolled"></span>
              </div>

              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {fullName}
              </h2>
              <p className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                {studentId}
              </p>
              <div className="mt-2 px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 text-[11px] font-bold">
                Semester {profile?.semester || 1} • {courseName}
              </div>
            </div>

            <div className="py-4 space-y-2.5 text-xs border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                <span className="font-medium flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" /> Email
                </span>
                <span className="font-bold text-slate-900 dark:text-white truncate max-w-[140px]">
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
                  <GraduationCap className="w-3.5 h-3.5 text-slate-400" /> Dept
                </span>
                <span className="font-bold text-slate-900 dark:text-white truncate max-w-[140px]" title={deptName}>
                  {deptName}
                </span>
              </div>

              {profile?.rollNumber && (
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-400" /> Roll No
                  </span>
                  <span className="font-bold font-mono text-slate-900 dark:text-white">
                    {profile.rollNumber}
                  </span>
                </div>
              )}

              {profile?.dob && (
                <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
                  <span className="font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> D.O.B.
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {new Date(profile.dob).toLocaleDateString('en-GB')}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-3">
              <Link 
                to="/student"
                className="w-full py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                ← Back to Dashboard
              </Link>
            </div>
          </div>

          <div className="bg-blue-50/60 dark:bg-slate-900 rounded-2xl border border-blue-100 dark:border-slate-800 p-4 text-xs">
            <h3 className="font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5 mb-1.5">
              <AlertCircle className="w-4 h-4 text-blue-600" /> Attendance Rule
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
              University regulations require a minimum of <strong>75% attendance</strong> across all enrolled subjects to be eligible for end-semester examinations.
            </p>
          </div>
        </div>

        {/* Right Main Column: Attendance Cards & Tables */}
        <div className="flex-1 w-full space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Overall Attendance Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col items-center justify-center text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-4">
                Overall Percentage
              </span>

              <div className="relative w-40 h-40 flex items-center justify-center my-2">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-800" strokeWidth="8" />
                  <circle 
                    cx="50" cy="50" r="42" fill="none" stroke="url(#blue-gradient-att)" strokeWidth="8"
                    strokeDasharray={`${(overallPercentage / 100) * 264} 264`}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="blue-gradient-att" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">
                    {overallPercentage}%
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                    {totalClasses === 0 ? 'Pending Logs' : 'Aggregate'}
                  </span>
                </div>
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-2 gap-3 w-full mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Present</p>
                  <p className="text-lg font-black text-blue-600 dark:text-blue-400">{totalPresent}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase">Total Classes</p>
                  <p className="text-lg font-black text-slate-900 dark:text-white">{totalClasses}</p>
                </div>
              </div>
            </div>

            {/* Subject-wise Trends Card (with safe fallback if 0) */}
            <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Subject-wise Attendance Distribution
                </h3>
              </div>

              {subjectBreakdown.length === 0 ? (
                <div className="h-[220px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-2">
                    <Activity className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">No Subject Logs Recorded</h4>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-sm">
                    Interactive bar charts will show attendance percentages across each enrolled course subject as teachers submit records.
                  </p>
                </div>
              ) : (
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={subjectBreakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                      <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <RechartsTooltip content={<CustomTooltip />} />
                      <Bar dataKey="percentage" fill="url(#bar-grad-student)" radius={[6, 6, 0, 0]} name="Attendance %">
                        {subjectBreakdown.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={entry.percentage < 75 ? '#f43f5e' : '#3b82f6'} />
                        ))}
                      </Bar>
                      <defs>
                        <linearGradient id="bar-grad-student" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.9}/>
                          <stop offset="100%" stopColor="#6366f1" stopOpacity={0.9}/>
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Breakdown Table Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Subject Breakdown Details
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                Total Subjects: <strong className="text-slate-900 dark:text-white font-bold">{subjectBreakdown.length}</strong>
              </span>
            </div>

            <div className="overflow-x-auto min-h-[200px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-800/60">
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Attended / Total</th>
                    <th className="py-3 px-4">Compliance Status</th>
                    <th className="py-3 px-4 text-right">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {subjectBreakdown.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400 dark:text-slate-500 italic">
                        No subject attendance sessions recorded for your semester yet.
                      </td>
                    </tr>
                  ) : (
                    subjectBreakdown.map((sub: any, i: number) => {
                      const isLow = sub.percentage < 75;
                      return (
                        <tr key={i} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                            {sub.name}
                          </td>
                          <td className="py-3 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                            {sub.present} / {sub.total}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                              isLow 
                                ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60' 
                                : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60'
                            }`}>
                              {isLow ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                              {isLow ? 'Shortage (<75%)' : 'Good Standing'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className={`text-sm font-black ${isLow ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                              {sub.percentage}%
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
