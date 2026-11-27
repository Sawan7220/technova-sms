import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { assignmentApi } from '../../api/assignmentApi';
import { BookOpen, Clock, Download, FileText, CheckCircle, XCircle, UploadCloud, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { API_URL } from '../../config';
import { Link } from 'react-router-dom';

export default function StudentAssignments() {
  const [activeTab, setActiveTab] = useState<'PENDING' | 'COMPLETED'>('PENDING');
  const [submitModal, setSubmitModal] = useState<{ isOpen: boolean; assignment: any }>({ isOpen: false, assignment: null });
  const [file, setFile] = useState<File | null>(null);

  const { data, refetch } = useQuery({
    queryKey: ['student-assignments'],
    queryFn: () => assignmentApi.getAll()
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitModal.assignment || !file) return;

    try {
      const formData = new FormData();
      formData.append('submission', file);
      
      await assignmentApi.submit(submitModal.assignment.id, formData);
      toast.success('Assignment submitted successfully!');
      setSubmitModal({ isOpen: false, assignment: null });
      setFile(null);
      refetch();
    } catch (error) {
      toast.error('Failed to submit assignment');
    }
  };

  const assignments = data?.data || [];
  
  const pendingAssignments = assignments.filter((a: any) => {
    const sub = a.submissions?.[0];
    return !sub || sub.status === 'PENDING';
  });

  const completedAssignments = assignments.filter((a: any) => {
    const sub = a.submissions?.[0];
    return sub && sub.status !== 'PENDING';
  });

  const displayList = activeTab === 'PENDING' ? pendingAssignments : completedAssignments;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link to="/student" className="text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              Student Portal
            </Link>
            <span className="text-slate-400">/</span>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Assignments</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 rounded-lg border border-purple-200/60 dark:border-purple-800/60">
              <BookOpen className="w-5 h-5" />
            </div>
            Coursework & Assignments
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Submit coursework, track instructor evaluations, and download lecture study material.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
            Total Coursework: <strong className="text-slate-900 dark:text-white font-bold">{assignments.length}</strong>
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button 
          onClick={() => setActiveTab('PENDING')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'PENDING' 
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' 
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
          }`}
        >
          Pending / Due ({pendingAssignments.length})
        </button>
        <button 
          onClick={() => setActiveTab('COMPLETED')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'COMPLETED' 
              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/20' 
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
          }`}
        >
          Completed / Evaluated ({completedAssignments.length})
        </button>
      </div>

      {/* Grid of Assignments */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayList.map((assignment: any) => {
          const submission = assignment.submissions?.[0];
          const isLate = !submission && new Date() > new Date(assignment.deadline);
          
          return (
            <div 
              key={assignment.id} 
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 border border-purple-200/60 dark:border-purple-800/60">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  
                  {/* Status Badges with accessible colors */}
                  {submission?.status === 'EVALUATED' ? (
                    <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> Evaluated
                    </span>
                  ) : submission?.status === 'LATE' ? (
                    <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Submitted Late
                    </span>
                  ) : submission?.status === 'SUBMITTED' ? (
                    <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400" /> Submitted
                    </span>
                  ) : isLate ? (
                    <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <XCircle className="w-3 h-3 text-rose-600 dark:text-rose-400" /> Overdue
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" /> Pending
                    </span>
                  )}
                </div>
                
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1.5 leading-snug">
                  {assignment.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed">
                  {assignment.description}
                </p>
                
                {/* Details Box */}
                <div className="space-y-2 mb-6 bg-slate-50/70 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Subject</span>
                    <span className="text-slate-900 dark:text-white font-bold">{assignment.subject?.name || 'Core'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Deadline</span>
                    <span className={`font-mono font-bold ${isLate ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                      {new Date(assignment.deadline).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Max Marks</span>
                    <span className="text-slate-900 dark:text-white font-bold">{assignment.maxMarks}</span>
                  </div>
                  
                  {submission?.status === 'EVALUATED' && (
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                      <div className="flex justify-between items-center">
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold">Marks Scored</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-black text-sm">
                          {submission.marks} / {assignment.maxMarks}
                        </span>
                      </div>
                      {submission.feedback && (
                        <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                          <strong>Teacher Feedback:</strong> {submission.feedback}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {assignment.attachmentUrl && (
                  <a 
                    href={`${API_URL}${assignment.attachmentUrl}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> <span>Material</span>
                  </a>
                )}
                {(!submission || submission.status === 'PENDING') && (
                  <button 
                    onClick={() => setSubmitModal({ isOpen: true, assignment })}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-xl flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/20 text-xs font-bold transition-all cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" /> <span>Submit Work</span>
                  </button>
                )}
                {submission?.fileUrl && (
                  <a 
                    href={`${API_URL}${submission.fileUrl}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex-1 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 py-2 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold border border-blue-200 dark:border-blue-800/60 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5" /> <span>My File</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      {displayList.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">You're All Caught Up!</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            No {activeTab.toLowerCase()} assignments found in your semester directory.
          </p>
        </div>
      )}

      {/* Submit Assignment Modal */}
      {submitModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/80 dark:bg-slate-800/70">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <UploadCloud className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Submit Assignment Solution
              </h2>
              <button 
                onClick={() => setSubmitModal({ isOpen: false, assignment: null })} 
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">{submitModal.assignment.title}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Deadline: {new Date(submitModal.assignment.deadline).toLocaleString()}
                </p>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Upload Assignment File (PDF, DOCX, ZIP)
                </label>
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors bg-slate-50/50 dark:bg-slate-800/30 relative">
                  <input 
                    type="file" 
                    onChange={e => setFile(e.target.files?.[0] || null)} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    required
                  />
                  <UploadCloud className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                  <p className="text-slate-800 dark:text-slate-200 text-xs font-bold">
                    {file ? file.name : 'Click or drag file to upload'}
                  </p>
                  <p className="text-slate-400 text-[11px] mt-1">Maximum allowed size: 10MB</p>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button 
                  type="button" 
                  onClick={() => setSubmitModal({ isOpen: false, assignment: null })} 
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
                >
                  Confirm Submission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
