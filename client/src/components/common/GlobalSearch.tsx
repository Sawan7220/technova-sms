import { useState, useRef, useEffect } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { searchApi } from '../../api/searchApi';
import { useDebounce } from '../../hooks/useDebounce';

export default function GlobalSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (debouncedQuery.trim().length > 1) {
      fetchResults(debouncedQuery);
    } else {
      setResults(null);
      setIsOpen(false);
    }
  }, [debouncedQuery]);

  const fetchResults = async (q: string) => {
    setLoading(true);
    setIsOpen(true);
    try {
      const res = await searchApi.globalSearch({ q, limit: 3 });
      setResults(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query.trim()) {
      setIsOpen(false);
      navigate(`/admin/search?q=${encodeURIComponent(query)}`);
      setQuery('');
    }
  };

  const handleSeeAll = () => {
    setIsOpen(false);
    navigate(`/admin/search?q=${encodeURIComponent(query)}`);
    setQuery('');
  };

  return (
    <div className="relative flex-1 max-w-md" ref={containerRef}>
      <div className="relative group">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-600 dark:group-focus-within:text-slate-200 transition-colors pointer-events-none" />
        <input 
          type="text" 
          placeholder="Search students, projects, records..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (results) setIsOpen(true);
          }}
          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-12 py-1.5 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-slate-400 shadow-xs"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center space-x-1">
          {loading ? (
            <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />
          ) : (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-400 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded shadow-2xs">
              ⌘K
            </kbd>
          )}
        </div>
      </div>

      {isOpen && results && (
        <div className="absolute top-full mt-1.5 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden z-50 divide-y divide-slate-100 dark:divide-slate-800 animate-in fade-in-50 duration-150">
          
          {/* Students */}
          {results.students?.length > 0 && (
            <div className="p-2">
              <h4 className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Students</h4>
              {results.students.map((student: any) => (
                <div key={student.id} className="flex items-center space-x-2.5 px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors" onClick={() => navigate(`/admin/students/${student.id}`)}>
                  <div className="h-7 w-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-semibold text-xs border border-slate-200 dark:border-slate-700">
                    {student.firstName[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{student.firstName} {student.lastName}</p>
                    <p className="text-xs text-slate-400">{student.rollNumber}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {results.projects?.length > 0 && (
            <div className="p-2">
              <h4 className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Projects</h4>
              {results.projects.map((project: any) => (
                <div key={project.id} className="px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors" onClick={() => navigate(`/admin/projects`)}>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{project.title}</p>
                  <p className="text-xs text-slate-400 truncate">{project.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Certificates */}
          {results.certificates?.length > 0 && (
            <div className="p-2">
              <h4 className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Certificates</h4>
              {results.certificates.map((cert: any) => (
                <div key={cert.id} className="px-2.5 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-lg cursor-pointer transition-colors" onClick={() => navigate(`/admin/certificates`)}>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{cert.certificateId}</p>
                  <p className="text-xs text-slate-400">{cert.type}</p>
                </div>
              ))}
            </div>
          )}

          {(!results.students?.length && !results.projects?.length && !results.certificates?.length && !results.academics?.courses?.length && !results.academics?.subjects?.length) ? (
            <div className="py-8 text-center text-sm text-slate-400">
              No results found for "{query}"
            </div>
          ) : (
            <div className="p-1.5 bg-slate-50 dark:bg-slate-900/80">
              <button 
                onClick={handleSeeAll}
                className="w-full py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-md transition-colors"
              >
                View all results for "{query}"
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
