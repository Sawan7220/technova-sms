import { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/studentApi';
import { academicApi } from '../../api/academicApi';
import { toast } from 'react-toastify';
import { ArrowLeft, UserPlus, GraduationCap, Users } from 'lucide-react';

const inputClasses = "w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all";
const labelClasses = "block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1 ml-0.5";
const selectClasses = "w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 transition-all cursor-pointer";

export default function AddStudent() {
  const { register, handleSubmit, control, setValue } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // Watch departmentId to fetch corresponding courses
  const selectedDepartmentId = useWatch({
    control,
    name: 'departmentId',
  });

  const { data: departmentsRes } = useQuery({ 
    queryKey: ['departments'], 
    queryFn: academicApi.getDepartments 
  });

  const { data: coursesRes } = useQuery({ 
    queryKey: ['courses', selectedDepartmentId], 
    queryFn: () => academicApi.getCourses(selectedDepartmentId),
    enabled: !!selectedDepartmentId
  });

  // Reset courseId if department changes
  useEffect(() => {
    setValue('courseId', '');
  }, [selectedDepartmentId, setValue]);

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      const payload = {
        ...data,
        year: parseInt(data.year),
        semester: parseInt(data.semester),
        graduationYear: data.graduationYear ? parseInt(data.graduationYear) : undefined,
        guardianName: (data.fatherName || data.motherName) ? `Father: ${data.fatherName || 'N/A'}, Mother: ${data.motherName || 'N/A'}` : undefined,
      };
      delete payload.fatherName;
      delete payload.motherName;
      await studentApi.create(payload);
      toast.success('Student registered successfully');
      navigate('/admin/students');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create student');
    } finally {
      setIsLoading(false);
    }
  };

  const departments = departmentsRes?.data || [];
  const courses = coursesRes?.data || [];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <button
          onClick={() => navigate('/admin/students')}
          className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-all shadow-xs cursor-pointer"
          title="Back to Students"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <UserPlus className="w-5 h-5" />
            </div>
            Add New Student
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Register a new student enrollment into the institutional database.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Section 1: Personal Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-3 mb-5 border-b border-slate-100">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              1. Personal Details
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>First Name *</label>
              <input {...register('firstName')} className={inputClasses} placeholder="e.g. John" required />
            </div>
            <div>
              <label className={labelClasses}>Last Name *</label>
              <input {...register('lastName')} className={inputClasses} placeholder="e.g. Doe" required />
            </div>
            <div>
              <label className={labelClasses}>Email Address *</label>
              <input type="email" {...register('email')} className={inputClasses} placeholder="john.doe@example.com" required />
            </div>
            <div>
              <label className={labelClasses}>Phone Number *</label>
              <input {...register('phone')} className={inputClasses} placeholder="+91 98765 43210" required />
            </div>
            <div>
              <label className={labelClasses}>Gender *</label>
              <select {...register('gender')} className={selectClasses} required>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className={labelClasses}>Date of Birth *</label>
              <input type="date" {...register('dob')} className={inputClasses} required />
            </div>
            <div className="md:col-span-2">
              <label className={labelClasses}>Residential Address</label>
              <input {...register('address')} className={inputClasses} placeholder="House number, Street, City, State, PIN" />
            </div>
            <div className="md:col-span-2">
              <label className={labelClasses}>Profile Photo URL (Optional)</label>
              <input type="url" {...register('profilePhoto')} className={inputClasses} placeholder="https://example.com/avatar.jpg" />
            </div>
          </div>
        </div>

        {/* Section 2: Academic Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-3 mb-5 border-b border-slate-100">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <GraduationCap className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              2. Academic & Enrollment Details
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Student ID (Roll / Reg. No.) *</label>
              <input {...register('studentId')} className={inputClasses} placeholder="e.g. STU2026CSE01" required />
            </div>
            <div>
              <label className={labelClasses}>Admission Date *</label>
              <input type="date" {...register('admissionDate')} className={inputClasses} required />
            </div>
            <div>
              <label className={labelClasses}>Department *</label>
              <select {...register('departmentId')} className={selectClasses} required>
                <option value="">Select Department</option>
                {departments.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClasses}>Degree Course *</label>
              <select {...register('courseId')} className={selectClasses} required disabled={!selectedDepartmentId}>
                <option value="">{selectedDepartmentId ? 'Select Course' : 'Select Department First'}</option>
                {courses.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClasses}>Current Academic Year *</label>
              <input type="number" {...register('year')} className={inputClasses} min="1" max="6" placeholder="1" required />
            </div>
            <div>
              <label className={labelClasses}>Current Semester *</label>
              <input type="number" {...register('semester')} className={inputClasses} min="1" max="12" placeholder="1" required />
            </div>
            <div>
              <label className={labelClasses}>Section / Roll Number</label>
              <input {...register('rollNumber')} className={inputClasses} placeholder="e.g. Section-A, Roll 42" />
            </div>
            <div>
              <label className={labelClasses}>Expected Graduation Year</label>
              <input type="number" {...register('graduationYear')} className={inputClasses} placeholder="e.g. 2028" />
            </div>
          </div>
        </div>

        {/* Section 3: Guardian Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-3 mb-5 border-b border-slate-100">
            <div className="p-1.5 bg-purple-50 text-purple-600 rounded-lg">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              3. Parent / Guardian Details
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClasses}>Father's Name</label>
              <input {...register('fatherName')} className={inputClasses} placeholder="e.g. Robert Smith" />
            </div>
            <div>
              <label className={labelClasses}>Mother's Name</label>
              <input {...register('motherName')} className={inputClasses} placeholder="e.g. Alice Smith" />
            </div>
            <div>
              <label className={labelClasses}>Guardian Email</label>
              <input type="email" {...register('guardianEmail')} className={inputClasses} placeholder="guardian@example.com" />
            </div>
            <div>
              <label className={labelClasses}>Guardian Contact Phone</label>
              <input {...register('guardianPhone')} className={inputClasses} placeholder="+91 98765 00000" />
            </div>
            <div className="md:col-span-2">
              <label className={labelClasses}>Guardian Permanent Address</label>
              <input {...register('guardianAddress')} className={inputClasses} placeholder="Permanent residential address" />
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('/admin/students')}
            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? 'Saving Student Record...' : 'Complete Registration'}
          </button>
        </div>
      </form>
    </div>
  );
}
