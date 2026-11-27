import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { internshipApi } from '../../api/internshipApi';
import { Briefcase, Plus, CheckCircle, Clock, XCircle, Building2, Link as LinkIcon, Upload, Award } from 'lucide-react';
import { toast } from 'react-toastify';

export default function StudentInternships() {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    companyName: '',
    role: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    mentor: '',
    description: ''
  });
  const [file, setFile] = useState<File | null>(null);

  const { data: internshipsRes, refetch } = useQuery({
    queryKey: ['my-internships'],
    queryFn: () => internshipApi.getAll()
  });

  const internships = internshipsRes?.data || [];

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        if (value) data.append(key, value);
      });
      if (file) data.append('offerLetterFile', file);

      await internshipApi.create(data);
      toast.success('Internship logged successfully!');
      setShowModal(false);
      setFormData({ companyName: '', role: '', startDate: new Date().toISOString().split('T')[0], endDate: '', mentor: '', description: '' });
      setFile(null);
      refetch();
    } catch (error) {
      toast.error('Failed to log internship');
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      await internshipApi.updateStatus(id, { status: newStatus });
      toast.success(`Status updated to ${newStatus}`);
      refetch();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleCertificateUpload = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const certFile = e.target.files?.[0];
    if (!certFile) return;

    const data = new FormData();
    data.append('completionCertificateFile', certFile);
    data.append('status', 'COMPLETED'); // Mark as completed when uploading cert

    try {
      await internshipApi.uploadCompletion(id, data);
      toast.success('Completion Certificate uploaded successfully!');
      refetch();
    } catch (error) {
      toast.error('Failed to upload certificate');
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'APPLIED': return <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'SELECTED': return <CheckCircle className="w-5 h-5 text-amber-400" />;
      case 'ONGOING': return <Briefcase className="w-5 h-5 text-indigo-400" />;
      case 'COMPLETED': return <CheckCircle className="w-5 h-5 text-emerald-400" />;
      case 'REJECTED': return <XCircle className="w-5 h-5 text-rose-400" />;
      default: return <Clock className="w-5 h-5 text-slate-500 dark:text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'APPLIED': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'SELECTED': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'ONGOING': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'COMPLETED': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'REJECTED': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      default: return 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-50 dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-white/5 shadow-xl backdrop-blur-xl relative overflow-hidden">
         <div className="absolute top-[-50%] left-[-10%] w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] pointer-events-none"></div>
         <div>
           <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 tracking-tight">
             My Internships
           </h1>
           <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">Track your applications and ongoing internships.</p>
         </div>
         <button 
           onClick={() => setShowModal(true)}
           className="mt-4 md:mt-0 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all font-bold"
         >
           <Plus className="w-5 h-5" /> <span>Log Internship</span>
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {internships.length === 0 ? (
          <div className="lg:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-3xl p-12 text-center">
            <Briefcase className="w-16 h-16 text-slate-500 dark:text-slate-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-500 dark:text-slate-400">No Internships Logged</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Start by logging an internship application.</p>
          </div>
        ) : (
          internships.map((internship: any) => (
            <div key={internship.id} className="bg-white dark:bg-slate-900 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-3xl p-6 shadow-xl relative group hover:border-cyan-500/30 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-slate-100 dark:border-white/5">
                    <Building2 className="w-6 h-6 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white leading-tight">{internship.role}</h3>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{internship.companyName}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 text-xs font-bold rounded-full border flex items-center space-x-1 ${getStatusColor(internship.status)}`}>
                  {getStatusIcon(internship.status)}
                  <span>{internship.status}</span>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-white/5 flex justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Start</span>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{new Date(internship.startDate).toLocaleDateString()}</span>
                </div>
                {internship.mentor && (
                  <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-white/5 flex justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Mentor</span>
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{internship.mentor}</span>
                  </div>
                )}
                <div className="flex space-x-3">
                  {internship.offerLetterUrl && (
                    <a href={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${internship.offerLetterUrl}`} target="_blank" rel="noreferrer" className="flex-1 bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 py-2 rounded-xl text-xs font-bold flex items-center justify-center hover:bg-blue-500/20 transition-colors">
                      <LinkIcon className="w-3 h-3 mr-1" /> Offer Letter
                    </a>
                  )}
                  {internship.completionCertificateUrl && (
                    <a href={`${import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000'}${internship.completionCertificateUrl}`} target="_blank" rel="noreferrer" className="flex-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 py-2 rounded-xl text-xs font-bold flex items-center justify-center hover:bg-emerald-500/20 transition-colors">
                      <Award className="w-3 h-3 mr-1" /> Certificate
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-white/5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 block">Update Progress</label>
                <div className="flex flex-wrap gap-2">
                  {internship.status === 'APPLIED' && (
                    <>
                      <button onClick={() => handleStatusUpdate(internship.id, 'SELECTED')} className="px-3 py-1.5 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 rounded-lg text-xs font-semibold border border-amber-500/20 transition-colors">Mark Selected</button>
                      <button onClick={() => handleStatusUpdate(internship.id, 'REJECTED')} className="px-3 py-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-lg text-xs font-semibold border border-rose-500/20 transition-colors">Rejected</button>
                    </>
                  )}
                  {internship.status === 'SELECTED' && (
                    <button onClick={() => handleStatusUpdate(internship.id, 'ONGOING')} className="px-3 py-1.5 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg text-xs font-semibold border border-indigo-500/20 transition-colors">Start Internship</button>
                  )}
                  {internship.status === 'ONGOING' && !internship.completionCertificateUrl && (
                    <div className="relative overflow-hidden inline-block">
                      <button className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-lg text-xs font-semibold border border-emerald-500/20 transition-colors flex items-center">
                        <Upload className="w-3 h-3 mr-1" /> Complete & Upload Cert
                      </button>
                      <input 
                        type="file" 
                        onChange={(e) => handleCertificateUpload(internship.id, e)} 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        accept=".pdf,image/*" 
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-50 dark:bg-slate-800 rounded-3xl w-full max-w-lg border border-slate-200 dark:border-white/10 shadow-2xl animate-fade-in-up max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-100 dark:border-white/5 flex justify-between items-center bg-white dark:bg-slate-900 rounded-t-3xl sticky top-0 z-10">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center"><Briefcase className="w-5 h-5 mr-2 text-cyan-400"/> Log Internship</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-white">&times;</button>
            </div>
            
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Company Name</label>
                <input type="text" value={formData.companyName} onChange={(e) => setFormData({...formData, companyName: e.target.value})} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500/50" required placeholder="e.g. Google" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Role / Title</label>
                <input type="text" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500/50" required placeholder="e.g. Software Engineering Intern" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Start Date</label>
                  <input type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500/50" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">End Date (Optional)</label>
                  <input type="date" value={formData.endDate} onChange={(e) => setFormData({...formData, endDate: e.target.value})} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500/50" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Mentor Name (Optional)</label>
                <input type="text" value={formData.mentor} onChange={(e) => setFormData({...formData, mentor: e.target.value})} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500/50" placeholder="e.g. John Doe" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Description (Optional)</label>
                <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-slate-800 dark:text-white focus:ring-2 focus:ring-cyan-500/50 min-h-[80px]" placeholder="Briefly describe the internship..."></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-1.5">Offer Letter (PDF/Image)</label>
                <input 
                  type="file" 
                  onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} 
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-cyan-500/10 file:text-cyan-400 hover:file:bg-cyan-500/20" 
                  accept=".pdf,image/*" 
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-white/5 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-white dark:bg-slate-900 transition-colors font-medium">Cancel</button>
                <button type="submit" className="bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-2.5 rounded-xl hover:shadow-[0_0_15px_rgba(6,182,212,0.5)] transition-all font-semibold">Log Internship</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
