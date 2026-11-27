import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { IndianRupee, CreditCard, Clock, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { feeApi } from '../../api/feeApi';
import PaymentModal from '../../components/fees/PaymentModal';
import { generateReceiptPDF } from '../../utils/receiptGenerator';
import { Link } from 'react-router-dom';

export default function StudentFees() {
  const [activeTab, setActiveTab] = useState<'PENDING' | 'HISTORY'>('PENDING');
  const [selectedFee, setSelectedFee] = useState<{id: string, amount: number} | null>(null);

  const { data: feesData } = useQuery({
    queryKey: ['studentMyFees'],
    queryFn: feeApi.getMyFees
  });

  const fees = feesData?.data || [];
  const totalFee = fees.reduce((acc: number, f: any) => acc + (f.totalAmount || 0), 0);
  const totalPaid = fees.reduce((acc: number, f: any) => acc + (f.paidAmount || 0), 0);
  const totalPending = fees.reduce((acc: number, f: any) => acc + (f.pendingAmount || 0), 0);
  const progress = totalFee > 0 ? (totalPaid / totalFee) * 100 : 0;

  const pendingFees = fees.filter((f: any) => f.status !== 'PAID');
  const paymentHistory = fees
    .flatMap((f: any) => f.payments || [])
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayNow = async (feeId: string, amount: number, method: string) => {
    try {
      const orderRes = await feeApi.createPaymentOrder({
        studentFeeId: feeId,
        amount,
        paymentMethod: method
      });
      
      if (orderRes.success) {
        if (orderRes.data.keyId === 'mock_key' || !orderRes.data.orderId.startsWith('order_')) {
           setTimeout(async () => {
             try {
               await feeApi.verifyPayment({
                 paymentId: orderRes.data.paymentId,
                 gatewayPaymentId: `mock_txn_${Math.floor(Math.random() * 1000000)}`,
                 gatewayOrderId: orderRes.data.orderId,
                 signature: 'mock_signature'
               });
               alert('[Mock Mode] Payment Successful! Receipt Generated.');
               window.location.reload();
             } catch (err) {
               alert('Payment verification failed on server.');
             }
           }, 1500);
           return;
        }

        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          alert('Failed to load payment gateway. Check your internet connection.');
          return;
        }

        const options = {
          key: orderRes.data.keyId,
          amount: orderRes.data.amount * 100,
          currency: orderRes.data.currency,
          name: 'College Fees Portal',
          description: `Fee Payment for ID: ${feeId.substring(0, 8)}`,
          order_id: orderRes.data.orderId,
          handler: async function (response: any) {
            try {
              await feeApi.verifyPayment({
                paymentId: orderRes.data.paymentId,
                gatewayPaymentId: response.razorpay_payment_id,
                gatewayOrderId: response.razorpay_order_id,
                signature: response.razorpay_signature
              });
              alert('Payment Successful! Receipt Generated.');
              window.location.reload();
            } catch (err) {
              alert('Payment verification failed on server.');
            }
          },
          prefill: {
            name: "Student",
            email: "student@example.com",
            contact: "9999999999"
          },
          theme: {
            color: '#2563eb'
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any){
          alert(`Payment Failed: ${response.error.description}`);
        });
        rzp.open();
      }
    } catch (error) {
      alert('Failed to initiate payment.');
      setSelectedFee(null);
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
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Fees</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <div className="p-1.5 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-200/60 dark:border-emerald-800/60">
              <CreditCard className="w-5 h-5" />
            </div>
            My Academic Fees & Payments
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            View semester tuition fees, pay pending dues securely online, and download official receipts.
          </p>
        </div>

        <div>
          {totalPending === 0 ? (
            <span className="px-3.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              All Dues Cleared
            </span>
          ) : (
            <span className="px-3.5 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 text-xs font-bold flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              Payment Due
            </span>
          )}
        </div>
      </div>

      {/* Hero Financial Banner - Guaranteed crisp white text in all themes */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 dark:from-blue-700 dark:via-indigo-800 dark:to-slate-900 rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15">
            <p className="text-blue-100 text-xs font-semibold mb-1">Total Academic Fee</p>
            <h3 className="text-3xl font-extrabold text-white flex items-center tracking-tight">
              <IndianRupee className="w-6 h-6 mr-0.5 opacity-90" /> {totalFee.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15">
            <p className="text-emerald-200 text-xs font-semibold mb-1">Total Paid Amount</p>
            <h3 className="text-3xl font-extrabold text-emerald-300 flex items-center tracking-tight">
              ₹{totalPaid.toLocaleString('en-IN')}
            </h3>
          </div>
          <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/15">
            <p className="text-rose-200 text-xs font-semibold mb-1">Total Pending Balance</p>
            <h3 className="text-3xl font-extrabold text-rose-200 flex items-center tracking-tight">
              ₹{totalPending.toLocaleString('en-IN')}
            </h3>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-white/15 relative z-10">
          <div className="flex justify-between text-xs font-bold text-white mb-2">
            <span>Overall Clearance Progress</span>
            <span className="text-emerald-300">{progress.toFixed(1)}% Paid</span>
          </div>
          <div className="h-3 w-full bg-black/20 rounded-full overflow-hidden p-0.5">
            <div 
              className="h-full bg-emerald-400 rounded-full transition-all duration-1000 shadow-sm"
              style={{ width: `${Math.min(progress, 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('PENDING')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'PENDING' 
              ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 shadow-xs' 
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
          }`}
        >
          Pending Dues ({pendingFees.length})
        </button>
        <button
          onClick={() => setActiveTab('HISTORY')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'HISTORY' 
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 shadow-xs' 
              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
          }`}
        >
          Payment History ({paymentHistory.length})
        </button>
      </div>

      {/* PENDING DUES TAB */}
      {activeTab === 'PENDING' && (
        <div className="space-y-4">
          {pendingFees.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">All Clear! No Pending Dues</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                You have no outstanding fee obligations for the current semester.
              </p>
            </div>
          ) : (
            pendingFees.map((fee: any) => (
              <div 
                key={fee.id} 
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
              >
                <div>
                  <div className="flex items-center space-x-2.5 mb-2">
                    <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 rounded-full text-[10px] font-bold">
                      {fee.status || 'UNPAID'}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Semester {fee.semester} Tuition Fee
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center">
                    Pending: <span className="text-rose-600 dark:text-rose-400 ml-2">₹{(fee.pendingAmount ?? fee.totalAmount).toLocaleString('en-IN')}</span>
                  </h3>
                  
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-2">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Due Date: <strong className="text-slate-700 dark:text-slate-300 font-bold ml-1">{new Date(fee.dueDate).toLocaleDateString()}</strong>
                    </span>
                    <span>•</span>
                    <span>Total Bill: ₹{(fee.totalAmount || 0).toLocaleString('en-IN')}</span>
                    <span>•</span>
                    <span>Paid So Far: ₹{(fee.paidAmount || 0).toLocaleString('en-IN')}</span>
                  </div>
                </div>
                
                <button 
                  onClick={() => setSelectedFee({ id: fee.id, amount: fee.pendingAmount ?? fee.totalAmount })}
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-sm shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                >
                  <CreditCard className="w-4 h-4" /> <span>Pay Online</span>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* PAYMENT HISTORY TAB */}
      {activeTab === 'HISTORY' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto min-h-[250px]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Amount Paid</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {paymentHistory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500 italic">
                      No payment transactions recorded yet.
                    </td>
                  </tr>
                ) : (
                  paymentHistory.map((pay: any) => (
                    <tr key={pay.id} className="hover:bg-blue-50/20 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        {pay.transactionId || pay.id.substring(0, 12)}
                      </td>
                      <td className="py-3.5 px-4 font-black text-emerald-600 dark:text-emerald-400 text-sm">
                        ₹{pay.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700 dark:text-slate-300">
                        {pay.paymentMethod || 'Online Gateway'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400 font-mono">
                        {new Date(pay.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 rounded-full text-[10px] font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          {pay.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button 
                          onClick={() => generateReceiptPDF(pay)}
                          className="px-2.5 py-1 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> PDF Receipt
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

      {selectedFee && (
        <PaymentModal 
          feeId={selectedFee.id}
          amount={selectedFee.amount}
          onClose={() => setSelectedFee(null)}
          onSuccess={handlePayNow}
        />
      )}
    </div>
  );
}
