import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { academicApi } from '../../api/academicApi';
import { toast } from 'react-toastify';
import { Building2, Book, FileText, Plus, Trash2, Users, Pencil, X } from 'lucide-react';

const inputClasses = "w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-all";
const labelClasses = "block text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1 ml-0.5";

export default function AcademicManagement() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'departments' | 'courses' | 'subjects'>('departments');

  // Edit States
  const [editingDept, setEditingDept] = useState<any>(null);
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [editingSubject, setEditingSubject] = useState<any>(null);

  // Queries
  const { data: departmentsRes } = useQuery({ queryKey: ['departments'], queryFn: academicApi.getDepartments });
  const { data: coursesRes } = useQuery({ queryKey: ['courses'], queryFn: () => academicApi.getCourses() });
  const { data: subjectsRes } = useQuery({ queryKey: ['subjects'], queryFn: () => academicApi.getSubjects() });
  const { data: facultiesRes } = useQuery({ queryKey: ['faculties'], queryFn: () => academicApi.getFaculties() });

  const departments = departmentsRes?.data || [];
  const courses = coursesRes?.data || [];
  const subjects = subjectsRes?.data || [];
  const faculties = facultiesRes?.data || [];

  // --- Department Mutations ---
  const deptMutation = useMutation({
    mutationFn: (data: any) => editingDept ? academicApi.updateDepartment(editingDept.id, data) : academicApi.createDepartment(data),
    onSuccess: () => {
      toast.success(editingDept ? 'Department updated successfully' : 'Department created successfully');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      setEditingDept(null);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Action failed')
  });

  const deleteDeptMutation = useMutation({
    mutationFn: (id: string) => academicApi.deleteDepartment(id),
    onSuccess: () => {
      toast.success('Department deleted');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete')
  });

  // --- Course Mutations ---
  const courseMutation = useMutation({
    mutationFn: (data: any) => editingCourse ? academicApi.updateCourse(editingCourse.id, data) : academicApi.createCourse(data),
    onSuccess: () => {
      toast.success(editingCourse ? 'Course updated successfully' : 'Course created successfully');
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      setEditingCourse(null);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Action failed')
  });

  const deleteCourseMutation = useMutation({
    mutationFn: (id: string) => academicApi.deleteCourse(id),
    onSuccess: () => {
      toast.success('Course deleted');
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete')
  });

  // --- Subject Mutations ---
  const subjectMutation = useMutation({
    mutationFn: (data: any) => editingSubject ? academicApi.updateSubject(editingSubject.id, data) : academicApi.createSubject(data),
    onSuccess: () => {
      toast.success(editingSubject ? 'Subject updated successfully' : 'Subject created successfully');
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
      setEditingSubject(null);
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Action failed')
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: (id: string) => academicApi.deleteSubject(id),
    onSuccess: () => {
      toast.success('Subject deleted');
      queryClient.invalidateQueries({ queryKey: ['subjects'] });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to delete')
  });

  // Forms
  const { register: regDept, handleSubmit: handleSubmitDept, reset: resetDept, setValue: setDeptValue } = useForm();
  const { register: regCourse, handleSubmit: handleSubmitCourse, reset: resetCourse, setValue: setCourseValue } = useForm();
  const { register: regSubject, handleSubmit: handleSubmitSubject, reset: resetSubject, setValue: setSubjectValue, watch: watchSubject } = useForm();

  // Populate edits
  useEffect(() => {
    if (editingDept) {
      setDeptValue('name', editingDept.name);
      setDeptValue('code', editingDept.code);
      setDeptValue('description', editingDept.description || '');
    } else {
      resetDept();
    }
  }, [editingDept, setDeptValue, resetDept]);

  useEffect(() => {
    if (editingCourse) {
      setCourseValue('name', editingCourse.name);
      setCourseValue('code', editingCourse.code);
      setCourseValue('duration', editingCourse.duration);
      setCourseValue('departmentId', editingCourse.departmentId);
    } else {
      resetCourse();
    }
  }, [editingCourse, setCourseValue, resetCourse]);

  useEffect(() => {
    if (editingSubject) {
      setSubjectValue('name', editingSubject.name);
      setSubjectValue('code', editingSubject.code);
      setSubjectValue('credits', editingSubject.credits);
      setSubjectValue('semester', editingSubject.semester);
      setSubjectValue('departmentId', editingSubject.departmentId);
      setSubjectValue('courseId', editingSubject.courseId);
      setSubjectValue('facultyId', editingSubject.facultyId || '');
    } else {
      resetSubject();
    }
  }, [editingSubject, setSubjectValue, resetSubject]);

  const selectedDeptForSubject = watchSubject('departmentId');
  const filteredCoursesForSubject = selectedDeptForSubject
    ? courses.filter((c: any) => c.departmentId === selectedDeptForSubject)
    : courses;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Academic Department & Curriculum</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure institutional faculties, academic branches, degree programs, and semester courses.
          </p>
        </div>

        {/* Colorful Tab Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 self-start sm:self-auto">
          <button
            onClick={() => { setActiveTab('departments'); setEditingDept(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'departments'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Departments ({departments.length})
          </button>
          <button
            onClick={() => { setActiveTab('courses'); setEditingCourse(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'courses'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Book className="w-3.5 h-3.5" />
            Courses ({courses.length})
          </button>
          <button
            onClick={() => { setActiveTab('subjects'); setEditingSubject(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'subjects'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Subjects ({subjects.length})
          </button>
        </div>
      </div>

      {/* DEPARTMENTS TAB */}
      {activeTab === 'departments' && (
        <div className="space-y-6">
          {/* Add/Edit Form Card */}
          <form
            onSubmit={handleSubmitDept((data) => deptMutation.mutate(data))}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Building2 className="w-4 h-4" />
                </div>
                {editingDept ? 'Edit Department Details' : 'Add New Department'}
              </h3>
              {editingDept && (
                <button
                  type="button"
                  onClick={() => setEditingDept(null)}
                  className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className={labelClasses}>Department Name *</label>
                <input {...regDept('name')} className={inputClasses} placeholder="Computer Science & Engineering" required />
              </div>
              <div>
                <label className={labelClasses}>Department Code *</label>
                <input {...regDept('code')} className={inputClasses} placeholder="CSE" required />
              </div>
              <div>
                <label className={labelClasses}>Description</label>
                <input {...regDept('description')} className={inputClasses} placeholder="Department overview, specializations..." />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {editingDept && (
                <button
                  type="button"
                  onClick={() => setEditingDept(null)}
                  className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={deptMutation.isPending}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {editingDept ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {editingDept ? 'Update Department' : 'Save Department'}
              </button>
            </div>
          </form>

          {/* Department Table Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Active Departments Directory ({departments.length})
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Code</th>
                    <th className="py-3 px-5">Department Name</th>
                    <th className="py-3 px-5 text-center">Courses</th>
                    <th className="py-3 px-5 text-center">Subjects</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {departments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                        No departments registered yet. Use the form above to add one.
                      </td>
                    </tr>
                  ) : (
                    departments.map((d: any) => (
                      <tr key={d.id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-5 font-mono">
                          <span className="bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-bold px-2 py-0.5 rounded-md">
                            {d.code}
                          </span>
                        </td>
                        <td className="py-3 px-5 font-bold text-slate-900 dark:text-white">{d.name}</td>
                        <td className="py-3 px-5 text-center">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300">
                            {d._count?.courses || 0}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-center">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold border border-purple-200 dark:border-purple-800 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300">
                            {d._count?.subjects || 0}
                          </span>
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setEditingDept(d)}
                              title="Edit Department"
                              className="p-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete department "${d.name}"? This action cannot be undone.`)) {
                                  deleteDeptMutation.mutate(d.id);
                                }
                              }}
                              title="Delete Department"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* COURSES TAB */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          {/* Add/Edit Form Card */}
          <form
            onSubmit={handleSubmitCourse((data) => courseMutation.mutate({ ...data, duration: parseInt(data.duration) }))}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg">
                  <Book className="w-4 h-4" />
                </div>
                {editingCourse ? 'Edit Course Details' : 'Add Degree Course'}
              </h3>
              {editingCourse && (
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className={labelClasses}>Course Name *</label>
                <input {...regCourse('name')} className={inputClasses} placeholder="Bachelor of Technology" required />
              </div>
              <div>
                <label className={labelClasses}>Course Code *</label>
                <input {...regCourse('code')} className={inputClasses} placeholder="B.TECH" required />
              </div>
              <div>
                <label className={labelClasses}>Duration (Years) *</label>
                <input type="number" {...regCourse('duration')} className={inputClasses} placeholder="4" min="1" max="6" required />
              </div>
              <div>
                <label className={labelClasses}>Department *</label>
                <select {...regCourse('departmentId')} className={inputClasses} required>
                  <option value="">Select Department</option>
                  {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {editingCourse && (
                <button
                  type="button"
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={courseMutation.isPending}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-indigo-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {editingCourse ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {editingCourse ? 'Update Course' : 'Save Course'}
              </button>
            </div>
          </form>

          {/* Courses Table Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Courses Catalog ({courses.length})
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Code</th>
                    <th className="py-3 px-5">Course Name</th>
                    <th className="py-3 px-5">Department</th>
                    <th className="py-3 px-5 text-center">Duration</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {courses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                        No courses added yet.
                      </td>
                    </tr>
                  ) : (
                    courses.map((c: any) => (
                      <tr key={c.id} className="hover:bg-indigo-50/30 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-5 font-mono">
                          <span className="bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-bold px-2 py-0.5 rounded-md">
                            {c.code}
                          </span>
                        </td>
                        <td className="py-3 px-5 font-bold text-slate-900 dark:text-white">{c.name}</td>
                        <td className="py-3 px-5 text-slate-700 dark:text-slate-300">{c.department?.name || '—'}</td>
                        <td className="py-3 px-5 text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {c.duration} {c.duration === 1 ? 'Year' : 'Years'}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setEditingCourse(c)}
                              title="Edit Course"
                              className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete course "${c.name}"?`)) {
                                  deleteCourseMutation.mutate(c.id);
                                }
                              }}
                              title="Delete Course"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBJECTS TAB */}
      {activeTab === 'subjects' && (
        <div className="space-y-6">
          {/* Add/Edit Form Card */}
          <form
            onSubmit={handleSubmitSubject((data) =>
              subjectMutation.mutate({
                ...data,
                credits: parseInt(data.credits),
                semester: parseInt(data.semester),
                facultyId: data.facultyId || undefined
              })
            )}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <div className="p-1.5 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-lg">
                  <FileText className="w-4 h-4" />
                </div>
                {editingSubject ? 'Edit Subject Details' : 'Add Subject to Curriculum'}
              </h3>
              {editingSubject && (
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="text-xs text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-4">
              <div className="lg:col-span-2">
                <label className={labelClasses}>Subject Name *</label>
                <input {...regSubject('name')} className={inputClasses} placeholder="Data Structures & Algorithms" required />
              </div>
              <div>
                <label className={labelClasses}>Code *</label>
                <input {...regSubject('code')} className={inputClasses} placeholder="CS201" required />
              </div>
              <div>
                <label className={labelClasses}>Credits *</label>
                <input type="number" {...regSubject('credits')} className={inputClasses} placeholder="4" min="1" max="10" required />
              </div>
              <div>
                <label className={labelClasses}>Semester *</label>
                <input type="number" {...regSubject('semester')} className={inputClasses} placeholder="3" min="1" max="12" required />
              </div>
              <div>
                <label className={labelClasses}>Department *</label>
                <select {...regSubject('departmentId')} className={inputClasses} required>
                  <option value="">Select Dept</option>
                  {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="lg:col-span-3">
                <label className={labelClasses}>Degree Course *</label>
                <select {...regSubject('courseId')} className={inputClasses} required disabled={!selectedDeptForSubject}>
                  <option value="">{selectedDeptForSubject ? 'Select Course' : 'Select Dept First'}</option>
                  {filteredCoursesForSubject.map((c: any) => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
                </select>
              </div>
              <div className="lg:col-span-3">
                <label className={labelClasses}>Assign Faculty</label>
                <select {...regSubject('facultyId')} className={inputClasses}>
                  <option value="">Unassigned</option>
                  {faculties.map((f: any) => <option key={f.id} value={f.id}>{f.firstName} {f.lastName} ({f.email})</option>)}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {editingSubject && (
                <button
                  type="button"
                  onClick={() => setEditingSubject(null)}
                  className="px-4 py-2 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={subjectMutation.isPending}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-purple-500/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {editingSubject ? <Pencil className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {editingSubject ? 'Update Subject' : 'Save Subject'}
              </button>
            </div>
          </form>

          {/* Subjects Table Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Subjects Catalog ({subjects.length})
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-5">Code</th>
                    <th className="py-3 px-5">Subject Name</th>
                    <th className="py-3 px-5 text-center">Sem / Credits</th>
                    <th className="py-3 px-5">Course</th>
                    <th className="py-3 px-5">Assigned Faculty</th>
                    <th className="py-3 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {subjects.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                        No subjects registered yet.
                      </td>
                    </tr>
                  ) : (
                    subjects.map((s: any) => (
                      <tr key={s.id} className="hover:bg-purple-50/30 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-5 font-mono">
                          <span className="bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 font-bold px-2 py-0.5 rounded-md">
                            {s.code}
                          </span>
                        </td>
                        <td className="py-3 px-5 font-bold text-slate-900 dark:text-white">{s.name}</td>
                        <td className="py-3 px-5 text-center">
                          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                            Sem {s.semester} • {s.credits} Cr
                          </span>
                        </td>
                        <td className="py-3 px-5 text-slate-700 dark:text-slate-300">{s.course?.name || '—'}</td>
                        <td className="py-3 px-5">
                          {s.faculty ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                              <Users className="w-3 h-3 text-indigo-500" />
                              {s.faculty.firstName} {s.faculty.lastName}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3 px-5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setEditingSubject(s)}
                              title="Edit Subject"
                              className="p-1.5 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/60 border border-purple-200 dark:border-purple-800 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete subject "${s.name}"?`)) {
                                  deleteSubjectMutation.mutate(s.id);
                                }
                              }}
                              title="Delete Subject"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
