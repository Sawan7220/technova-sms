import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { studentApi } from '../../api/studentApi';
import { academicApi } from '../../api/academicApi';
import { 
  Plus, Search, Trash2, 
  Download, FileText, ArrowUpDown, CheckCircle, XCircle, Users, ExternalLink
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-toastify';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const avatarColors = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
];

export default function StudentList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState('');
  
  // Filters
  const [departmentId, setDepartmentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [year, setYear] = useState('');
  const [semester, setSemester] = useState('');
  const [status, setStatus] = useState('');
  
  // Sorting
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Data Fetching
  const { data: departmentsRes } = useQuery({ 
    queryKey: ['departments'], 
    queryFn: academicApi.getDepartments 
  });
  
  const { data: coursesRes } = useQuery({ 
    queryKey: ['courses', departmentId], 
    queryFn: () => academicApi.getCourses(departmentId),
    enabled: !!departmentId
  });

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['students', page, limit, search, departmentId, courseId, year, semester, status, sortBy, sortOrder],
    queryFn: () => studentApi.getAll({ 
      page, limit, search, departmentId, courseId, 
      year: year ? parseInt(year) : undefined, 
      semester: semester ? parseInt(semester) : undefined,
      status, sortBy, sortOrder 
    })
  });

  // Action Handlers
  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete student "${name}"? This action cannot be undone.`)) {
      try {
        await studentApi.delete(id);
        toast.success('Student deleted successfully');
        refetch();
      } catch (error) {
        toast.error('Failed to delete student');
      }
    }
  };

  const handleToggleStatus = async (student: any) => {
    const newStatus = student.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (window.confirm(`Change status for ${student.firstName} ${student.lastName} to ${newStatus}?`)) {
      try {
        await studentApi.update(student.id, { status: newStatus });
        toast.success(`Student status updated to ${newStatus}`);
        refetch();
      } catch (error) {
        toast.error('Failed to update status');
      }
    }
  };

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // Export Utilities
  const exportCSV = async () => {
    try {
      const res = await studentApi.getAll({ limit: 10000, search, departmentId, courseId, year: year ? parseInt(year) : undefined, status });
      const students = res.data?.students || [];
      
      const headers = ['Student ID', 'Name', 'Email', 'Phone', 'Department', 'Course', 'Year', 'Status'];
      const rows = students.map((s: any) => [
        s.studentId,
        `${s.firstName} ${s.lastName}`,
        s.user?.email || '',
        s.phone || '',
        s.department?.code || '',
        s.course?.code || '',
        s.year || '',
        s.status || ''
      ]);

      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(','), ...rows.map((e: any[]) => e.map(x => `"${x}"`).join(','))].join('\n');
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `students_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('CSV Exported Successfully');
    } catch (e) {
      toast.error('Failed to export CSV');
    }
  };

  const exportPDF = async () => {
    try {
      const res = await studentApi.getAll({ limit: 10000, search, departmentId, courseId, year: year ? parseInt(year) : undefined, status });
      const students = res.data?.students || [];
      
      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text('NexusEdu Student Directory Report', 14, 15);
      
      const headers = [['Student ID', 'Name', 'Email', 'Department', 'Course', 'Status']];
      const tableData = students.map((s: any) => [
        s.studentId,
        `${s.firstName} ${s.lastName}`,
        s.user?.email || '',
        s.department?.code || '',
        s.course?.code || '',
        s.status || ''
      ]);
      
      autoTable(doc, {
        head: headers,
        body: tableData,
        startY: 20,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [37, 99, 235] }
      });
      
      doc.save(`students_export_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.success('PDF Exported Successfully');
    } catch (e) {
      toast.error('Failed to export PDF');
    }
  };

  const SortIcon = ({ field }: { field: string }) => {
    if (sortBy !== field) return <ArrowUpDown className="w-3.5 h-3.5 ml-1 opacity-30 group-hover:opacity-100 transition-opacity" />;
    return <ArrowUpDown className={`w-3.5 h-3.5 ml-1 text-blue-600 ${sortOrder === 'desc' ? 'rotate-180' : ''} transition-transform`} />;
  };

  const studentsList = data?.data?.students || [];
  const pagination = data?.data?.pagination;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            Students Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage student registrations, academic standing, enrollment records, and student profiles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportCSV}
            className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer hover:border-slate-300 dark:hover:border-slate-700"
          >
            <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>CSV</span>
          </button>
          <button
            onClick={exportPDF}
            className="bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 px-3 py-1.5 rounded-xl text-xs font-bold border border-rose-200 dark:border-rose-800 flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
          {user?.role !== 'FACULTY' && (
            <Link
              to="/admin/students/add"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm shadow-blue-500/20 ml-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Student</span>
            </Link>
          )}
        </div>
      </div>

      {/* Main Table Shell */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col">
        {/* Filters and Search Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <input 
                type="text" 
                placeholder="Search by name, email, or Student ID..." 
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-all"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
            
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select 
                value={departmentId} 
                onChange={(e) => { setDepartmentId(e.target.value); setCourseId(''); setPage(1); }}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
              >
                <option value="">All Departments</option>
                {departmentsRes?.data?.map((d: any) => (
                  <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                ))}
              </select>
              
              <select 
                value={courseId} 
                onChange={(e) => { setCourseId(e.target.value); setPage(1); }}
                disabled={!departmentId}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 disabled:opacity-50"
              >
                <option value="">All Courses</option>
                {coursesRes?.data?.map((c: any) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                ))}
              </select>
              
              <select 
                value={year} 
                onChange={(e) => { setYear(e.target.value); setPage(1); }}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
              >
                <option value="">All Years</option>
                {[1, 2, 3, 4].map(y => <option key={y} value={y}>Year {y}</option>)}
              </select>

              <select 
                value={semester} 
                onChange={(e) => { setSemester(e.target.value); setPage(1); }}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
              >
                <option value="">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
              
              <select 
                value={status} 
                onChange={(e) => { setStatus(e.target.value); setPage(1); }}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="GRADUATED">Graduated</option>
                <option value="SUSPENDED">Suspended</option>
              </select>
            </div>
          </div>
        </div>
        
        {/* Table Area */}
        <div className="overflow-x-auto min-h-[350px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 group" onClick={() => handleSort('firstName')}>
                  <div className="flex items-center">Student Info <SortIcon field="firstName" /></div>
                </th>
                <th className="py-3 px-4 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 group" onClick={() => handleSort('studentId')}>
                  <div className="flex items-center">Student ID <SortIcon field="studentId" /></div>
                </th>
                <th className="py-3 px-4">Program & Dept</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4 text-center cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 group" onClick={() => handleSort('year')}>
                  <div className="flex items-center justify-center">Year <SortIcon field="year" /></div>
                </th>
                <th className="py-3 px-4 text-center cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 group" onClick={() => handleSort('status')}>
                  <div className="flex items-center justify-center">Status <SortIcon field="status" /></div>
                </th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-medium">
                    Loading student records from database...
                  </td>
                </tr>
              ) : studentsList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400 font-medium italic">
                    No students found matching your criteria. Try adjusting the search filters.
                  </td>
                </tr>
              ) : (
                studentsList.map((student: any, index: number) => (
                  <tr key={student.id} className="hover:bg-blue-50/30 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {student.profilePhoto ? (
                          <img src={student.profilePhoto} alt="Profile" className="h-9 w-9 rounded-xl object-cover border border-slate-200 dark:border-slate-700" />
                        ) : (
                          <div className={`h-9 w-9 rounded-xl ${avatarColors[index % avatarColors.length]} flex items-center justify-center text-white font-bold text-xs uppercase shadow-xs`}>
                            {student.firstName?.[0]}{student.lastName?.[0]}
                          </div>
                        )}
                        <div>
                          <p 
                            className="font-bold text-slate-900 dark:text-white text-xs hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer flex items-center gap-1"
                            onClick={() => navigate(`${location.pathname.startsWith('/faculty') ? '/faculty' : '/admin'}/students/${student.id}`)}
                          >
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-[11px] text-slate-400">{student.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md">
                        {student.studentId}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-md text-[11px]">
                        {student.course?.code || '—'}
                      </span>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">{student.department?.name || '—'}</div>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      <div className="font-mono text-xs">{student.phone || '—'}</div>
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700 dark:text-slate-300">
                      Year {student.year || '1'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        student.status === 'ACTIVE'
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : student.status === 'INACTIVE' || student.status === 'SUSPENDED'
                          ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                          : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                      }`}>
                        {student.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`${location.pathname.startsWith('/faculty') ? '/faculty' : '/admin'}/students/${student.id}`)}
                          title="View Profile"
                          className="p-1.5 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                        {user?.role !== 'FACULTY' && (
                          <>
                            <button
                              onClick={() => handleToggleStatus(student)}
                              title={student.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                student.status === 'ACTIVE' 
                                  ? 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800' 
                                  : 'bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                              }`}
                            >
                              {student.status === 'ACTIVE' ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                            </button>
                            <button
                              onClick={() => handleDelete(student.id, `${student.firstName} ${student.lastName}`)}
                              title="Delete Student"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Section */}
        {pagination && (
          <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span>Show</span>
              <select 
                value={limit} 
                onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-0.5 text-xs text-slate-700 dark:text-slate-200 font-semibold focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>per page</span>
              <span className="text-slate-300 dark:text-slate-700 mx-1">|</span>
              <span>
                Total: <strong className="text-slate-900 dark:text-white font-bold">{pagination.total}</strong> students
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                Prev
              </button>
              
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (pagination.totalPages > 5) {
                    if (page > 3) pageNum = page - 3 + i;
                    if (page > pagination.totalPages - 2) pageNum = pagination.totalPages - 5 + i + 1;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        page === pageNum 
                          ? 'bg-blue-600 text-white shadow-xs' 
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button 
                disabled={page === pagination.totalPages || pagination.totalPages === 0}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg text-xs hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
