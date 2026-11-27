import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { internshipApi } from '../../api/internshipApi';
import { Briefcase, Building2, Search, CheckCircle, Clock, XCircle, Award, FileText } from 'lucide-react';

const avatarColors = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
];

export default function AdminInternships() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const { data: internshipsRes } = useQuery({
    queryKey: ['all-internships'],
    queryFn: () => internshipApi.getAll()
  });

  const internships = internshipsRes?.data || [];

  const filteredInternships = internships.filter((intern: any) => {
    const studentName = `${intern.student?.firstName || ''} ${intern.student?.lastName || ''}`.toLowerCase();
    const company = (intern.companyName || '').toLowerCase();
    const roll = (intern.student?.rollNumber || intern.student?.studentId || '').toLowerCase();
    const query = searchTerm.toLowerCase();
    const matchesSearch = studentName.includes(query) || company.includes(query) || roll.includes(query);
    const matchesStatus = filterStatus === 'ALL' || intern.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'APPLIED': return <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><Clock className="w-3 h-3"/> Applied</span>;
      case 'SELECTED': return <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3"/> Selected</span>;
      case 'ONGOING': return <span className="px-2.5 py-0.5 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><Briefcase className="w-3 h-3"/> Ongoing</span>;
      case 'COMPLETED': return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3"/> Completed</span>;
      case 'REJECTED': return <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><XCircle className="w-3 h-3"/> Rejected</span>;
      default: return <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold w-fit">{status}</span>;
    }
  };

  const getBaseUrl = () => {
    return import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/60 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </div>
            Internship & Placement Monitoring
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track student industrial training programs, corporate placements, and verification documents.
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Controls Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by student name, roll number, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>
          <div className="sm:w-56">
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="SELECTED">Selected</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-x-auto min-h-[350px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-800/60">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Company & Designation</th>
                <th className="py-3 px-4">Duration & Period</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Verification Files</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredInternships.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 dark:text-slate-500 italic">
                    No internship records matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredInternships.map((intern: any, index: number) => (
                  <tr key={intern.id} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl ${avatarColors[index % avatarColors.length]} text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0`}>
                          {intern.student?.firstName?.[0]}{intern.student?.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">
                            {intern.student?.firstName} {intern.student?.lastName}
                          </p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500">
                            {intern.student?.studentId || intern.student?.rollNumber || 'ID N/A'} • {intern.student?.department?.code || intern.student?.department?.name || 'Dept'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
                        <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span>{intern.companyName}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 ml-5 font-medium">{intern.role}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {intern.startDate ? new Date(intern.startDate).toLocaleDateString() : '—'}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        to {intern.endDate ? new Date(intern.endDate).toLocaleDateString() : 'Ongoing'}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      {getStatusBadge(intern.status)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {intern.offerLetterUrl && (
                          <a 
                            href={`${getBaseUrl()}${intern.offerLetterUrl}`} 
                            target="_blank" 
                            rel="noreferrer" 
                            title="View Offer Letter" 
                            className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 rounded-lg border border-blue-200 dark:border-blue-800/60 text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <FileText className="w-3 h-3" />
                            Offer Letter
                          </a>
                        )}
                        {intern.completionCertificateUrl && (
                          <a 
                            href={`${getBaseUrl()}${intern.completionCertificateUrl}`} 
                            target="_blank" 
                            rel="noreferrer" 
                            title="View Completion Certificate" 
                            className="px-2.5 py-1 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-400 rounded-lg border border-amber-200 dark:border-amber-800/60 text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <Award className="w-3 h-3" />
                            Certificate
                          </a>
                        )}
                        {!intern.offerLetterUrl && !intern.completionCertificateUrl && (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 italic">None attached</span>
                        )}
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
  );
}
