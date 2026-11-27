import { useQuery } from '@tanstack/react-query';
import { performanceApi } from '../../api/performanceApi';
import { useAuthStore } from '../../store/authStore';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { TrendingUp, Award, BookOpen, Target, CalendarDays, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentPerformance() {
  const { user } = useAuthStore();
  
  const { data: performanceRes } = useQuery({
    queryKey: ['my-performance'],
    queryFn: () => performanceApi.getByStudent(user?.id || '')
  });

  const records = performanceRes?.data || [];

  const lineChartData = records.map((r: any) => ({
    semester: `Sem ${r.semester}`,
    percentage: r.overallPercentage,
    gpa: r.gpa
  }));

  const latestRecord = records[records.length - 1];
  const radarData = latestRecord ? [
    { subject: 'Internal', mark: latestRecord.internalMarks || 0, fullMark: 100 },
    { subject: 'Assignment', mark: latestRecord.assignmentMarks || 0, fullMark: 100 },
    { subject: 'Project', mark: latestRecord.projectMarks || 0, fullMark: 100 },
    { subject: 'Attendance', mark: latestRecord.attendanceMarks || 0, fullMark: 100 },
    { subject: 'Practical', mark: latestRecord.practicalMarks || 0, fullMark: 100 },
    { subject: 'Exam', mark: latestRecord.examMarks || 0, fullMark: 100 },
  ] : [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/student" className="text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Student Portal
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Performance</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-200/60 dark:border-emerald-800/60">
              <TrendingUp className="w-5 h-5" />
            </div>
            Academic Standing & Grade Transcript
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Audit your cumulative GPA trajectory, semester test breakdown, and radar evaluation matrices.
          </p>
        </div>

        <div>
          {latestRecord ? (
            <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              Latest Standing: {latestRecord.gpa.toFixed(2)} GPA
            </span>
          ) : (
            <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 text-xs font-bold">
              Enrollment Verified
            </span>
          )}
        </div>
      </div>

      {records.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <TrendingUp className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Evaluation Records Published Yet</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Your final exam scores, internal grades, and GPA metrics will display here as faculties complete grade entries.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Current Cumulative GPA</p>
                <h3 className="text-3xl font-black text-emerald-600 dark:text-emerald-400 tracking-tight">
                  {latestRecord.gpa.toFixed(2)}
                </h3>
              </div>
              <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-2xl flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
            </div>
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Overall Percentage</p>
                <h3 className="text-3xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                  {latestRecord.overallPercentage.toFixed(1)}%
                </h3>
              </div>
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-2xl flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
            </div>
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-xs flex items-center justify-between">
              <div>
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Latest Evaluated Term</p>
                <h3 className="text-3xl font-black text-purple-600 dark:text-purple-400 tracking-tight">
                  Sem {latestRecord.semester}
                </h3>
              </div>
              <div className="w-12 h-12 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800/60 rounded-2xl flex items-center justify-center">
                <CalendarDays className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Line Chart (Trend) */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" /> 
                Semester GPA Progression Trend
              </h3>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineChartData} margin={{ top: 10, right: 20, bottom: 5, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#64748b" opacity={0.2} />
                    <XAxis dataKey="semester" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '12px' }}
                      itemStyle={{ color: '#60a5fa' }}
                    />
                    <Line type="monotone" dataKey="percentage" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb' }} activeDot={{ r: 6 }} name="Percentage %" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Radar Chart (Distribution) */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> 
                  Component Mark Distribution
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Based on latest Semester {latestRecord.semester}</p>
              </div>

              <div className="h-[250px] w-full my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="65%" data={radarData}>
                    <PolarGrid stroke="#64748b" opacity={0.2} />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10, fontWeight: 'bold' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 9 }} />
                    <Radar name="Marks" dataKey="mark" stroke="#059669" fill="#10b981" fillOpacity={0.35} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc', borderRadius: '12px' }}
                      itemStyle={{ color: '#34d399' }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Records Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-purple-600 dark:text-purple-400" /> 
                Semester Academic Record Ledger
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold">
                Completed Semesters: <strong className="text-slate-900 dark:text-white font-bold">{records.length}</strong>
              </span>
            </div>
            
            <div className="overflow-x-auto min-h-[150px]">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-800/60">
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Internal</th>
                    <th className="py-3 px-4">Assignments</th>
                    <th className="py-3 px-4">Projects</th>
                    <th className="py-3 px-4">Final Exam</th>
                    <th className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">Total %</th>
                    <th className="py-3 px-4 text-right font-bold text-blue-700 dark:text-blue-400">GPA</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {records.map((r: any) => (
                    <tr key={r.id} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-white">Semester {r.semester}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">{r.internalMarks ?? '—'}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">{r.assignmentMarks ?? '—'}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">{r.projectMarks ?? '—'}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">{r.examMarks ?? '—'}</td>
                      <td className="py-3.5 px-4 font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        {r.overallPercentage ? `${r.overallPercentage.toFixed(1)}%` : '—'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-black font-mono text-blue-600 dark:text-blue-400 text-sm">
                        {r.gpa ? r.gpa.toFixed(2) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
