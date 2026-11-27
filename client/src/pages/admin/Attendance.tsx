import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { academicApi } from '../../api/academicApi';
import { studentApi } from '../../api/studentApi';
import { attendanceApi, type FacultyAttendanceRecord } from '../../api/attendanceApi';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-toastify';
import { 
  Calendar, Users, Save, CheckCheck, XCircle, 
  Briefcase, Cake, GraduationCap, 
  Sparkles, ShieldCheck, Clock, UserCheck, 
  CheckCircle2, Filter
} from 'lucide-react';

const inputClasses = "w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-all";
const labelClasses = "block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 ml-0.5";

const avatarColors = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
];

export default function AdminAttendance() {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const isFacultyRole = user?.role === 'FACULTY';
  const facultyProfile = user?.facultyProfile;

  // Active Tab: 'classroom' (student attendance by faculty) or 'faculty' (faculty attendance & duty roster)
  const [activeTab, setActiveTab] = useState<'classroom' | 'faculty'>('classroom');

  // Classroom Attendance Selections
  const [departmentId, setDepartmentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [semester, setSemester] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Faculty Attendance Date & Filter
  const [facultyDate, setFacultyDate] = useState(new Date().toISOString().split('T')[0]);
  const [facultyDeptFilter, setFacultyDeptFilter] = useState('ALL');

  // Auto pre-select for Faculty role
  useEffect(() => {
    if (isFacultyRole && facultyProfile) {
      if (facultyProfile.departmentId && !departmentId) {
        setDepartmentId(facultyProfile.departmentId);
      }
      if (facultyProfile.subjects && facultyProfile.subjects.length > 0 && !subjectId) {
        const sub = facultyProfile.subjects[0];
        setSubjectId(sub.id);
        if (sub.semester) setSemester(String(sub.semester));
        if (sub.courseId) setCourseId(sub.courseId);
      }
    }
  }, [isFacultyRole, facultyProfile]);

  // Attendance State mapping studentId -> status
  const [attendanceState, setAttendanceState] = useState<Record<string, 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE'>>({});

  // Queries for Dropdowns
  const { data: departmentsRes } = useQuery({ queryKey: ['departments'], queryFn: academicApi.getDepartments });
  const { data: coursesRes } = useQuery({ 
    queryKey: ['courses', departmentId], 
    queryFn: () => academicApi.getCourses(departmentId),
    enabled: !!departmentId
  });
  const { data: subjectsRes } = useQuery({
    queryKey: ['subjects', courseId, semester],
    queryFn: () => academicApi.getSubjects(courseId, semester ? parseInt(semester) : undefined),
    enabled: !!courseId
  });

  // Queries for Students and Existing Attendance
  const { data: studentsRes, isLoading: isLoadingStudents } = useQuery({
    queryKey: ['students-for-attendance', courseId, semester],
    queryFn: () => studentApi.getAll({ 
      courseId, 
      semester: semester ? parseInt(semester) : undefined,
      limit: 1000 
    }),
    enabled: !!courseId && !!subjectId
  });

  const { data: existingAttendanceRes, isLoading: isLoadingAttendance } = useQuery({
    queryKey: ['attendance', subjectId, date],
    queryFn: () => attendanceApi.getBySubjectAndDate(subjectId, date),
    enabled: !!subjectId && !!date
  });

  // Query for Faculty Attendance Roster
  const { data: facultyRosterRes, isLoading: isLoadingFacultyRoster, refetch: refetchFacultyRoster } = useQuery({
    queryKey: ['faculty-attendance-roster', facultyDate],
    queryFn: () => attendanceApi.getFacultyRoster(facultyDate)
  });

  const facultyRoster: FacultyAttendanceRecord[] = facultyRosterRes?.data || [];

  // Populate state when existing attendance changes or students load
  useEffect(() => {
    const rawStudents = studentsRes?.data?.students || [];
    const filteredStudents = semester
      ? rawStudents.filter((s: any) => s.semester === parseInt(semester))
      : rawStudents;
    const existing = existingAttendanceRes?.data || [];
    
    if (filteredStudents.length > 0) {
      const newState: any = {};
      
      filteredStudents.forEach((student: any) => {
        newState[student.id] = 'PRESENT';
      });

      existing.forEach((record: any) => {
        if (newState[record.studentId]) {
          newState[record.studentId] = record.status;
        }
      });
      
      setAttendanceState(newState);
    } else {
      setAttendanceState({});
    }
  }, [studentsRes, existingAttendanceRes, semester]);

  const saveMutation = useMutation({
    mutationFn: (payload: any) => attendanceApi.markBulk(payload),
    onSuccess: () => {
      toast.success('Classroom attendance records saved successfully!');
      queryClient.invalidateQueries({ queryKey: ['attendance', subjectId, date] });
    },
    onError: () => {
      toast.error('Failed to save attendance');
    }
  });

  const saveFacultyMutation = useMutation({
    mutationFn: (payload: any) => attendanceApi.markFacultyAttendance(payload),
    onSuccess: () => {
      toast.success('Faculty duty attendance updated!');
      refetchFacultyRoster();
    },
    onError: () => {
      toast.error('Failed to update faculty attendance');
    }
  });

  const handleStatusChange = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE') => {
    setAttendanceState(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status: 'PRESENT' | 'ABSENT') => {
    const newState = { ...attendanceState };
    Object.keys(newState).forEach(key => {
      newState[key] = status;
    });
    setAttendanceState(newState);
  };

  const handleSave = () => {
    if (!subjectId || !date) {
      toast.error('Please select subject and date');
      return;
    }

    const records = Object.entries(attendanceState).map(([studentId, status]) => ({
      studentId,
      status
    }));

    if (records.length === 0) {
      toast.info('No students to record');
      return;
    }

    saveMutation.mutate({
      subjectId,
      date,
      records
    });
  };

  const departments = departmentsRes?.data || [];
  const courses = coursesRes?.data || [];
  const subjects = subjectsRes?.data || [];
  const rawStudents = studentsRes?.data?.students || [];
  const students = semester 
    ? rawStudents.filter((s: any) => s.semester === parseInt(semester))
    : rawStudents;

  // Selected Subject Details & Assigned Faculty
  const selectedSubject = subjects.find((s: any) => s.id === subjectId);
  const assignedFaculty = selectedSubject?.faculty || (isFacultyRole ? facultyProfile : null);

  const getStatusButtonClass = (studentId: string, status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE') => {
    const isSelected = attendanceState[studentId] === status;
    const base = "px-3 py-1 text-xs font-bold rounded-lg border transition-all cursor-pointer";
    if (isSelected) {
      if (status === 'PRESENT') return `${base} bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/20`;
      if (status === 'ABSENT') return `${base} bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/20`;
      if (status === 'LATE') return `${base} bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/20`;
      if (status === 'LEAVE') return `${base} bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20`;
    }
    if (status === 'PRESENT') return `${base} bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40`;
    if (status === 'ABSENT') return `${base} bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40`;
    if (status === 'LATE') return `${base} bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-950/40`;
    if (status === 'LEAVE') return `${base} bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40`;
    return `${base} bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800`;
  };

  // Filtered faculty for Faculty Attendance Tab
  const filteredFacultyRoster = facultyRoster.filter(f => {
    if (facultyDeptFilter === 'ALL') return true;
    return f.department?.code === facultyDeptFilter;
  });

  const facultyPresentCount = facultyRoster.filter(f => f.attendance?.status === 'PRESENT').length;
  const facultyLeaveCount = facultyRoster.filter(f => f.attendance?.status === 'LEAVE').length;
  const facultyLateCount = facultyRoster.filter(f => f.attendance?.status === 'LATE').length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in-up">
      {/* ─── PAGE HEADER & TAB SWITCHER ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-500 animate-pulse" />
              Academic Attendance System
            </span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 rounded-xl border border-teal-200 dark:border-teal-800">
              <Calendar className="w-5 h-5" />
            </div>
            Attendance Management Portal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage lecture-wise student classroom attendance records and campus faculty daily duty rosters.
          </p>
        </div>

        {/* 2-Way Tab Switcher */}
        <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 shrink-0">
          <button
            onClick={() => setActiveTab('classroom')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'classroom'
                ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Classroom (Student Register)</span>
          </button>
          <button
            onClick={() => setActiveTab('faculty')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === 'faculty'
                ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-400 shadow-sm border border-slate-200/80 dark:border-slate-700'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <span>Faculty Attendance & Duty</span>
          </button>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════════════
          TAB 1: CLASSROOM ATTENDANCE (STUDENT REGISTER)
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'classroom' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* ─── FACULTY IN-CHARGE IDENTITY BANNER ─── */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-3xl p-5 sm:p-6 text-white shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="relative shrink-0">
                  {assignedFaculty?.profilePhoto ? (
                    <img
                      src={assignedFaculty.profilePhoto}
                      alt={assignedFaculty.firstName}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-white/30 shadow-md"
                    />
                  ) : (
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/20 text-white font-extrabold text-xl flex items-center justify-center backdrop-blur-md">
                      {assignedFaculty?.firstName ? `${assignedFaculty.firstName[0]}${assignedFaculty.lastName?.[0] || ''}` : 'FA'}
                    </div>
                  )}
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 ring-2 ring-white" title="Active On Duty" />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-md">
                      Faculty In-Charge / Lecture Proctor
                    </span>
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-black tracking-tight mt-0.5">
                    {assignedFaculty?.firstName ? `${assignedFaculty.firstName} ${assignedFaculty.lastName}` : 'Faculty Instructor'}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/90 mt-1 font-medium">
                    <span className="flex items-center gap-1">
                      <Briefcase className="w-3.5 h-3.5 text-amber-300" />
                      {assignedFaculty?.designation || 'Associate Professor & HOD'}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-200" />
                      {assignedFaculty?.department?.name || 'Academic Faculty'}
                    </span>
                    <span>•</span>
                    <span className="font-mono bg-white/15 px-1.5 py-0.2 rounded text-[11px]">
                      {assignedFaculty?.employeeId || 'FAC-2026-089'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Status / Save Action */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right hidden sm:block">
                  <p className="text-[11px] text-emerald-100/80">Active Session Date</p>
                  <p className="text-sm font-bold">{new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <button
                  onClick={handleSave}
                  disabled={saveMutation.isPending || !subjectId}
                  className="px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 active:bg-emerald-100 text-emerald-900 font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-4 h-4 text-emerald-700" />
                  <span>{saveMutation.isPending ? 'Saving Records...' : 'Save Attendance'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* ─── FILTERS BOX ─── */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5">
              <div>
                <label className={labelClasses}>Department / Branch</label>
                <select 
                  className={inputClasses} 
                  value={departmentId} 
                  onChange={(e) => { 
                    setDepartmentId(e.target.value); 
                    setCourseId(''); 
                    setSubjectId(''); 
                  }}
                >
                  <option value="">Select Department</option>
                  {departments.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClasses}>Academic Course</label>
                <select 
                  className={inputClasses} 
                  value={courseId} 
                  onChange={(e) => { 
                    setCourseId(e.target.value); 
                    setSubjectId(''); 
                  }} 
                  disabled={!departmentId}
                >
                  <option value="">Select Course</option>
                  {courses.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClasses}>Semester Term</label>
                <select 
                  className={inputClasses} 
                  value={semester} 
                  onChange={(e) => { 
                    setSemester(e.target.value); 
                    setSubjectId(''); 
                  }} 
                  disabled={!courseId}
                >
                  <option value="">Select Semester</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(s => (
                    <option key={s} value={s}>Semester {s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClasses}>Subject & Assigned Faculty</label>
                <select 
                  className={inputClasses} 
                  value={subjectId} 
                  onChange={(e) => setSubjectId(e.target.value)} 
                  disabled={!courseId}
                >
                  <option value="">Select Subject</option>
                  {subjects.map((s: any) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code}) {s.faculty ? `— Prof. ${s.faculty.firstName} ${s.faculty.lastName}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClasses}>Lecture Session Date</label>
                <input 
                  type="date" 
                  className={inputClasses} 
                  value={date} 
                  onChange={(e) => setDate(e.target.value)} 
                />
              </div>
            </div>
          </div>

          {/* ─── STUDENT ROSTER SECTION ─── */}
          {subjectId ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    Student Attendance Sheet ({students.length} Enrolled)
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Subject: <strong className="text-slate-700 dark:text-slate-300">{selectedSubject?.name || 'Classroom Subject'}</strong> ({selectedSubject?.code})
                  </p>
                </div>
                
                {students.length > 0 && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markAll('PRESENT')}
                      className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      Mark All Present
                    </button>
                    <button
                      onClick={() => markAll('ABSENT')}
                      className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                      Mark All Absent
                    </button>
                  </div>
                )}
              </div>

              {(isLoadingStudents || isLoadingAttendance) ? (
                <div className="py-16 text-center text-xs font-semibold text-slate-400">
                  Loading enrolled student roster and existing records...
                </div>
              ) : students.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-xs italic">
                  No enrolled students found for the selected course and semester parameters.
                </div>
              ) : (
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                        <tr>
                          <th className="py-3 px-4">Student</th>
                          <th className="py-3 px-4">Roll Number</th>
                          <th className="py-3 px-4">Branch & Sem</th>
                          <th className="py-3 px-4 text-center">Attendance Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                        {students.map((student: any, idx: number) => {
                          const avatarColor = avatarColors[idx % avatarColors.length];
                          const initials = `${student.firstName[0]}${student.lastName[0]}`;

                          return (
                            <tr key={student.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  {student.profilePhoto ? (
                                    <img 
                                      src={student.profilePhoto} 
                                      alt={student.firstName} 
                                      className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700" 
                                    />
                                  ) : (
                                    <div className={`w-8 h-8 rounded-full ${avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                                      {initials}
                                    </div>
                                  )}
                                  <div>
                                    <span className="font-bold text-slate-900 dark:text-white block">
                                      {student.firstName} {student.lastName}
                                    </span>
                                    <span className="text-[11px] text-slate-400 font-mono">
                                      {student.studentId}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 font-mono font-semibold text-slate-700 dark:text-slate-300">
                                {student.rollNumber || '—'}
                              </td>

                              <td className="py-3.5 px-4">
                                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                  {student.department?.code || 'GEN'} • Sem {student.semester || 1}
                                </span>
                              </td>

                              <td className="py-3.5 px-4">
                                <div className="flex items-center justify-center gap-1.5">
                                  {(['PRESENT', 'ABSENT', 'LATE', 'LEAVE'] as const).map((status) => (
                                    <button
                                      key={status}
                                      onClick={() => handleStatusChange(student.id, status)}
                                      className={getStatusButtonClass(student.id, status)}
                                    >
                                      {status === 'PRESENT' && 'P'}
                                      {status === 'ABSENT' && 'A'}
                                      {status === 'LATE' && 'L'}
                                      {status === 'LEAVE' && 'Leave'}
                                    </button>
                                  ))}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Bottom Save Action Bar */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Attributed to Faculty: <strong className="text-emerald-600 dark:text-emerald-400">{assignedFaculty?.firstName ? `${assignedFaculty.firstName} ${assignedFaculty.lastName}` : 'Faculty Member'}</strong>
                    </p>
                    <button
                      onClick={handleSave}
                      disabled={saveMutation.isPending}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-4 h-4" />
                      <span>{saveMutation.isPending ? 'Saving...' : 'Save & Publish Session Attendance'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
              <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">Select Course & Subject to Open Register</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                Pick your department, course, semester, and classroom subject from the selectors above to load the student attendance sheet.
              </p>
            </div>
          )}

        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════
          TAB 2: FACULTY ATTENDANCE & DAILY DUTY ROSTER
          ═══════════════════════════════════════════════════════════ */}
      {activeTab === 'faculty' && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Top Metric Overview Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Total Faculty</span>
                <div className="w-9 h-9 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 flex items-center justify-center">
                  <UserCheck className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">{facultyRoster.length}</p>
              <p className="text-[11px] text-teal-600 dark:text-teal-400 font-medium">All Branches & Roles</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Present On Duty</span>
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2">{facultyPresentCount}</p>
              <p className="text-[11px] text-slate-400 font-medium">Delivering Lectures</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">On Academic Leave</span>
                <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <XCircle className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-2">{facultyLeaveCount}</p>
              <p className="text-[11px] text-slate-400 font-medium">Approved Leave</p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Late / Flexible Duty</span>
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <Clock className="w-4.5 h-4.5" />
                </div>
              </div>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-2">{facultyLateCount}</p>
              <p className="text-[11px] text-slate-400 font-medium">Logged & Noted</p>
            </div>
          </div>

          {/* Date Selector & Branch Filter Pills */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-teal-600" />
                Duty Date:
              </span>
              <input
                type="date"
                value={facultyDate}
                onChange={(e) => setFacultyDate(e.target.value)}
                className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            {/* Department Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-400 mr-1 flex items-center gap-1">
                <Filter className="w-3 h-3" /> Branch:
              </span>
              {['ALL', 'CSE', 'IT', 'AIDS', 'ECE', 'ME', 'CE', 'EE', 'MGMT'].map((deptCode) => (
                <button
                  key={deptCode}
                  onClick={() => setFacultyDeptFilter(deptCode)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    facultyDeptFilter === deptCode
                      ? 'bg-teal-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {deptCode}
                </button>
              ))}
            </div>
          </div>

          {/* Faculty Attendance Table */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                Institutional Faculty Duty Attendance Roster ({filteredFacultyRoster.length} Faculty Members)
              </h3>
              <span className="text-xs text-slate-400">
                Date: {new Date(facultyDate).toLocaleDateString()}
              </span>
            </div>

            {isLoadingFacultyRoster ? (
              <div className="py-16 text-center text-xs font-semibold text-slate-400">
                Loading faculty attendance roster...
              </div>
            ) : filteredFacultyRoster.length === 0 ? (
              <div className="py-16 text-center text-xs font-semibold text-slate-400">
                No faculty members found for this department filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Faculty Member (Pic & Name)</th>
                      <th className="py-3 px-4">Designation / Post</th>
                      <th className="py-3 px-4">Date of Birth (DOB)</th>
                      <th className="py-3 px-4">Branch & ID</th>
                      <th className="py-3 px-4">Assigned Course</th>
                      <th className="py-3 px-4">Check-in Time</th>
                      <th className="py-3 px-4 text-center">Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {filteredFacultyRoster.map((faculty) => {
                      const currentStatus = faculty.attendance?.status || 'PRESENT';
                      const formattedDob = faculty.dob 
                        ? new Date(faculty.dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                        : '—';

                      return (
                        <tr key={faculty.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          
                          {/* Faculty Pic & Name */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              {faculty.profilePhoto ? (
                                <img
                                  src={faculty.profilePhoto}
                                  alt={faculty.firstName}
                                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-emerald-500/20 shadow-xs shrink-0"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                  {faculty.firstName[0]}{faculty.lastName?.[0] || ''}
                                </div>
                              )}
                              <div className="min-w-0">
                                <span className="font-extrabold text-slate-900 dark:text-white block truncate">
                                  {faculty.firstName} {faculty.lastName}
                                </span>
                                <span className="text-[10px] text-slate-400 truncate block">
                                  {faculty.phone || '+91 98765 00000'}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Post / Designation */}
                          <td className="py-3.5 px-4">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <Briefcase className="w-3 h-3" />
                              {faculty.designation || 'Instructor'}
                            </span>
                          </td>

                          {/* DOB */}
                          <td className="py-3.5 px-4 font-medium text-slate-700 dark:text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <Cake className="w-3.5 h-3.5 text-rose-500" />
                              <span>{formattedDob}</span>
                            </div>
                          </td>

                          {/* Branch & ID */}
                          <td className="py-3.5 px-4">
                            <div>
                              <span className="font-bold text-slate-800 dark:text-slate-200">
                                {faculty.department?.code || 'CSE'}
                              </span>
                              <span className="block text-[10px] text-slate-400 font-mono">
                                {faculty.employeeId || 'FAC-ID'}
                              </span>
                            </div>
                          </td>

                          {/* Assigned Course & Subject */}
                          <td className="py-3.5 px-4">
                            {faculty.subjects && faculty.subjects.length > 0 ? (
                              <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate max-w-[160px] block" title={faculty.subjects[0].name}>
                                {faculty.subjects[0].name}
                              </span>
                            ) : (
                              <span className="text-slate-400 italic text-[11px]">Department Faculty</span>
                            )}
                          </td>

                          {/* Check-in Time */}
                          <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-400" />
                              {faculty.attendance?.checkIn || '09:00 AM'}
                            </span>
                          </td>

                          {/* Attendance Status Controls */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-center gap-1">
                              {[
                                { status: 'PRESENT', label: 'Present', color: 'emerald' },
                                { status: 'LATE', label: 'Late', color: 'amber' },
                                { status: 'LEAVE', label: 'Leave', color: 'rose' }
                              ].map((item) => {
                                const isCurrent = currentStatus === item.status;
                                return (
                                  <button
                                    key={item.status}
                                    onClick={() => {
                                      saveFacultyMutation.mutate({
                                        facultyId: faculty.id,
                                        date: facultyDate,
                                        status: item.status
                                      });
                                    }}
                                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                                      isCurrent
                                        ? item.color === 'emerald'
                                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                                          : item.color === 'amber'
                                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                                          : 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                );
                              })}
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
