import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { taskApi } from '../../api/taskApi';
import { studentApi } from '../../api/studentApi';
import { CheckSquare, Clock, AlertTriangle, Plus, CheckCircle, Search, User, X } from 'lucide-react';
import { toast } from 'react-toastify';

export default function Tasks() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedToId: '',
    priority: 'MEDIUM',
    startDate: '',
    dueDate: '',
  });

  const { data: tasksRes, refetch } = useQuery({
    queryKey: ['admin-tasks'],
    queryFn: () => taskApi.getAll()
  });

  const { data: studentsRes } = useQuery({
    queryKey: ['students-list'],
    queryFn: () => studentApi.getAll({ limit: 1000 })
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await taskApi.create(formData);
      toast.success('Task created and assigned successfully');
      setShowCreateModal(false);
      setFormData({ title: '', description: '', assignedToId: '', priority: 'MEDIUM', startDate: '', dueDate: '' });
      refetch();
    } catch (error) {
      toast.error('Failed to create task');
    }
  };

  const tasks = tasksRes?.data?.data || [];
  const students = studentsRes?.data?.students || [];

  const filteredTasks = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return tasks.filter((t: any) => {
      const titleMatch = (t?.title || '').toLowerCase().includes(term);
      const firstMatch = (t?.assignedTo?.studentProfile?.firstName || '').toLowerCase().includes(term);
      const lastMatch = (t?.assignedTo?.studentProfile?.lastName || '').toLowerCase().includes(term);
      const matchesSearch = titleMatch || firstMatch || lastMatch;
      const matchesStatus = statusFilter ? t?.status === statusFilter : true;
      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchTerm, statusFilter]);

  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'HIGH': return <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-full text-[10px] font-bold">HIGH</span>;
      case 'MEDIUM': return <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full text-[10px] font-bold">MEDIUM</span>;
      case 'LOW': return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold">LOW</span>;
      default: return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'COMPLETED': return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><CheckCircle className="w-3 h-3"/> Completed</span>;
      case 'IN_PROGRESS': return <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><Clock className="w-3 h-3"/> In Progress</span>;
      case 'OVERDUE': return <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><AlertTriangle className="w-3 h-3"/> Overdue</span>;
      default: return <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><CheckSquare className="w-3 h-3"/> Pending</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-lg">
              <CheckSquare className="w-5 h-5" />
            </div>
            Task Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Assign, delegate, and monitor actionable tasks for students and interns.</p>
        </div>
        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> <span>Assign New Task</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex-1 min-w-[220px] relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search tasks by title, description, or student name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
        <div className="w-full sm:w-48">
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTasks.map((task: any) => (
          <div 
            key={task.id} 
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                {getStatusBadge(task.status)}
                {getPriorityBadge(task.priority)}
              </div>
              
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">{task.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-3 leading-relaxed">{task.description}</p>
              
              <div className="bg-slate-50/80 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 mb-4 text-xs">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <span>{task.assignedTo?.studentProfile?.firstName} {task.assignedTo?.studentProfile?.lastName || task.assignedTo?.email || 'Unassigned'}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700">
                  <span>Start: {task.startDate ? new Date(task.startDate).toLocaleDateString() : '—'}</span>
                  <span className={task.status === 'OVERDUE' ? 'text-rose-600 dark:text-rose-400 font-bold' : 'font-medium text-slate-700 dark:text-slate-300'}>
                    Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '—'}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 mt-auto">
              <div className="flex justify-between items-center mb-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                <span>PROGRESS</span>
                <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">{task.completionPercentage || 0}%</span>
              </div>
              <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 rounded-full transition-all" 
                  style={{ width: `${task.completionPercentage || 0}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {filteredTasks.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <div className="w-12 h-12 bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <CheckSquare className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">No Tasks Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mb-4">
            No student tasks match the current search filters or criteria.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shadow-sm shadow-blue-500/20 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Assign New Task
          </button>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/80 dark:bg-slate-800/60 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                Assign New Task
              </h2>
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="overflow-y-auto p-6">
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">Task Title *</label>
                  <input 
                    type="text" 
                    value={formData.title} 
                    onChange={e => setFormData({ ...formData, title: e.target.value })} 
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                    placeholder="e.g. Complete Database Schema Review"
                    required 
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">Description</label>
                  <textarea 
                    value={formData.description} 
                    onChange={e => setFormData({ ...formData, description: e.target.value })} 
                    rows={3} 
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                    placeholder="Actionable steps, acceptance criteria..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">Assign to Student *</label>
                    <select 
                      value={formData.assignedToId} 
                      onChange={e => setFormData({ ...formData, assignedToId: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
                      required
                    >
                      <option value="">Select Student</option>
                      {students.map((s: any) => (
                        <option key={s.id} value={s.userId}>
                          {s.firstName} {s.lastName} ({s.studentId})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">Priority</label>
                    <select 
                      value={formData.priority} 
                      onChange={e => setFormData({ ...formData, priority: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">Start Date</label>
                    <input 
                      type="date" 
                      value={formData.startDate} 
                      onChange={e => setFormData({ ...formData, startDate: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500" 
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">Due Date</label>
                    <input 
                      type="date" 
                      value={formData.dueDate} 
                      onChange={e => setFormData({ ...formData, dueDate: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500" 
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    type="button" 
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
                  >
                    Assign Task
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
