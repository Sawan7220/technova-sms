import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { taskApi } from '../../api/taskApi';
import { CheckSquare, Clock, AlertTriangle, CheckCircle, User, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

export default function StudentTasks() {
  const [activeTab, setActiveTab] = useState<'ALL' | 'PENDING' | 'IN_PROGRESS' | 'OVERDUE' | 'COMPLETED'>('ALL');
  const [updateModal, setUpdateModal] = useState<{isOpen: boolean; task: any}>({ isOpen: false, task: null });
  const [progress, setProgress] = useState(0);
  const [remarks, setRemarks] = useState('');

  const { data: tasksRes, refetch } = useQuery({
    queryKey: ['student-tasks'],
    queryFn: () => taskApi.getAll()
  });

  const handleUpdateProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateModal.task) return;

    try {
      await taskApi.updateStatus(updateModal.task.id, {
        completionPercentage: progress,
        remarks: remarks
      });
      toast.success('Task progress updated successfully!');
      setUpdateModal({ isOpen: false, task: null });
      refetch();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const openUpdateModal = (task: any) => {
    setUpdateModal({ isOpen: true, task });
    setProgress(task.completionPercentage || 0);
    setRemarks(task.remarks || '');
  };

  const tasks = tasksRes?.data?.data || tasksRes?.data || [];
  const taskList = Array.isArray(tasks) ? tasks : [];

  const filteredTasks = useMemo(() => {
    if (activeTab === 'ALL') return taskList;
    return taskList.filter((t: any) => t.status === activeTab);
  }, [taskList, activeTab]);

  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'HIGH': 
        return <span className="px-2 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded text-[10px] font-bold">HIGH</span>;
      case 'MEDIUM': 
        return <span className="px-2 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 rounded text-[10px] font-bold">MEDIUM</span>;
      case 'LOW': 
        return <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded text-[10px] font-bold">LOW</span>;
      default: 
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'COMPLETED': 
        return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400"/> Completed</span>;
      case 'IN_PROGRESS': 
        return <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><Clock className="w-3 h-3 text-blue-600 dark:text-blue-400"/> In Progress</span>;
      case 'OVERDUE': 
        return <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400"/> Overdue</span>;
      default: 
        return <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><Clock className="w-3 h-3 text-slate-500"/> Pending</span>;
    }
  };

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
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Tasks</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg border border-blue-200/60 dark:border-blue-800/60">
              <CheckSquare className="w-5 h-5" />
            </div>
            Assigned Tasks & Deliverables
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your individual project milestones, update completion percentage, and submit remarks.
          </p>
        </div>

        <div>
          <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
            Total Tasks: <strong className="text-slate-900 dark:text-white font-bold">{taskList.length}</strong>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {(['ALL', 'PENDING', 'IN_PROGRESS', 'OVERDUE', 'COMPLETED'] as const).map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === tab 
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' 
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
            }`}
          >
            {tab.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTasks.map((task: any) => (
          <div 
            key={task.id} 
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-3">
                {getStatusBadge(task.status)}
                {getPriorityBadge(task.priority)}
              </div>
              
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1.5 leading-snug">
                {task.title}
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed">
                {task.description}
              </p>
              
              <div className="bg-slate-50/70 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2 mb-5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                    <User className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Assigned By
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {task.assignedBy?.facultyProfile?.firstName ? `${task.assignedBy.facultyProfile.firstName} ${task.assignedBy.facultyProfile.lastName}` : (task.assignedBy?.email || 'Faculty')}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Due Date</span>
                  <span className={`font-mono font-bold ${task.status === 'OVERDUE' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
                    {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex justify-between items-center mb-1.5 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                    Completion Progress
                  </span>
                  <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
                    {task.completionPercentage || 0}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      task.status === 'OVERDUE' && (task.completionPercentage || 0) < 100 
                        ? 'bg-rose-500' 
                        : 'bg-blue-600'
                    }`} 
                    style={{ width: `${task.completionPercentage || 0}%` }}
                  ></div>
                </div>
              </div>
              
              <button 
                onClick={() => openUpdateModal(task)}
                className="w-full bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700/60 text-slate-800 dark:text-slate-200 px-4 py-2 rounded-xl font-bold text-xs border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Update Progress & Remarks</span>
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {filteredTasks.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <CheckCircle className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Tasks in this Category</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            You're all caught up with your academic deliverables.
          </p>
        </div>
      )}

      {/* Update Progress Modal */}
      {updateModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/80 dark:bg-slate-800/70 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Update Task Deliverable Progress
              </h2>
              <button 
                onClick={() => setUpdateModal({ isOpen: false, task: null })} 
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleUpdateProgress} className="space-y-5">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">{updateModal.task.title}</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Due Date: {new Date(updateModal.task.dueDate).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2 text-xs">
                    <label className="font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Completion Percentage
                    </label>
                    <span className="font-mono font-black text-blue-600 dark:text-blue-400 text-lg">
                      {progress}%
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    step="5"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-[11px] font-semibold text-slate-400 mt-1.5">
                    <span>0% (Started)</span>
                    <span>50% (In Progress)</span>
                    <span>100% (Completed)</span>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
                    Progress Remarks & Evidence Notes
                  </label>
                  <textarea 
                    value={remarks} 
                    onChange={e => setRemarks(e.target.value)} 
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 min-h-[90px] placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                    placeholder="e.g. Completed initial module, reviewing integration..."
                  ></textarea>
                </div>
                
                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    type="button" 
                    onClick={() => setUpdateModal({ isOpen: false, task: null })} 
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
                  >
                    Save Progress
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
