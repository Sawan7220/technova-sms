import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { projectApi } from '../../api/projectApi';
import { Briefcase, CheckCircle, Clock, AlertTriangle, Users, ShieldCheck, Search } from 'lucide-react';
import { toast } from 'react-toastify';

const techColors = [
  'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
];

export default function Projects() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const { data: projectsRes, refetch } = useQuery({
    queryKey: ['admin-projects'],
    queryFn: () => projectApi.getAll()
  });

  const projects = projectsRes?.data || [];

  const filteredProjects = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();
    return projects.filter((p: any) => {
      const titleMatch = (p.title || '').toLowerCase().includes(term);
      const mentorMatch = p.mentor ? `${p.mentor.firstName} ${p.mentor.lastName}`.toLowerCase().includes(term) : false;
      const matchesSearch = titleMatch || mentorMatch;
      const matchesStatus = statusFilter ? p.status === statusFilter : true;
      return matchesSearch && matchesStatus;
    });
  }, [projects, searchTerm, statusFilter]);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'COMPLETED': return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><CheckCircle className="w-3 h-3"/> Completed</span>;
      case 'IN_PROGRESS': return <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><Clock className="w-3 h-3"/> In Progress</span>;
      case 'ON_HOLD': return <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><AlertTriangle className="w-3 h-3"/> On Hold</span>;
      default: return <span className="px-2.5 py-0.5 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800 rounded-full text-[10px] font-bold flex items-center gap-1 w-max"><Briefcase className="w-3 h-3"/> Planning</span>;
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await projectApi.updateStatus(id, { status: newStatus });
      toast.success('Project status updated successfully');
      refetch();
    } catch (error) {
      toast.error('Failed to update project status');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-lg">
              <Briefcase className="w-5 h-5" />
            </div>
            Student Projects Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Track, review, and evaluate student capstones, team projects, and code repositories.</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex-1 min-w-[220px] relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search projects by title, category, or mentor name..." 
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
            <option value="PLANNING">Planning</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="ON_HOLD">On Hold</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.map((project: any) => (
          <div 
            key={project.id} 
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-sky-300 dark:hover:border-sky-700 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start mb-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                {getStatusBadge(project.status)}
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                  {project.category || 'Capstone'}
                </span>
              </div>
              
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">{project.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-3 leading-relaxed">{project.description}</p>
              
              {/* Tech Stack Pills */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {project.techStack?.map((tech: string, i: number) => (
                  <span key={i} className={`px-2 py-0.5 border rounded-md text-[10px] font-mono font-bold ${techColors[i % techColors.length]}`}>
                    {tech}
                  </span>
                ))}
              </div>

              {/* Members & Mentor Box */}
              <div className="bg-slate-50/80 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2 mb-4 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-slate-900 dark:text-white font-semibold">
                    <Users className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    <span>{project.members?.length || 0} Team Members</span>
                  </div>
                  {project.members && project.members.length > 0 && (
                    <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                      Lead: {project.members[0].student?.firstName} {project.members[0].student?.lastName}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700 text-[11px]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Mentor: <strong className="text-slate-900 dark:text-white">{project.mentor ? `${project.mentor.firstName} ${project.mentor.lastName}` : 'Unassigned'}</strong></span>
                </div>
              </div>
            </div>

            {/* Quick Status Control */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 mt-auto flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">Change Status:</span>
              <select
                value={project.status}
                onChange={(e) => handleUpdateStatus(project.id, e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="PLANNING">Planning</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="ON_HOLD">On Hold</option>
              </select>
            </div>
          </div>
        ))}
      </div>
      
      {filteredProjects.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <div className="w-12 h-12 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Briefcase className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">No Projects Found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            No projects registered or matching your current search filters.
          </p>
        </div>
      )}
    </div>
  );
}
