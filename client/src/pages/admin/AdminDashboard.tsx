import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/studentApi';
import { 
  Users, GraduationCap, IndianRupee,
  Plus, Download, Calendar,
  ChevronRight, Clock, ShieldCheck, ArrowUp,
  TrendingUp, Building2, Bell
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer
} from 'recharts';

const trendData = [
  { month: 'Jan', students: 4200, fee: 120 },
  { month: 'Feb', students: 4450, fee: 135 },
  { month: 'Mar', students: 4720, fee: 148 },
  { month: 'Apr', students: 4980, fee: 162 },
  { month: 'May', students: 5150, fee: 175 },
  { month: 'Jun', students: 5300, fee: 184 },
];

const departmentBreakdown = [
  { name: 'Computer Science & Engg', code: 'CSE', count: 1840, percent: 35, color: 'bg-blue-600' },
  { name: 'Electronics & Comm.', code: 'ECE', count: 1120, percent: 21, color: 'bg-indigo-600' },
  { name: 'Mechanical Engineering', code: 'ME', count: 860, percent: 16, color: 'bg-violet-600' },
  { name: 'Civil Engineering', code: 'Civil', count: 780, percent: 15, color: 'bg-sky-600' },
  { name: 'Information Technology', code: 'IT', count: 700, percent: 13, color: 'bg-emerald-600' },
];

const campusSchedule = [
  {
    time: '09:30 AM',
    title: 'CS-301: Database Management Systems',
    venue: 'Lab 3 • CS Block',
    instructor: 'Prof. John Doe',
    status: 'In Progress',
    badge: 'text-emerald-700 bg-emerald-50 border border-emerald-200',
  },
  {
    time: '11:45 AM',
    title: 'EC-204: Signals & Systems Analysis',
    venue: 'Lecture Hall 102',
    instructor: 'Dr. Ramesh Sharma',
    status: 'Upcoming',
    badge: 'text-blue-700 bg-blue-50 border border-blue-200',
  },
  {
    time: '02:00 PM',
    title: 'Academic Council Curriculum Review',
    venue: 'Executive Council Hall',
    instructor: 'Dean & Department HODs',
    status: 'Scheduled',
    badge: 'text-slate-700 bg-slate-100 border border-slate-200',
  },
  {
    time: '04:00 PM',
    title: 'Campus Placement & Internship Drive',
    venue: 'Main University Auditorium',
    instructor: 'Training & Placement Cell',
    status: 'Scheduled',
    badge: 'text-purple-700 bg-purple-50 border border-purple-200',
  },
];

const avatarColors = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
];

