import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/studentApi';
import { 
  ArrowLeft, User, GraduationCap, CalendarDays, Book, 
  CheckSquare, Briefcase, TrendingUp, Award, FileText, 
  MapPin, Phone, Mail, Clock
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const TabButton = ({ active, icon: Icon, label, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-all ${
      active 
        ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
    }`}
  >
    <Icon className="w-3.5 h-3.5" />
    <span>{label}</span>
  </button>
);

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: response, isLoading } = useQuery({
    queryKey: ['student', id],
    queryFn: () => studentApi.getById(id as string),
    enabled: !!id
  });

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs font-semibold text-slate-600">
        Loading student profile...
      </div>
    );
  }

  if (!response?.data) {
    return (
      <div className="p-8 text-center text-xs font-semibold text-rose-600">
        Student record not found.
      </div>
    );
  }

  const student = response.data;

  // Derived Stats
  const totalClasses = student.attendances?.length || 0;
  const presentClasses = student.attendances?.filter((a: any) => a.status === 'PRESENT').length || 0;
  const attendancePercentage = totalClasses > 0 ? Math.round((presentClasses / totalClasses) * 100) : 0;
  
  const gpa = student.performances && student.performances.length > 0 
    ? student.performances[student.performances.length - 1].gpa 
    : 'N/A';

  const activeTasks = student.user?.assignedTasks?.filter((t: any) => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length || 0;
  const certificatesCount = student.certificates?.length || 0;

  const attendanceData = [
    { name: 'Present', value: presentClasses, color: '#10b981' },
    { name: 'Absent/Late', value: Math.max(0, totalClasses - presentClasses), color: '#f43f5e' }
  ];

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-xs cursor-pointer"
          title="Back"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Student Dossier & Academic Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Viewing comprehensive student details for {student.studentId}
          </p>
        </div>
      </div>

      {/* Main Profile Info Box */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center gap-6">
        <div className="w-24 h-24 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 border border-blue-400/30 flex items-center justify-center text-3xl font-bold text-white shadow-sm shrink-0">
          {student.profilePhoto ? (
            <img src={student.profilePhoto} alt="Student" className="w-full h-full object-cover rounded-xl" />
          ) : (
            `${student.firstName?.[0] || ''}${student.lastName?.[0] || ''}`
          )}
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-slate-900">
              {student.firstName} {student.lastName}
            </h1>
            <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold border border-blue-200 bg-blue-50 text-blue-700">
              ID: {student.studentId}
            </span>
            <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
              student.status === 'ACTIVE' 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}>
              {student.status}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs text-slate-600 mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 font-medium text-slate-700">
              <Mail className="w-3.5 h-3.5 text-blue-500" />
              <span className="truncate">{student.user?.email || 'No email registered'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-700">
              <Phone className="w-3.5 h-3.5 text-emerald-500" />
              <span>{student.phone || 'No phone recorded'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-700">
              <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
              <span>{student.course?.name || student.course?.code || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>{student.address || 'Address unlisted'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <TabButton active={activeTab === 'overview'} icon={User} label="Overview" onClick={() => setActiveTab('overview')} />
        <TabButton active={activeTab === 'attendance'} icon={CalendarDays} label="Attendance" onClick={() => setActiveTab('attendance')} />
        <TabButton active={activeTab === 'subjects'} icon={Book} label="Subjects" onClick={() => setActiveTab('subjects')} />
        <TabButton active={activeTab === 'assignments'} icon={FileText} label="Assignments" onClick={() => setActiveTab('assignments')} />
        <TabButton active={activeTab === 'tasks'} icon={CheckSquare} label="Tasks" onClick={() => setActiveTab('tasks')} />
        <TabButton active={activeTab === 'projects'} icon={Briefcase} label="Projects" onClick={() => setActiveTab('projects')} />
        <TabButton active={activeTab === 'performance'} icon={TrendingUp} label="Performance" onClick={() => setActiveTab('performance')} />
        <TabButton active={activeTab === 'certificates'} icon={Award} label="Certificates" onClick={() => setActiveTab('certificates')} />
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              {/* 4 KPI cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider mb-1">Attendance</p>
                  <p className="text-2xl font-bold text-emerald-950">{attendancePercentage}%</p>
                  <p className="text-[10px] text-emerald-600 mt-0.5">{presentClasses}/{totalClasses} sessions</p>
                </div>
                <div className="bg-blue-50/60 border border-blue-200/80 rounded-xl p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider mb-1">Current GPA</p>
                  <p className="text-2xl font-bold text-blue-950">{gpa}</p>
                  <p className="text-[10px] text-blue-600 mt-0.5">Scale of 10.0</p>
                </div>
                <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider mb-1">Active Tasks</p>
                  <p className="text-2xl font-bold text-amber-950">{activeTasks}</p>
                  <p className="text-[10px] text-amber-600 mt-0.5">Assigned to student</p>
                </div>
                <div className="bg-purple-50/60 border border-purple-200/80 rounded-xl p-4 shadow-xs">
                  <p className="text-[11px] font-semibold text-purple-700 uppercase tracking-wider mb-1">Certificates</p>
                  <p className="text-2xl font-bold text-purple-950">{certificatesCount}</p>
                  <p className="text-[10px] text-purple-600 mt-0.5">Verified credentials</p>
                </div>
              </div>
              
              {/* Academic Details Card */}
              <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-indigo-600" /> Academic Information
                </h3>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Department</span>
                    <span className="text-slate-900 font-semibold">{student.department?.name || '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Course & Duration</span>
                    <span className="text-slate-900 font-semibold">{student.course?.name} ({student.course?.duration} Yrs)</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Admission Year</span>
                    <span className="text-slate-900 font-semibold">{student.admissionDate ? new Date(student.admissionDate).getFullYear() : '—'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-0.5">Graduation Year</span>
                    <span className="text-slate-900 font-semibold">{student.graduationYear || 'TBD'}</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              {/* Attendance Chart Card */}
              <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs flex flex-col items-center">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider w-full mb-3 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                  <CalendarDays className="w-4 h-4 text-emerald-600" /> Attendance Ratio
                </h3>
                <div className="w-40 h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={attendanceData} innerRadius={45} outerRadius={65} paddingAngle={4} dataKey="value">
                        {attendanceData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '8px', fontSize: '11px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center gap-4 text-xs font-semibold mt-2">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Present ({presentClasses})</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Absent ({Math.max(0, totalClasses - presentClasses)})</span>
                </div>
              </div>

              {/* Guardian Info Card */}
              <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-xs">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 pb-2 border-b border-slate-100 flex items-center gap-1.5">
                  <User className="w-4 h-4 text-blue-600" /> Guardian Contact
                </h3>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Name:</span>
                    <span className="text-slate-900 font-semibold">{student.guardianName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Phone:</span>
                    <span className="text-slate-900 font-semibold">{student.guardianPhone || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Email:</span>
                    <span className="text-slate-900 font-semibold">{student.guardianEmail || 'N/A'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-5">Date</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {student.attendances?.length > 0 ? student.attendances.map((a: any) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-5 font-medium text-slate-900">{new Date(a.date).toLocaleDateString()}</td>
                    <td className="py-3 px-5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                        a.status === 'PRESENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-slate-600">{a.remarks || '—'}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-500 italic">No attendance records logged for this student.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'subjects' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {student.course?.subjects?.length > 0 ? student.course.subjects.map((s: any) => (
              <div key={s.id} className="bg-white border border-slate-200/80 hover:border-blue-300 rounded-xl p-4 shadow-xs transition-all">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-slate-900 text-sm">{s.name}</h4>
                  <span className="text-[10px] bg-blue-50 text-blue-700 font-mono font-semibold px-2 py-0.5 rounded-md border border-blue-200">{s.code}</span>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs text-slate-500">Semester {s.semester}</span>
                  <span className="text-slate-300">•</span>
                  <span className="px-1.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-semibold">{s.credits} Credits</span>
                </div>
                <div className="text-xs text-slate-600 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span>Faculty:</span>
                  <span className="font-semibold text-slate-900">{s.faculty ? `${s.faculty.firstName} ${s.faculty.lastName}` : 'Unassigned'}</span>
                </div>
              </div>
            )) : (
              <div className="col-span-3 text-center p-8 bg-white border border-slate-200/80 rounded-xl text-slate-500 italic text-xs">
                No curriculum subjects associated with this course.
              </div>
            )}
          </div>
        )}

        {activeTab === 'assignments' && (
          <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-5">Assignment Title</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-5 text-center">Marks Awarded</th>
                  <th className="py-3 px-5">Submitted Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {student.assignmentSubmissions?.length > 0 ? student.assignmentSubmissions.map((sub: any) => (
                  <tr key={sub.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-5 font-medium text-slate-900">{sub.assignment?.title || 'Unknown Assignment'}</td>
                    <td className="py-3 px-5">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                        sub.status === 'EVALUATED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        sub.status === 'SUBMITTED' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-center font-bold text-slate-900">
                      {sub.marks !== null ? `${sub.marks} / ${sub.assignment?.maxMarks || 100}` : '—'}
                    </td>
                    <td className="py-3 px-5 text-slate-600">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500 italic">No assignment submissions recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {activeTab === 'tasks' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {student.user?.assignedTasks?.length > 0 ? student.user.assignedTasks.map((t: any) => (
              <div key={t.id} className="bg-white border border-slate-200/80 hover:border-amber-300 rounded-xl p-4 shadow-xs transition-all">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-slate-900 text-sm">{t.title}</h4>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                    t.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    t.status === 'IN_PROGRESS' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {t.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-3">{t.description}</p>
                <div className="flex justify-between items-center text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <span className="flex items-center gap-1 text-slate-600">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    Due: {new Date(t.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            )) : (
              <div className="col-span-2 text-center p-8 bg-white border border-slate-200/80 rounded-xl text-slate-500 italic text-xs">
                No tasks assigned to this student account.
              </div>
            )}
          </div>
        )}

        {['projects', 'performance', 'certificates'].includes(activeTab) && (
          <div className="p-8 text-center bg-white border border-slate-200/80 rounded-xl shadow-xs text-xs text-slate-600">
            <Award className="w-8 h-8 mx-auto mb-2 text-indigo-400" />
            <p className="font-bold text-slate-900 capitalize mb-1">{activeTab} Record Overview</p>
            <p className="text-slate-500">All data entries are synchronized directly from administrative logs.</p>
          </div>
        )}
      </div>
    </div>
  );
}
