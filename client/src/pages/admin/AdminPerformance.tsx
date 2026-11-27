import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { performanceApi } from '../../api/performanceApi';
import { studentApi } from '../../api/studentApi';
import { Settings, Save, Plus, TrendingUp, Calculator } from 'lucide-react';
import { toast } from 'react-toastify';

export default function AdminPerformance() {
  const [weights, setWeights] = useState({
    internalWeight: 30,
    assignmentWeight: 20,
    projectWeight: 20,
    attendanceWeight: 10,
    practicalWeight: 0,
    examWeight: 20
  });

  const [studentId, setStudentId] = useState('');
  const [semester, setSemester] = useState(1);
  const [marks, setMarks] = useState({
    internalMarks: '',
    assignmentMarks: '',
    projectMarks: '',
    attendanceMarks: '',
    practicalMarks: '',
    examMarks: '',
    remarks: ''
  });

  const { data: weightsRes, refetch: refetchWeights } = useQuery({
    queryKey: ['performance-weights'],
    queryFn: () => performanceApi.getWeights()
  });

  const { data: studentsRes } = useQuery({
    queryKey: ['students-list'],
    queryFn: () => studentApi.getAll({ limit: 1000 })
  });

  const students = studentsRes?.data?.students || [];

  useEffect(() => {
    if (weightsRes?.data) {
      setWeights(weightsRes.data);
    }
  }, [weightsRes]);

  const handleUpdateWeights = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = Object.values(weights).reduce((a, b) => Number(a) + Number(b), 0);
    if (total !== 100) {
      toast.error(`Total weight must equal exactly 100%. Currently: ${total}%`);
      return;
    }
    
    try {
      await performanceApi.updateWeights(weights);
      toast.success('Performance calculation weights saved successfully');
      refetchWeights();
    } catch (error) {
      toast.error('Failed to update weights');
    }
  };

  const handleAddMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) {
      toast.error('Please select a student');
      return;
    }

    try {
      const payload = {
        studentId,
        semester: Number(semester),
        internalMarks: marks.internalMarks ? Number(marks.internalMarks) : null,
        assignmentMarks: marks.assignmentMarks ? Number(marks.assignmentMarks) : null,
        projectMarks: marks.projectMarks ? Number(marks.projectMarks) : null,
        attendanceMarks: marks.attendanceMarks ? Number(marks.attendanceMarks) : null,
        practicalMarks: marks.practicalMarks ? Number(marks.practicalMarks) : null,
        examMarks: marks.examMarks ? Number(marks.examMarks) : null,
        remarks: marks.remarks
      };

      await performanceApi.addPerformance(payload);
      toast.success('Performance evaluation recorded successfully');
      setMarks({ internalMarks: '', assignmentMarks: '', projectMarks: '', attendanceMarks: '', practicalMarks: '', examMarks: '', remarks: '' });
    } catch (error) {
      toast.error('Failed to add performance record');
    }
  };

  const totalWeight = Object.values(weights).reduce((a, b) => Number(a) + Number(b), 0);
  const inputClasses = "w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500";
  const labelClasses = "block text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1 ml-0.5";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-lg">
              <TrendingUp className="w-5 h-5" />
            </div>
            Performance & Grade Configuration
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Configure institutional grading weights and record semester GPA marks for enrolled students.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weights Configuration Box */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 pb-3 mb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60 rounded-lg">
                <Settings className="w-4 h-4" />
              </div>
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                1. Calculation Weights Matrix (Total 100%)
              </h2>
            </div>

            <form id="weights-form" onSubmit={handleUpdateWeights} className="space-y-4">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className={labelClasses}>Internal Exams (%)</label>
                  <input type="number" min="0" max="100" value={weights.internalWeight} onChange={(e) => setWeights({...weights, internalWeight: Number(e.target.value)})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Assignments (%)</label>
                  <input type="number" min="0" max="100" value={weights.assignmentWeight} onChange={(e) => setWeights({...weights, assignmentWeight: Number(e.target.value)})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Capstones / Projects (%)</label>
                  <input type="number" min="0" max="100" value={weights.projectWeight} onChange={(e) => setWeights({...weights, projectWeight: Number(e.target.value)})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Attendance Compliance (%)</label>
                  <input type="number" min="0" max="100" value={weights.attendanceWeight} onChange={(e) => setWeights({...weights, attendanceWeight: Number(e.target.value)})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Lab / Practicals (%)</label>
                  <input type="number" min="0" max="100" value={weights.practicalWeight} onChange={(e) => setWeights({...weights, practicalWeight: Number(e.target.value)})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Final Term Exams (%)</label>
                  <input type="number" min="0" max="100" value={weights.examWeight} onChange={(e) => setWeights({...weights, examWeight: Number(e.target.value)})} className={inputClasses} />
                </div>
              </div>
            </form>
          </div>

          <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
              totalWeight === 100 
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60' 
                : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800/60'
            }`}>
              Total Distribution: {totalWeight}% {totalWeight === 100 ? '(Valid)' : '(Must equal 100%)'}
            </span>
            <button 
              type="submit" 
              form="weights-form"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl flex items-center gap-1.5 transition-all font-bold text-xs shadow-sm shadow-indigo-500/20 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Weights
            </button>
          </div>
        </div>

        {/* Input Marks Box */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 pb-3 mb-5 border-b border-slate-100 dark:border-slate-800">
              <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-lg">
                <Calculator className="w-4 h-4" />
              </div>
              <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                2. Record Student Marks
              </h2>
            </div>

            <form id="marks-form" onSubmit={handleAddMarks} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3.5">
                <div className="col-span-2">
                  <label className={labelClasses}>Select Student *</label>
                  <select 
                    value={studentId} 
                    onChange={(e) => setStudentId(e.target.value)} 
                    className={inputClasses} 
                    required
                  >
                    <option value="" className="dark:bg-slate-800">-- Choose Student --</option>
                    {students.map((s: any) => (
                      <option key={s.id} value={s.id} className="dark:bg-slate-800">
                        {s.firstName} {s.lastName} ({s.studentId})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className={labelClasses}>Academic Semester *</label>
                  <input 
                    type="number" 
                    min="1" 
                    max="10" 
                    value={semester} 
                    onChange={(e) => setSemester(Number(e.target.value))} 
                    className={inputClasses} 
                    required 
                  />
                </div>

                <div>
                  <label className={labelClasses}>Internal (out of 100)</label>
                  <input type="number" min="0" max="100" placeholder="e.g. 82" value={marks.internalMarks} onChange={(e) => setMarks({...marks, internalMarks: e.target.value})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Assignment (out of 100)</label>
                  <input type="number" min="0" max="100" placeholder="e.g. 90" value={marks.assignmentMarks} onChange={(e) => setMarks({...marks, assignmentMarks: e.target.value})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Project (out of 100)</label>
                  <input type="number" min="0" max="100" placeholder="e.g. 88" value={marks.projectMarks} onChange={(e) => setMarks({...marks, projectMarks: e.target.value})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Attendance (out of 100)</label>
                  <input type="number" min="0" max="100" placeholder="e.g. 95" value={marks.attendanceMarks} onChange={(e) => setMarks({...marks, attendanceMarks: e.target.value})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Practical (out of 100)</label>
                  <input type="number" min="0" max="100" placeholder="e.g. 85" value={marks.practicalMarks} onChange={(e) => setMarks({...marks, practicalMarks: e.target.value})} className={inputClasses} />
                </div>
                <div>
                  <label className={labelClasses}>Final Exam (out of 100)</label>
                  <input type="number" min="0" max="100" placeholder="e.g. 78" value={marks.examMarks} onChange={(e) => setMarks({...marks, examMarks: e.target.value})} className={inputClasses} />
                </div>

                <div className="col-span-2">
                  <label className={labelClasses}>Faculty Evaluation Remarks</label>
                  <textarea 
                    value={marks.remarks} 
                    onChange={(e) => setMarks({...marks, remarks: e.target.value})} 
                    className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500 min-h-[60px] placeholder:text-slate-400 dark:placeholder:text-slate-500" 
                    placeholder="Enter academic standing observations, commendations..."
                  />
                </div>
              </div>
            </form>
          </div>

          <div className="flex justify-end mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button 
              type="submit" 
              form="marks-form"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Save Performance Record
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
