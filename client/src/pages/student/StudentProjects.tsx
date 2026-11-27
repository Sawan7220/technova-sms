import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { projectApi } from '../../api/projectApi';
import { facultyApi } from '../../api/facultyApi';
import { FolderGit2, Code, Plus, CheckCircle, Clock, AlertTriangle, Users, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

export default function StudentProjects() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'PAST'>('ACTIVE');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Web Development',
    techStack: '',
    mentorId: '',
    startDate: '',
    githubUrl: '',
    liveUrl: '',
  });

  const { data: projectsRes, refetch } = useQuery({
    queryKey: ['student-projects'],
    queryFn: () => projectApi.getAll()
  });

  const { data: facultyRes } = useQuery({
    queryKey: ['faculty-list'],
    queryFn: () => facultyApi.getAll({})
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        techStack: formData.techStack.split(',').map(t => t.trim()).filter(t => t),
      };
      await projectApi.create(payload);
      toast.success('Project initiated successfully!');
      setShowCreateModal(false);
      setFormData({ title: '', description: '', category: 'Web Development', techStack: '', mentorId: '', startDate: '', githubUrl: '', liveUrl: '' });
      refetch();
    } catch (error) {
      toast.error('Failed to create project');
    }
  };

  const projects = projectsRes?.data || [];
  const facultyList = facultyRes?.data?.faculty || [];

  const filteredProjects = useMemo(() => {
    return projects.filter((p: any) => 
      activeTab === 'ACTIVE' 
        ? ['PLANNING', 'IN_PROGRESS'].includes(p.status)
        : ['COMPLETED', 'ON_HOLD'].includes(p.status)
    );
  }, [projects, activeTab]);

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'COMPLETED': 
        return <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[10px] font-bold flex items-center gap-1"><CheckCircle className="w-3 h-3 text-emerald-600 dark:text-emerald-400"/> Completed</span>;
      case 'IN_PROGRESS': 
        return <span className="px-2.5 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-full text-[10px] font-bold flex items-center gap-1"><Clock className="w-3 h-3 text-blue-600 dark:text-blue-400"/> In Progress</span>;
      case 'ON_HOLD': 
        return <span className="px-2.5 py-0.5 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 rounded-full text-[10px] font-bold flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400"/> On Hold</span>;
      default: 
        return <span className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-full text-[10px] font-bold flex items-center gap-1"><Clock className="w-3 h-3 text-slate-500"/> Planning</span>;
    }
  };

  const calculateProgress = (milestones: any[]) => {
    if (!milestones || milestones.length === 0) return 0;
    const completed = milestones.filter(m => m.status === 'COMPLETED').length;
    return Math.round((completed / milestones.length) * 100);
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
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Projects</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-lg border border-indigo-200/60 dark:border-indigo-800/60">
              <FolderGit2 className="w-5 h-5" />
            </div>
            Academic & Capstone Projects
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Document semester group projects, track mentor milestone evaluations, and showcase source code.
          </p>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 font-bold text-xs shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" /> <span>Initiate Project</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('ACTIVE')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'ACTIVE' 
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' 
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
          }`}
        >
          Active Projects ({projects.filter((p: any) => ['PLANNING', 'IN_PROGRESS'].includes(p.status)).length})
        </button>
        <button
          onClick={() => setActiveTab('PAST')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'PAST' 
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20' 
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
          }`}
        >
          Completed / Archived ({projects.filter((p: any) => ['COMPLETED', 'ON_HOLD'].includes(p.status)).length})
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProjects.map((project: any) => {
          const progress = calculateProgress(project.milestones);
          return (
            <div 
              key={project.id} 
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs hover:border-blue-400 dark:hover:border-blue-500 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-2">
                    {getStatusBadge(project.status)}
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                      {project.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {project.githubUrl && (
                      <a 
                        href={project.githubUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        title="Repository URL"
                        className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
                      >
                        <Code className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {project.liveUrl && (
                      <a 
                        href={project.liveUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        title="Live Demo"
                        className="p-1.5 bg-blue-50 dark:bg-blue-950/40 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
                
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-1.5 leading-snug">
                  {project.title}
                </h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mb-4 line-clamp-2 leading-relaxed">
                  {project.description}
                </p>
                
                {/* Tech Stack Pills */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(project.techStack || []).map((tech: string, i: number) => (
                    <span 
                      key={i} 
                      className="px-2.5 py-0.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1"
                    >
                      <Code className="w-3 h-3 text-indigo-600 dark:text-indigo-400" /> {tech}
                    </span>
                  ))}
                </div>

                {/* Team & Mentor Box */}
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="bg-slate-50/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium block text-[11px]">Collaborators</span>
                    <div className="flex items-center gap-1.5 mt-0.5 font-bold text-slate-900 dark:text-white">
                      <Users className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> 
                      <span>{project.members?.length || 1} Members</span>
                    </div>
                  </div>

                  <div className="bg-slate-50/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-medium block text-[11px]">Faculty Mentor</span>
                    <div className="flex items-center gap-1.5 mt-0.5 font-bold text-slate-900 dark:text-white truncate" title={project.mentor ? `${project.mentor.firstName} ${project.mentor.lastName}` : 'Unassigned'}>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> 
                      <span className="truncate">{project.mentor ? `${project.mentor.firstName} ${project.mentor.lastName}` : 'Unassigned'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Progress Footer */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center mb-1 text-xs font-semibold">
                  <span className="text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                    Milestone Completion
                  </span>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400">{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div 
                    className="h-2 rounded-full bg-blue-600 transition-all duration-700" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProjects.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center shadow-xs">
          <FolderGit2 className="w-14 h-14 text-indigo-500 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No Projects in this Section</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Click "Initiate Project" above to register your capstone or laboratory project.
          </p>
        </div>
      )}

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/80 dark:bg-slate-800/70 rounded-t-2xl">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Register New Student Project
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
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Project Title *
                  </label>
                  <input 
                    type="text" 
                    value={formData.title} 
                    onChange={e => setFormData({ ...formData, title: e.target.value })} 
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500" 
                    placeholder="e.g. Distributed Cloud File Storage" 
                    required 
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Description & Objectives *
                  </label>
                  <textarea 
                    rows={3} 
                    value={formData.description} 
                    onChange={e => setFormData({ ...formData, description: e.target.value })} 
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                    placeholder="Detail the scope and architecture of the project..." 
                    required 
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Domain Category
                    </label>
                    <select 
                      value={formData.category} 
                      onChange={e => setFormData({ ...formData, category: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
                    >
                      <option value="Web Development" className="dark:bg-slate-800">Web Development</option>
                      <option value="Machine Learning / AI" className="dark:bg-slate-800">Machine Learning / AI</option>
                      <option value="Mobile Application" className="dark:bg-slate-800">Mobile Application</option>
                      <option value="Cloud & DevOps" className="dark:bg-slate-800">Cloud & DevOps</option>
                      <option value="IoT & Embedded" className="dark:bg-slate-800">IoT & Embedded</option>
                      <option value="Cybersecurity" className="dark:bg-slate-800">Cybersecurity</option>
                      <option value="Research & Thesis" className="dark:bg-slate-800">Research & Thesis</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Faculty Mentor
                    </label>
                    <select 
                      value={formData.mentorId} 
                      onChange={e => setFormData({ ...formData, mentorId: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500"
                    >
                      <option value="" className="dark:bg-slate-800">-- Choose Faculty Mentor --</option>
                      {facultyList.map((f: any) => (
                        <option key={f.id} value={f.id} className="dark:bg-slate-800">
                          {f.firstName} {f.lastName} ({f.department?.name || 'Faculty'})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                    Tech Stack (Comma-separated)
                  </label>
                  <input 
                    type="text" 
                    value={formData.techStack} 
                    onChange={e => setFormData({ ...formData, techStack: e.target.value })} 
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                    placeholder="e.g. React, Node.js, PostgreSQL, Docker" 
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      GitHub Repository URL
                    </label>
                    <input 
                      type="url" 
                      value={formData.githubUrl} 
                      onChange={e => setFormData({ ...formData, githubUrl: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                      placeholder="https://github.com/..." 
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1">
                      Live Deployment URL
                    </label>
                    <input 
                      type="url" 
                      value={formData.liveUrl} 
                      onChange={e => setFormData({ ...formData, liveUrl: e.target.value })} 
                      className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                      placeholder="https://..." 
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button 
                    type="button" 
                    onClick={() => setShowCreateModal(false)} 
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
                  >
                    Register Project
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
