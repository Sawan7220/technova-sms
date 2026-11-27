import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { studentApi } from '../../api/studentApi';
import { assignmentApi } from '../../api/assignmentApi';
import { taskApi } from '../../api/taskApi';
import { documentApi } from '../../api/documentApi';
import { facultyApi, type FacultyProfileData } from '../../api/facultyApi';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-toastify';
import { 
  Users, BookOpen, Calendar, CheckSquare, 
  Award, FileText, ArrowUpRight, Clock, 
  CheckCircle2, Plus, ArrowRight,
  Sparkles, ShieldCheck, Briefcase, Cake, 
  BadgeCheck, Mail, Phone, Edit3, X, Save, 
  GraduationCap, Camera
} from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400',
  'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=400',
];

export default function FacultyDashboard() {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();

  // Faculty Profile Fetching
  const { data: facultyRes, refetch: refetchFaculty } = useQuery({
    queryKey: ['faculty-profile-me'],
    queryFn: facultyApi.getProfile,
    initialData: user?.facultyProfile ? { success: true, data: user.facultyProfile } : undefined
  });

  const facultyProfile: FacultyProfileData = facultyRes?.data || user?.facultyProfile || {};

  // Form State for Profile Modal
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    firstName: facultyProfile?.firstName || 'Dr. Rajesh',
    lastName: facultyProfile?.lastName || 'Sharma',
    designation: facultyProfile?.designation || 'Associate Professor & HOD',
    dob: facultyProfile?.dob ? new Date(facultyProfile.dob).toISOString().split('T')[0] : '1985-08-15',
    qualification: facultyProfile?.qualification || 'Ph.D. in Computer Science & Engineering',
    phone: facultyProfile?.phone || '+91 98765 43210',
    profilePhoto: facultyProfile?.profilePhoto || AVATAR_PRESETS[0],
  });

  const handleOpenEdit = () => {
    setEditForm({
      firstName: facultyProfile?.firstName || '',
      lastName: facultyProfile?.lastName || '',
      designation: facultyProfile?.designation || 'Associate Professor & HOD',
      dob: facultyProfile?.dob ? new Date(facultyProfile.dob).toISOString().split('T')[0] : '1985-08-15',
      qualification: facultyProfile?.qualification || 'Ph.D. in Computer Science & Engineering',
      phone: facultyProfile?.phone || '',
      profilePhoto: facultyProfile?.profilePhoto || AVATAR_PRESETS[0],
    });
    setIsEditOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const response = await facultyApi.updateProfile({
        firstName: editForm.firstName.trim(),
        lastName: editForm.lastName.trim(),
        designation: editForm.designation.trim(),
        dob: editForm.dob ? new Date(editForm.dob).toISOString() : null,
        qualification: editForm.qualification.trim(),
        phone: editForm.phone.trim(),
        profilePhoto: editForm.profilePhoto.trim()
      });

      if (response.success) {
        toast.success('Faculty profile updated successfully!');
        updateUser({ facultyProfile: response.data });
        refetchFaculty();
        setIsEditOpen(false);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  // Queries for other dashboard metrics
  const { data: studentsRes } = useQuery({
    queryKey: ['faculty-students-count'],
    queryFn: () => studentApi.getAll({ limit: 1 })
  });

  const { data: assignmentsRes } = useQuery({
    queryKey: ['faculty-assignments'],
    queryFn: () => assignmentApi.getAll()
  });

  const { data: tasksRes } = useQuery({
    queryKey: ['faculty-tasks'],
    queryFn: () => taskApi.getAll()
  });

  const { data: documentsRes } = useQuery({
    queryKey: ['faculty-documents'],
    queryFn: () => documentApi.getAll()
  });

  const totalStudents = studentsRes?.data?.pagination?.total 
    ?? studentsRes?.data?.students?.length 
    ?? studentsRes?.total 
    ?? 0;
  const assignments = (assignmentsRes?.data || []) as any[];
  const tasks = (tasksRes?.data || []) as any[];
  const documents = (documentsRes?.data || []) as any[];

  const pendingDocs = documents.filter((d: any) => d.verificationStatus === 'PENDING');
  const activeAssignments = assignments.slice(0, 5);
  const recentTasks = tasks.slice(0, 5);

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const facultyFullName = facultyProfile?.firstName 
    ? `${facultyProfile.firstName} ${facultyProfile.lastName}`.trim()
    : 'Dr. Rajesh Sharma';
  
  const initials = facultyProfile?.firstName 
    ? `${facultyProfile.firstName[0]}${facultyProfile.lastName?.[0] || ''}`.toUpperCase()
    : 'DR';

  const designation = facultyProfile?.designation || 'Associate Professor & HOD';
  const departmentName = facultyProfile?.department?.name || 'Computer Science and Engineering';
  const departmentCode = facultyProfile?.department?.code || 'CSE';
  const employeeId = facultyProfile?.employeeId || 'FAC-2026-089';
  const qualification = facultyProfile?.qualification || 'Ph.D. in Computer Science & Engineering';
  const phone = facultyProfile?.phone || '+91 98765 43210';
  const email = facultyProfile?.user?.email || user?.email || 'faculty@example.com';

  const formattedDob = facultyProfile?.dob 
    ? new Date(facultyProfile.dob).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : '15 Aug 1985';

  return (
    <div className="space-y-6 pb-12 animate-fade-in-up">
      {/* ─── WELCOME HERO BANNER ─── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-32 -mb-12 w-48 h-48 rounded-full bg-emerald-400/20 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-emerald-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{currentDate} • Academic Session 2026-27</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Welcome back, {facultyFullName}!
            </h1>
            <p className="text-sm text-emerald-100/90 font-medium max-w-2xl">
              {designation} • Department of {departmentName}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <button
              onClick={() => navigate('/faculty/attendance')}
              className="px-4 py-2.5 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 active:bg-emerald-100 font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Mark Attendance</span>
            </button>
            <button
              onClick={() => navigate('/faculty/assignments')}
              className="px-4 py-2.5 rounded-xl bg-emerald-800/60 hover:bg-emerald-800/80 border border-white/20 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Assignment</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── 4 CORE KPI METRIC CARDS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link 
          to="/faculty/students"
          className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-blue-300 dark:hover:border-blue-700/80 transition-all flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-100 dark:border-blue-900/50">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-slate-400 group-hover:text-blue-600 transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Enrolled Students</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{totalStudents}</span>
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Total Active</span>
            </div>
          </div>
        </Link>

        <Link 
          to="/faculty/assignments"
          className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-amber-300 dark:hover:border-amber-700/80 transition-all flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-100 dark:border-amber-900/50">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-slate-400 group-hover:text-amber-600 transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Coursework & Tasks</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{assignments.length}</span>
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Active</span>
            </div>
          </div>
        </Link>

        <Link 
          to="/faculty/documents"
          className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-700/80 transition-all flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900/50">
              <FileText className="w-5 h-5" />
            </div>
            <span className="text-slate-400 group-hover:text-indigo-600 transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Document Queue</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">{pendingDocs.length}</span>
              <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Pending Review</span>
            </div>
          </div>
        </Link>

        <div 
          className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-100 dark:border-emerald-900/50">
              <Award className="w-5 h-5" />
            </div>
            <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              Verified
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Teaching Faculty</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-sm font-black text-slate-900 dark:text-white truncate">{designation}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MAIN TWO-COLUMN WORKSPACE ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (7 cols): Active Assignments & Pending Documents */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Active Assignments Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Assignments & Coursework</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Recent assignments posted for student evaluation</p>
                </div>
              </div>
              <Link
                to="/faculty/assignments"
                className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeAssignments.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No active assignments posted yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-3">Create your first assignment to start evaluating coursework.</p>
                <button
                  onClick={() => navigate('/faculty/assignments')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  Create Assignment
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {activeAssignments.map((assignment: any) => (
                  <div
                    key={assignment.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{assignment.title}</h4>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                          {assignment.subject?.name || 'General Subject'}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Due: {new Date(assignment.deadline).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>Max Marks: {assignment.maxMarks}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/faculty/assignments/${assignment.id}/submissions`)}
                      className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Submissions</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Document Verifications Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">Document Verification Queue</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Student submissions requiring faculty/administration validation</p>
                </div>
              </div>
              <Link
                to="/faculty/documents"
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 flex items-center gap-1"
              >
                <span>Open Queue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {pendingDocs.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-emerald-50/30 dark:bg-emerald-950/10">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">All student documents are verified!</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">No pending records awaiting instructor approval.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {pendingDocs.slice(0, 4).map((doc: any) => (
                  <div
                    key={doc.id}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{doc.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {doc.type} • Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/faculty/documents"
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                      Verify
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Official Faculty Identity Card, Attendance Launcher & Tasks */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* ─── OFFICIAL FACULTY PROFILE CARD ─── */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm relative overflow-hidden transition-all hover:shadow-md">
            {/* Top color accent strip */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-600" />

            {/* Profile Header: Photo, Name, Post & Edit Button */}
            <div className="flex items-start justify-between gap-3 pt-1">
              <div className="flex items-center gap-4">
                <div className="relative group shrink-0">
                  {facultyProfile?.profilePhoto ? (
                    <img
                      src={facultyProfile.profilePhoto}
                      alt={facultyFullName}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-emerald-500/30 shadow-md group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-emerald-500/20">
                      {initials}
                    </div>
                  )}
                  {/* Active online pulse ring */}
                  <span 
                    className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" 
                    title="Faculty Active on Duty"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-extrabold text-slate-900 dark:text-white text-base sm:text-lg tracking-tight truncate">
                      {facultyFullName}
                    </h3>
                    <span title="Verified Institutional Faculty">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    </span>
                  </div>

                  {/* Post / Designation Tag */}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      <Briefcase className="w-3 h-3" />
                      <span>{designation}</span>
                    </span>
                    <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      {departmentCode}
                    </span>
                  </div>
                </div>
              </div>

              {/* Edit Profile Action Button */}
              <button
                onClick={handleOpenEdit}
                title="Edit Faculty Profile"
                className="p-2 sm:px-3 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 dark:bg-slate-800 dark:hover:bg-emerald-950/50 text-slate-700 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs shrink-0"
              >
                <Edit3 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="hidden sm:inline">Edit</span>
              </button>
            </div>

            {/* Profile Detailed Specification Grid */}
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
              
              {/* Designation / Post */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  Post / Designation
                </span>
                <span className="font-bold text-slate-900 dark:text-white text-right">
                  {designation}
                </span>
              </div>

              {/* Date of Birth (DOB) */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Cake className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                  Date of Birth (DOB)
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded-md">
                  {formattedDob}
                </span>
              </div>

              {/* Employee ID */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-blue-500" />
                  Faculty ID
                </span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200/60 dark:border-emerald-800">
                  {employeeId}
                </span>
              </div>

              {/* Department */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5 text-purple-500" />
                  Department
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200 text-right truncate max-w-[200px]" title={departmentName}>
                  {departmentName}
                </span>
              </div>

              {/* Qualification */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-500" />
                  Qualification
                </span>
                <span className="font-medium text-slate-800 dark:text-slate-200 text-right truncate max-w-[200px]" title={qualification}>
                  {qualification}
                </span>
              </div>

              {/* Email */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-500" />
                  Institutional Email
                </span>
                <span className="font-medium text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                  {email}
                </span>
              </div>

              {/* Phone */}
              <div className="flex items-center justify-between py-0.5">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-teal-500" />
                  Contact Number
                </span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {phone}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  Academic Status
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active Regular Faculty
                </span>
              </div>

            </div>
          </div>

          {/* Classroom Attendance Launcher */}
          <div className="bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-slate-900 dark:to-teal-950/30 border border-teal-200 dark:border-teal-900/50 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="p-2 rounded-lg bg-teal-600 text-white shadow-xs">
                <Calendar className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Classroom Attendance</h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
              Mark today's lecture attendance in seconds using the bulk attendance sheet.
            </p>
            <button
              onClick={() => navigate('/faculty/attendance')}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Open Attendance Register</span>
            </button>
          </div>

          {/* Recent Student Tasks */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-purple-600" />
                <span>Assigned Tasks</span>
              </h3>
              <Link to="/faculty/tasks" className="text-[11px] font-bold text-purple-600 hover:text-purple-700">
                All Tasks
              </Link>
            </div>

            {recentTasks.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-3 text-center">No tasks assigned yet.</p>
            ) : (
              <div className="space-y-2">
                {recentTasks.map((task: any) => (
                  <div
                    key={task.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{task.title}</p>
                      <p className="text-[10px] text-slate-400">Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 shrink-0">
                      {task.priority || 'Normal'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* ─── EDIT FACULTY PROFILE MODAL ─── */}
      {isEditOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/70 dark:bg-slate-800/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">Edit Faculty Profile</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Update your name, photo, date of birth, and designation</p>
                </div>
              </div>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSaveProfile} className="p-6 space-y-4 overflow-y-auto">
              
              {/* Photo Preview and Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Profile Photo (Pic)
                </label>
                <div className="flex items-center gap-4 mb-3">
                  <img
                    src={editForm.profilePhoto}
                    alt="Preview"
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-emerald-500/40 shadow-sm"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = AVATAR_PRESETS[0];
                    }}
                  />
                  <div className="flex-1">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                      Select a Preset Avatar or paste an Image URL:
                    </p>
                    <div className="flex items-center gap-2">
                      {AVATAR_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setEditForm(prev => ({ ...prev, profilePhoto: preset }))}
                          className={`w-8 h-8 rounded-xl overflow-hidden ring-2 transition-all cursor-pointer ${
                            editForm.profilePhoto === preset 
                              ? 'ring-emerald-500 scale-110 shadow-sm' 
                              : 'ring-transparent hover:ring-slate-300 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={preset} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative">
                  <Camera className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={editForm.profilePhoto}
                    onChange={(e) => setEditForm(prev => ({ ...prev, profilePhoto: e.target.value }))}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                  />
                </div>
              </div>

              {/* Name (First Name & Last Name) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    First Name / Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.firstName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, firstName: e.target.value }))}
                    placeholder="Dr. Rajesh"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Last Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.lastName}
                    onChange={(e) => setEditForm(prev => ({ ...prev, lastName: e.target.value }))}
                    placeholder="Sharma"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Post / Designation (Kaun se post pe hai) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center justify-between">
                  <span>Designation / Post *</span>
                  <span className="text-[10px] font-normal text-slate-400">e.g. Professor, HOD</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.designation}
                  onChange={(e) => setEditForm(prev => ({ ...prev, designation: e.target.value }))}
                  placeholder="Associate Professor & HOD"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Professor & HOD',
                    'Associate Professor & HOD',
                    'Associate Professor',
                    'Assistant Professor',
                    'Dean of Academics'
                  ].map((rolePreset) => (
                    <button
                      key={rolePreset}
                      type="button"
                      onClick={() => setEditForm(prev => ({ ...prev, designation: rolePreset }))}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-all cursor-pointer ${
                        editForm.designation === rolePreset
                          ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      {rolePreset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date of Birth (DOB) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
                  <Cake className="w-3.5 h-3.5 text-rose-500" />
                  <span>Date of Birth (DOB) *</span>
                </label>
                <input
                  type="date"
                  required
                  value={editForm.dob}
                  onChange={(e) => setEditForm(prev => ({ ...prev, dob: e.target.value }))}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                />
              </div>

              {/* Qualification */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Highest Qualification
                </label>
                <input
                  type="text"
                  value={editForm.qualification}
                  onChange={(e) => setEditForm(prev => ({ ...prev, qualification: e.target.value }))}
                  placeholder="Ph.D. in Computer Science & Engineering"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all font-medium"
                />
              </div>

              {/* Modal Footer Actions */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/25 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
