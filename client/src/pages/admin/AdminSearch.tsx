import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, Loader2, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { searchApi } from '../../api/searchApi';

export default function AdminSearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const departmentId = searchParams.get('departmentId') || '';
  const courseId = searchParams.get('courseId') || '';
  const [year, setYear] = useState(searchParams.get('year') || '');
  const [semester, setSemester] = useState(searchParams.get('semester') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [startDate, setStartDate] = useState(searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(searchParams.get('endDate') || '');

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['globalSearch', query, page, departmentId, courseId, year, semester, status, startDate, endDate],
    queryFn: () => searchApi.globalSearch({ q: query, page, limit: 10, departmentId, courseId, year, semester, status, startDate, endDate })
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    updateParams({ q: query, page: 1, departmentId, courseId, year, semester, status, startDate, endDate });
  };

  const updateParams = (newParams: any) => {
    const params = new URLSearchParams();
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) params.append(key, value.toString());
    });
    setSearchParams(params);
  };

  const students = searchResults?.data?.students || [];
  const meta = searchResults?.data?.meta;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 dark:text-white tracking-tight">Advanced Search</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2">Find records across the entire system</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters Sidebar */}
        <div className="w-full lg:w-80 space-y-4">
          <div className="bg-white dark:bg-slate-900 backdrop-blur-xl border border-slate-200 dark:border-white/10 rounded-2xl p-6 shadow-xl">
            <h3 className="text-slate-800 dark:text-white font-bold mb-4 flex items-center">
              <Filter className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" /> Filters
            </h3>
            
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Search Query</label>
                <input 
                  type="text" 
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="Name, ID, Project..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Year</label>
                  <input 
                    type="number" min="1" max="5"
                    value={year} onChange={(e) => setYear(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Semester</label>
                  <input 
                    type="number" min="1" max="10"
                    value={semester} onChange={(e) => setSemester(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Status</label>
                <select 
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-colors"
                >
                  <option value="">All Statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="GRADUATED">Graduated</option>
                  <option value="SUSPENDED">Suspended</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Start Date</label>
                  <input 
                    type="date"
                    value={startDate} onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-2 py-2.5 text-sm text-slate-500 dark:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">End Date</label>
                  <input 
                    type="date"
                    value={endDate} onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-2 py-2.5 text-sm text-slate-500 dark:text-slate-400 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl transition-colors mt-2"
              >
                Apply Filters
              </button>
            </form>
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 space-y-4">
          {isLoading ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl p-12 flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-4" />
              <p className="text-slate-500 dark:text-slate-400">Searching records...</p>
            </div>
          ) : (
            <>
              {students.length > 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-xl">
                  <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
                    <h3 className="text-slate-800 dark:text-white font-bold flex items-center">
                      <Users className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" /> Student Records
                    </h3>
                    <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full text-xs font-bold">
                      {meta?.totalStudents} results
                    </span>
                  </div>
                  
                  <div className="divide-y divide-white/5">
                    {students.map((student: any) => (
                      <div key={student.id} className="p-6 flex items-center justify-between hover:bg-slate-100 dark:hover:bg-white/5 transition-colors cursor-pointer" onClick={() => navigate(`/admin/students/${student.id}`)}>
                        <div className="flex items-center space-x-4">
                          <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-slate-800 dark:text-white font-bold text-lg shadow-lg">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <div>
                            <h4 className="text-slate-800 dark:text-white font-bold">{student.firstName} {student.lastName}</h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{student.rollNumber} • {student.user?.email}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${student.status === 'ACTIVE' ? 'bg-green-500/20 text-green-600 dark:text-green-400' : 'bg-slate-500/20 text-slate-500 dark:text-slate-400'}`}>
                            {student.status}
                          </span>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{student.department?.name}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pagination */}
                  {meta && meta.totalPages > 1 && (
                    <div className="p-4 border-t border-slate-100 dark:border-white/5 flex items-center justify-between bg-slate-50 dark:bg-slate-800">
                      <span className="text-sm text-slate-500 dark:text-slate-400">
                        Page {meta.currentPage} of {meta.totalPages}
                      </span>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => {
                            setPage(p => p - 1);
                            updateParams({ q: query, page: page - 1, departmentId, courseId, year, semester, status, startDate, endDate });
                          }}
                          disabled={meta.currentPage === 1}
                          className="p-2 bg-slate-50 dark:bg-slate-800/5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-800 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => {
                            setPage(p => p + 1);
                            updateParams({ q: query, page: page + 1, departmentId, courseId, year, semester, status, startDate, endDate });
                          }}
                          disabled={meta.currentPage === meta.totalPages}
                          className="p-2 bg-slate-50 dark:bg-slate-800/5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10 hover:text-slate-800 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl p-12 text-center">
                  <Search className="w-12 h-12 text-slate-500 dark:text-slate-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-slate-500 dark:text-slate-400">No results found</h3>
                  <p className="text-slate-500 dark:text-slate-400 mt-2">Try adjusting your search query or filters.</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
