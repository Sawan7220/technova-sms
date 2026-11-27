import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { assignmentApi } from '../../api/assignmentApi';
import { ArrowLeft, CheckCircle, Clock, Download, FileText, Search, XCircle, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { API_URL } from '../../config';

const avatarColors = [
  'bg-blue-600',
  'bg-indigo-600',
  'bg-purple-600',
  'bg-emerald-600',
  'bg-rose-600',
  'bg-amber-600',
];

export default function SubmissionsList() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');
  
  // Evaluation Modal State
  const [evalModal, setEvalModal] = useState<{ isOpen: boolean; submission: any }>({ isOpen: false, submission: null });
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['assignment-submissions', id],
    queryFn: () => assignmentApi.getSubmissions(id!),
    enabled: !!id
  });

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evalModal.submission) return;
    
    try {
      await assignmentApi.evaluate(evalModal.submission.id, {
        marks: parseInt(marks),
        feedback
      });
      toast.success('Evaluation saved successfully');
      setEvalModal({ isOpen: false, submission: null });
      refetch();
    } catch (error) {
      toast.error('Failed to save evaluation');
    }
  };

  const openEvalModal = (submission: any) => {
    setEvalModal({ isOpen: true, submission });
    setMarks(submission.marks?.toString() || '');
    setFeedback(submission.feedback || '');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'EVALUATED': 
        return <span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-max"><CheckCircle className="w-3 h-3"/> Evaluated</span>;
      case 'SUBMITTED': 
        return <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-max"><FileText className="w-3 h-3"/> Submitted</span>;
      case 'LATE': 
        return <span className="px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-max"><Clock className="w-3 h-3"/> Late</span>;
      default: 
        return <span className="px-2.5 py-0.5 bg-slate-100 text-slate-700 border border-slate-200 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-max"><XCircle className="w-3 h-3"/> Pending</span>;
    }
  };

  // Filter submissions by search
  const submissions = data?.data?.filter((sub: any) => {
    const fullName = `${sub.student.firstName} ${sub.student.lastName}`.toLowerCase();
    const email = sub.student.user.email.toLowerCase();
    const sId = sub.student.studentId.toLowerCase();
    const query = search.toLowerCase();
    return fullName.includes(query) || email.includes(query) || sId.includes(query);
  }) || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <button 
          onClick={() => navigate(-1)} 
          className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition-all shadow-xs cursor-pointer"
          title="Back to Assignments"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            Assignment Submissions & Grading
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Evaluate, annotate, and score student submissions.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Control Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="relative w-full sm:w-72">
            <input 
              type="text" 
              placeholder="Search by student name or ID..." 
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
          <div className="text-xs text-slate-600 font-semibold">
            Total Submissions: <strong className="text-slate-900 font-bold">{submissions.length}</strong>
          </div>
        </div>
        
        {/* Submissions Table */}
        <div className="overflow-x-auto min-h-[300px]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submission Date</th>
                <th className="py-3 px-4">Attachment</th>
                <th className="py-3 px-4 text-right">Evaluation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                    Loading student submissions...
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 italic">
                    No submissions found matching criteria.
                  </td>
                </tr>
              ) : (
                submissions.map((sub: any, index: number) => (
                  <tr key={sub.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`h-8 w-8 rounded-xl ${avatarColors[index % avatarColors.length]} flex items-center justify-center text-white font-bold text-xs uppercase shadow-xs shrink-0`}>
                          {sub.student.firstName?.[0]}{sub.student.lastName?.[0]}
                        </div>
                        <div>
                          <Link 
                            to={`${location.pathname.startsWith('/faculty') ? '/faculty' : '/admin'}/students/${sub.student.id}`} 
                            className="font-bold text-slate-900 hover:text-blue-600 flex items-center gap-1"
                          >
                            {sub.student.firstName} {sub.student.lastName}
                          </Link>
                          <p className="text-[11px] text-slate-400">{sub.student.studentId} • {sub.student.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(sub.status)}</td>
                    <td className="py-3 px-4 text-slate-600 font-medium">
                      {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4">
                      {sub.fileUrl ? (
                        <a 
                          href={`${API_URL}${sub.fileUrl}`} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="inline-flex items-center gap-1.5 text-blue-700 hover:bg-blue-100 bg-blue-50 px-3 py-1 rounded-xl border border-blue-200 text-xs font-bold transition-colors cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download File</span>
                        </a>
                      ) : (
                        <span className="text-slate-400 italic">No file attached</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {sub.status !== 'PENDING' && (
                        <button 
                          onClick={() => openEvalModal(sub)}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          {sub.status === 'EVALUATED' ? `Score: ${sub.marks} pts` : 'Grade Submission'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Evaluate Modal */}
      {evalModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl w-full max-w-md border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50/80">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Evaluate Submission</h2>
              <button 
                onClick={() => setEvalModal({ isOpen: false, submission: null })} 
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleEvaluate} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Marks Awarded (Max: {evalModal.submission?.assignment?.maxMarks || 100})
                </label>
                <input 
                  type="number" 
                  value={marks} 
                  onChange={e => setMarks(e.target.value)} 
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500" 
                  placeholder="e.g. 85" 
                  required 
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                  Instructor Feedback / Remarks
                </label>
                <textarea 
                  value={feedback} 
                  onChange={e => setFeedback(e.target.value)} 
                  rows={3} 
                  className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500" 
                  placeholder="Specific comments on logic, code cleanliness, or improvements..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setEvalModal({ isOpen: false, submission: null })}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
                >
                  Save Evaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
