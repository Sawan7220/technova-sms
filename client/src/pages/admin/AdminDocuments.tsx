import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { documentApi } from '../../api/documentApi';
import { Search, CheckCircle, Clock, XCircle, FileText, Download, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';

const avatarColors = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
];

export default function AdminDocuments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const { data: documentsRes, refetch } = useQuery({
    queryKey: ['all-documents'],
    queryFn: () => documentApi.getAll()
  });

  const documents = documentsRes?.data || [];

  const handleVerify = async (id: string, status: string) => {
    try {
      await documentApi.verify(id, status);
      toast.success(`Document marked as ${status}`);
      refetch();
    } catch (error) {
      toast.error('Failed to update verification status');
    }
  };

  const filteredDocuments = documents.filter((doc: any) => {
    const studentName = `${doc.student?.firstName || ''} ${doc.student?.lastName || ''}`.toLowerCase();
    const docName = (doc.name || '').toLowerCase();
    const roll = (doc.student?.rollNumber || doc.student?.studentId || '').toLowerCase();
    const query = searchTerm.toLowerCase();
    const matchesSearch = studentName.includes(query) || docName.includes(query) || roll.includes(query);
    const matchesStatus = filterStatus === 'ALL' || doc.verificationStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'PENDING': return <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><Clock className="w-3 h-3"/> Pending</span>;
      case 'VERIFIED': return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3"/> Verified</span>;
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
            <div className="p-1.5 bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 border border-violet-200 dark:border-violet-800/60 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            Document Verification & Compliance
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Audit, inspect, and approve official student certificates, transcripts, and KYC proofs.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Controls Bar */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search by student name, roll number, or document type..."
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
              <option value="ALL">All Verification Statuses</option>
              <option value="PENDING">Pending Review</option>
              <option value="VERIFIED">Verified & Approved</option>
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
                <th className="py-3 px-4">Document Details</th>
                <th className="py-3 px-4">Uploaded On</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Verification Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-slate-400 dark:text-slate-500 italic">
                    No documents found matching the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredDocuments.map((doc: any, index: number) => (
                  <tr key={doc.id} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl ${avatarColors[index % avatarColors.length]} text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0`}>
                          {doc.student?.firstName?.[0]}{doc.student?.lastName?.[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{doc.student?.firstName} {doc.student?.lastName}</p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">{doc.student?.studentId || doc.student?.rollNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1 rounded bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{doc.name}</p>
                          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">{doc.type}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">
                      {doc.uploadedAt ? new Date(doc.uploadedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getStatusBadge(doc.verificationStatus)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a 
                          href={`${getBaseUrl()}${doc.fileUrl}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          title="Download & View" 
                          className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 rounded-lg border border-blue-200 dark:border-blue-800/60 text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          View
                        </a>
                        
                        {doc.verificationStatus === 'PENDING' && (
                          <>
                            <button 
                              onClick={() => handleVerify(doc.id, 'VERIFIED')} 
                              title="Approve Document" 
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                            >
                              <CheckCircle className="w-3 h-3" />
                              Approve
                            </button>
                            <button 
                              onClick={() => handleVerify(doc.id, 'REJECTED')} 
                              title="Reject Document" 
                              className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                            >
                              <XCircle className="w-3 h-3" />
                              Reject
                            </button>
                          </>
                        )}
                        
                        {doc.verificationStatus === 'REJECTED' && (
                          <button 
                            onClick={() => handleVerify(doc.id, 'VERIFIED')} 
                            title="Re-verify" 
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                          >
                            <CheckCircle className="w-3 h-3" />
                            Approve
                          </button>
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
