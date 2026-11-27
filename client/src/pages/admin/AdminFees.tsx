import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  IndianRupee, Plus, Search, FileText, Download, X, Wallet, Receipt
} from 'lucide-react';
import { feeApi } from '../../api/feeApi';
import { studentApi } from '../../api/studentApi';
import { generateReceiptPDF } from '../../utils/receiptGenerator';
import AdminFeeStructures from '../../components/fees/AdminFeeStructures';
import AdminFeeDashboard from '../../components/fees/AdminFeeDashboard';

export default function AdminFees() {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'PAYMENTS' | 'STRUCTURES'>('OVERVIEW');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Queries
  const { data: feesData } = useQuery({
    queryKey: ['adminStudentFees'],
    queryFn: feeApi.getStudentFees,
    enabled: activeTab === 'OVERVIEW'
  });

  const { data: paymentsData } = useQuery({
    queryKey: ['adminPayments'],
    queryFn: feeApi.getPayments,
    enabled: activeTab === 'OVERVIEW' || activeTab === 'PAYMENTS'
  });

  const fees = feesData?.data || [];
  const payments = paymentsData?.data || [];

  const filteredFees = fees.filter((f: any) => {
    const studentName = `${f.student?.firstName || ''} ${f.student?.lastName || ''}`.toLowerCase();
    const roll = (f.student?.rollNumber || f.student?.studentId || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    return studentName.includes(q) || roll.includes(q);
  });

  const filteredPayments = payments.filter((p: any) => {
    const studentName = `${p.studentFee?.student?.firstName || ''} ${p.studentFee?.student?.lastName || ''}`.toLowerCase();
    const txn = (p.transactionId || p.id || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    return studentName.includes(q) || txn.includes(q);
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
              <Wallet className="w-5 h-5" />
            </div>
            Institutional Fee Ledger & Accounts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage tuition fee schedules, student accounts, transaction reconciliation, and receipts.
          </p>
        </div>
        <button 
          onClick={() => setShowAssignModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm shadow-blue-500/20 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> <span>Assign New Fee</span>
        </button>
      </div>

      {/* Colorful Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => { setActiveTab('OVERVIEW'); setSearchQuery(''); }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'OVERVIEW'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <IndianRupee className="w-3.5 h-3.5" />
          <span>Ledger Overview</span>
        </button>
        <button
          onClick={() => { setActiveTab('PAYMENTS'); setSearchQuery(''); }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'PAYMENTS'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Transaction History</span>
        </button>
        <button
          onClick={() => { setActiveTab('STRUCTURES'); setSearchQuery(''); }}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'STRUCTURES'
              ? 'bg-purple-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Fee Structures</span>
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          <AdminFeeDashboard fees={fees} payments={payments} />

          {/* Student Fees Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 dark:bg-slate-800/50 flex flex-col sm:flex-row justify-between items-center gap-3">
              <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                Student Fee Accounts ({filteredFees.length})
              </h3>
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search student or roll number..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500" 
                />
              </div>
            </div>
            
            <div className="overflow-x-auto min-h-[300px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4 text-center">Semester</th>
                    <th className="py-3 px-4 text-right">Invoiced</th>
                    <th className="py-3 px-4 text-right">Paid</th>
                    <th className="py-3 px-4 text-right">Pending</th>
                    <th className="py-3 px-4">Due Date</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filteredFees.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400 dark:text-slate-500 italic">
                        No student fee records found. Click "Assign New Fee" above to create an entry.
                      </td>
                    </tr>
                  ) : (
                    filteredFees.map((fee: any) => (
                      <tr key={fee.id} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 dark:text-white">{fee.student?.firstName} {fee.student?.lastName}</p>
                          <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">{fee.student?.studentId || fee.student?.rollNumber}</p>
                        </td>
                        <td className="py-3 px-4 text-center font-bold text-slate-700 dark:text-slate-300">Sem {fee.semester}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">₹{fee.totalAmount?.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">₹{fee.paidAmount?.toLocaleString()}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-rose-600 dark:text-rose-400">₹{fee.pendingAmount?.toLocaleString()}</td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 font-medium">{fee.dueDate ? new Date(fee.dueDate).toLocaleDateString() : '—'}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                            fee.status === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            fee.status === 'OVERDUE' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            fee.status === 'PARTIALLY_PAID' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {fee.status?.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENTS TAB */}
      {activeTab === 'PAYMENTS' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 dark:bg-slate-800/50 flex flex-col sm:flex-row justify-between items-center gap-3">
            <h3 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Transaction History ({filteredPayments.length})
            </h3>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search transaction ID or student..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-900/40 focus:border-blue-500" 
              />
            </div>
          </div>
          
          <div className="overflow-x-auto min-h-[300px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {filteredPayments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 dark:text-slate-500 italic">No transactions recorded yet.</td>
                  </tr>
                ) : (
                  filteredPayments.map((pay: any) => (
                    <tr key={pay.id} className="hover:bg-emerald-50/20 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-slate-200">
                        <span className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-md text-[11px]">
                          {pay.transactionId || pay.id.substring(0, 10)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{pay.studentFee?.student?.firstName} {pay.studentFee?.student?.lastName}</p>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">{pay.studentFee?.student?.studentId || pay.studentFee?.student?.rollNumber}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 dark:text-emerald-400">₹{pay.amount?.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                          pay.paymentMethod === 'UPI' ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' :
                          pay.paymentMethod === 'NET_BANKING' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' :
                          pay.paymentMethod === 'CARD' ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' :
                          'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                        }`}>
                          {pay.paymentMethod?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{pay.createdAt ? new Date(pay.createdAt).toLocaleString() : '—'}</td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button 
                          onClick={() => generateReceiptPDF(pay)}
                          className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-lg border border-emerald-200 dark:border-emerald-800 text-xs font-bold inline-flex items-center gap-1 shadow-xs cursor-pointer"
                          title="Generate Official Receipt"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Receipt</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STRUCTURES TAB */}
      {activeTab === 'STRUCTURES' && (
        <AdminFeeStructures />
      )}

      {showAssignModal && (
        <AssignFeeModal 
          onClose={() => setShowAssignModal(false)} 
          onSuccess={() => {
            setShowAssignModal(false);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}

function AssignFeeModal({ onClose, onSuccess }: { onClose: () => void, onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    studentId: '',
    structureId: '',
    academicYear: '',
    semester: '',
    totalAmount: 0,
    discount: 0,
    scholarship: 0,
    dueDate: ''
  });

  const { data: studentsData } = useQuery({
    queryKey: ['adminStudentsForFee'],
    queryFn: () => studentApi.getAll({ limit: 1000 }) 
  });

  const { data: structuresData } = useQuery({
    queryKey: ['feeStructures'],
    queryFn: feeApi.getStructures
  });

  const structures = structuresData?.data || [];

  const handleStructureChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const structId = e.target.value;
    const structure = structures.find((s: any) => s.id === structId);
    
    if (structure) {
      const total = structure.feeItems?.reduce((acc: number, item: any) => acc + item.amount, 0) || 0;
      setFormData(prev => ({
        ...prev,
        structureId: structId,
        academicYear: structure.academicYear,
        semester: structure.semester.toString(),
        totalAmount: total
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        structureId: '',
        totalAmount: 0
      }));
    }
  };

  const pendingAmount = Math.max(0, formData.totalAmount - formData.discount - formData.scholarship);

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    try {
      await feeApi.assignFee({
        ...formData,
        semester: parseInt(formData.semester),
        totalAmount: formData.totalAmount,
        discount: formData.discount,
        scholarship: formData.scholarship
      });
      onSuccess();
    } catch (error) {
      alert('Failed to assign fee');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-5 border-b border-slate-200 bg-slate-50/80">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-600" />
            Assign Student Fee Schedule
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Select Student *</label>
            <select
              required
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              value={formData.studentId}
              onChange={e => setFormData({...formData, studentId: e.target.value})}
            >
              <option value="">-- Choose Student --</option>
              {studentsData?.data?.students?.map((s: any) => (
                <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.studentId})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Select Fee Structure *</label>
            <select
              required
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              value={formData.structureId}
              onChange={handleStructureChange}
            >
              <option value="">-- Choose Structure --</option>
              {structures.filter((s: any) => s.isActive).map((s: any) => (
                <option key={s.id} value={s.id}>{s.name} ({s.academicYear} - Sem {s.semester})</option>
              ))}
            </select>
          </div>

          {formData.structureId && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Academic Year</label>
                  <input type="text" readOnly value={formData.academicYear} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 cursor-not-allowed font-semibold" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Semester</label>
                  <input type="text" readOnly value={`Semester ${formData.semester}`} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 cursor-not-allowed font-semibold" />
                </div>
              </div>

              <div className="bg-slate-50/80 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Base Structure Fee:</span>
                  <span className="font-mono font-bold text-slate-900">₹{formData.totalAmount.toLocaleString()}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Discount (₹)</label>
                    <input 
                      type="number" min="0" max={formData.totalAmount}
                      value={formData.discount || ''}
                      onChange={e => setFormData({...formData, discount: Number(e.target.value)})}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 uppercase mb-0.5">Scholarship (₹)</label>
                    <input 
                      type="number" min="0" max={formData.totalAmount}
                      value={formData.scholarship || ''}
                      onChange={e => setFormData({...formData, scholarship: Number(e.target.value)})}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900"
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-200 font-bold">
                  <span className="text-slate-700">Net Due Amount:</span>
                  <span className="font-mono text-emerald-700 text-sm">₹{pendingAmount.toLocaleString()}</span>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">Payment Due Date *</label>
            <input 
              type="date" required
              value={formData.dueDate}
              onChange={e => setFormData({...formData, dueDate: e.target.value})}
              className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 mt-4">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 rounded-xl font-bold text-xs border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={!formData.structureId} 
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition-all shadow-sm shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
            >
              Assign Fee
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