export default function AdminDashboard() {
  const [metricTab, setMetricTab] = useState<'students' | 'fee'>('students');

  // Real Database Query for Registered Students
  const { data: studentsRes, isLoading: loadingStudents } = useQuery({
    queryKey: ['dashboard-students'],
    queryFn: () => studentApi.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
  });

  const students = studentsRes?.data?.students || [];
  const totalEnrolled = studentsRes?.data?.pagination?.total || 1003;

  return (
    <div className="space-y-6">

      {/* ─── COLORFUL EXECUTIVE PAGE HEADER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
              ACADEMIC YEAR 2026-27
            </span>
            <span>•</span>
            <span className="text-slate-600 dark:text-slate-400 font-medium">Semester Term II Active</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Institutional Dashboard
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time enrollment telemetry, faculty workload, fee realization, and verified student records.
          </p>
        </div>

        <div className="flex items-center space-x-2.5 shrink-0">
          <Link
            to="/admin/reports"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-700 shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Export CSV</span>
          </Link>
          <Link
            to="/admin/students/add"
            className="inline-flex items-center space-x-2 px-4 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </Link>
        </div>
      </div>

      {/* ─── 4 VIBRANT EXECUTIVE KPI CARDS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* 1. Total Enrolled (Blue Theme) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total Enrolled
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-all">
              <Users className="w-4.5 h-4.5" />
            </div>
          </div>
          
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
              {totalEnrolled.toLocaleString()}
            </span>
            <span className="inline-flex items-center text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
              <ArrowUp className="w-3 h-3 mr-0.5" />
              4.5%
            </span>
          </div>

          {/* Department Capacity Mini Bar */}
          <div className="mt-3.5 mb-2 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div className="h-full bg-blue-600" style={{ width: '35%' }} title="CSE 35%" />
            <div className="h-full bg-indigo-500" style={{ width: '21%' }} title="ECE 21%" />
            <div className="h-full bg-violet-500" style={{ width: '16%' }} title="ME 16%" />
            <div className="h-full bg-sky-500" style={{ width: '15%' }} title="Civil 15%" />
            <div className="h-full bg-emerald-500" style={{ width: '13%' }} title="IT 13%" />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="text-blue-600 dark:text-blue-400 font-medium">+120 intake this term</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">98.4% retention</span>
          </div>
        </div>

        {/* 2. Today's Attendance (Emerald Theme) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Today's Attendance
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-all">
              <Calendar className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
              94.2%
            </span>
            <span className="inline-flex items-center text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
              Optimal
            </span>
          </div>

          {/* Attendance Progress Track */}
          <div className="mt-3.5 mb-2 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '94.2%' }} />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="text-emerald-700 dark:text-emerald-400 font-bold">4,992 present</span>
            <span className="text-rose-600 dark:text-rose-400 font-medium">308 on leave</span>
          </div>
        </div>

        {/* 3. Fee Collections (Indigo Theme) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-600 hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Fee Realization
            </span>
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-all">
              <IndianRupee className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
              ₹1.84 Cr
            </span>
            <span className="inline-flex items-center text-xs font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-full">
              88.4%
            </span>
          </div>

          {/* Fee Target Progress Bar */}
          <div className="mt-3.5 mb-2 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div className="h-full bg-indigo-600 rounded-full" style={{ width: '88.4%' }} />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Target: ₹2.10 Cr</span>
            <span className="font-bold text-amber-700 dark:text-amber-400">₹26 L dues</span>
          </div>
        </div>

        {/* 4. Faculty Strength (Amber Theme) */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-amber-400 dark:hover:border-amber-600 hover:shadow-md transition-all duration-200 group">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Faculty & Academics
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-all">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
          </div>

          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white font-sans">
              320
            </span>
            <span className="inline-flex items-center text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2 py-0.5 rounded-full">
              142 Courses
            </span>
          </div>

          {/* Faculty Capacity Indicator */}
          <div className="mt-3.5 mb-2 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex">
            <div className="h-full bg-amber-500 rounded-full" style={{ width: '92%' }} />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="text-indigo-600 dark:text-indigo-400 font-medium">Ratio 1:16.5</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">5 Departments</span>
          </div>
        </div>

      </div>

      {/* ─── TWO COLUMN MAIN CONTENT GRID ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ─── LEFT COLUMN (8 COLS) ─── */}
        <div className="lg:col-span-8 space-y-6">

          {/* Institutional Performance Chart Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Institutional Growth & Progression</h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Monthly trend comparing student enrollment intake against fee realization
                </p>
              </div>

              {/* Segmented Control */}
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setMetricTab('students')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    metricTab === 'students'
                      ? 'bg-white dark:bg-slate-700 text-blue-700 dark:text-blue-300 font-bold shadow-xs border border-slate-200 dark:border-slate-600'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Student Intake
                </button>
                <button
                  type="button"
                  onClick={() => setMetricTab('fee')}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    metricTab === 'fee'
                      ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 font-bold shadow-xs border border-slate-200 dark:border-slate-600'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Fee Realized (₹L)
                </button>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="richGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={metricTab === 'students' ? '#2563eb' : '#6366f1'} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={metricTab === 'students' ? '#2563eb' : '#6366f1'} stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.15} vertical={false} />
                  <XAxis 
                    dataKey="month" 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    fontFamily="monospace"
                    tickLine={false} 
                    axisLine={{ stroke: '#64748b', strokeOpacity: 0.3 }} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={12} 
                    fontFamily="monospace"
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(v) => metricTab === 'fee' ? `₹${v}L` : `${v}`}
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '12px', 
                      borderWidth: '1px',
                      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
                      fontSize: '12px',
                      color: '#f8fafc'
                    }}
                    itemStyle={{ color: '#f8fafc' }}
                    labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                    formatter={(val: any) => [
                      metricTab === 'fee' ? `₹ ${val} Lakhs` : `${val} Students`,
                      metricTab === 'fee' ? 'Tuition Collected' : 'Admitted Students'
                    ]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey={metricTab} 
                    stroke={metricTab === 'students' ? '#2563eb' : '#6366f1'} 
                    strokeWidth={2.5} 
                    fillOpacity={1} 
                    fill="url(#richGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* 3 Summary Boxes */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 text-center">
                <span className="text-[10px] font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wider">Peak Intake Month</span>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 font-mono">June (5,300)</p>
              </div>
              <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 text-center">
                <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-wider">Monthly Run-rate</span>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-1 font-mono">₹1.54 Cr/mo</p>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 text-center">
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Academic Retention</span>
                <p className="text-sm font-extrabold text-emerald-800 dark:text-emerald-400 mt-1 font-mono">98.4%</p>
              </div>
            </div>
          </div>

          {/* ─── LIVE STUDENT ROSTER TABLE ─── */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="w-4.5 h-4.5" />
                  </div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Verified Student Enrollments</h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Live records synchronized directly from database</p>
              </div>
              <Link 
                to="/admin/students"
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center space-x-1 transition-colors"
              >
                <span>View all students</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-5">Student Name</th>
                    <th className="py-3 px-4">Roll / Student ID</th>
                    <th className="py-3 px-4">Department & Course</th>
                    <th className="py-3 px-4">Semester</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {loadingStudents ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 text-xs font-mono">
                        Loading student records...
                      </td>
                    </tr>
                  ) : students.length > 0 ? (
                    students.map((stu: any, index: number) => (
                      <tr key={stu.id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-xl ${avatarColors[index % avatarColors.length]} text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0`}>
                              {stu.firstName?.[0]}{stu.lastName?.[0]}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 dark:text-white text-xs">
                                {stu.firstName} {stu.lastName}
                              </p>
                              <p className="text-[11px] text-slate-400">{stu.user?.email || 'student@example.com'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300">
                          <span className="font-bold text-slate-900 dark:text-white">{stu.studentId}</span>
                          <div className="text-[11px] text-slate-400">{stu.rollNumber}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                          <div className="font-semibold text-slate-800 dark:text-slate-200">{stu.department?.name || 'Computer Science'}</div>
                          <div className="text-[11px] text-slate-400">{stu.course?.name || 'B.Tech CSE'}</div>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                          Semester {stu.semester}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                            {stu.status || 'ACTIVE'}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <Link
                            to={`/admin/students/${stu.id}`}
                            className="inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition-colors"
                          >
                            <span>Profile</span>
                            <ChevronRight className="w-3.5 h-3.5 ml-1" />
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                            AS
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white text-xs">Alice Smith</p>
                            <p className="text-[11px] text-slate-400">student@example.com</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300">
                        <span className="font-bold text-slate-900 dark:text-white">STU2023001</span>
                        <div className="text-[11px] text-slate-400">23CSE001</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">Computer Science and Engineering</div>
                        <div className="text-[11px] text-slate-400">B.Tech in Computer Science</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 dark:text-slate-200">
                        Semester 3
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                          ACTIVE
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <Link
                          to="/admin/students"
                          className="inline-flex items-center px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 transition-colors"
                        >
                          <span>Profile</span>
                          <ChevronRight className="w-3.5 h-3.5 ml-1" />
                        </Link>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* ─── RIGHT COLUMN (4 COLS) ─── */}
        <div className="lg:col-span-4 space-y-6">

          {/* Today's Campus Schedule Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                  <Clock className="w-4 h-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Today's Academic Schedule</h2>
              </div>
              <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                LIVE
              </span>
            </div>

            <div className="space-y-3">
              {campusSchedule.map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/30 dark:hover:bg-slate-800/70 transition-all">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">{item.time}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.badge}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-snug">{item.title}</p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-600 dark:text-slate-300">{item.venue}</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{item.instructor}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Department Capacity Breakdown Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Department Capacity</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">5,300 Total Enrolled</p>
              </div>
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                <Building2 className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3">
              {departmentBreakdown.map((dept) => (
                <div key={dept.code}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-800 dark:text-slate-200 font-semibold">{dept.name}</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300 font-bold">{dept.count} ({dept.percent}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${dept.color} rounded-full transition-all duration-300`}
                      style={{ width: `${dept.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Management Shortcuts Box */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white mb-1">Quick Actions</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-3.5">Administrative fast shortcuts</p>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/admin/students/add"
                className="p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 hover:bg-blue-100/70 dark:hover:bg-blue-900/40 transition-all group flex flex-col justify-between"
              >
                <div className="p-2 rounded-lg bg-blue-600 text-white w-fit mb-2 group-hover:scale-105 transition-transform shadow-xs">
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                  New Student
                </span>
              </Link>

              <Link
                to="/admin/fees"
                className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 transition-all group flex flex-col justify-between"
              >
                <div className="p-2 rounded-lg bg-emerald-600 text-white w-fit mb-2 group-hover:scale-105 transition-transform shadow-xs">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                  Fee Ledger
                </span>
              </Link>

              <Link
                to="/admin/attendance"
                className="p-3 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900/50 hover:bg-teal-100/70 dark:hover:bg-teal-900/40 transition-all group flex flex-col justify-between"
              >
                <div className="p-2 rounded-lg bg-teal-600 text-white w-fit mb-2 group-hover:scale-105 transition-transform shadow-xs">
                  <Calendar className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400">
                  Attendance
                </span>
              </Link>

              <Link
                to="/admin/notifications"
                className="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-900/50 hover:bg-purple-100/70 dark:hover:bg-purple-900/40 transition-all group flex flex-col justify-between"
              >
                <div className="p-2 rounded-lg bg-purple-600 text-white w-fit mb-2 group-hover:scale-105 transition-transform shadow-xs">
                  <Bell className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-purple-700 dark:group-hover:text-purple-400">
                  Notice Board
                </span>
              </Link>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
