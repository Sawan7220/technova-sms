import { useState } from 'react';
import { X, CreditCard, Building, Smartphone, QrCode, ArrowRight, CheckCircle2 } from 'lucide-react';

interface PaymentModalProps {
  feeId: string;
  amount: number;
  onClose: () => void;
  onSuccess: (feeId: string, amount: number, method: string) => void;
}

export default function PaymentModal({ feeId, amount, onClose, onSuccess }: PaymentModalProps) {
  const [paymentMode, setPaymentMode] = useState<'ONLINE' | 'OFFLINE' | null>(null);
  const [onlineMethod, setOnlineMethod] = useState<'UPI' | 'NETBANKING' | 'QR' | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleProceed = () => {
    if (paymentMode === 'OFFLINE') {
      alert('Please visit the accounts department with the required amount to pay offline.');
      onClose();
      return;
    }
    
    if (paymentMode === 'ONLINE' && onlineMethod) {
      setProcessing(true);
      // Let the parent handle the mock API call
      onSuccess(feeId, amount, onlineMethod);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="p-6 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-white dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Select Payment Mode</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-100 dark:border-white/5 flex justify-between items-center">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Paying for Fee ID: <span className="text-slate-800 dark:text-white">{feeId.substring(0, 8)}</span></span>
            <span className="text-xl font-bold text-emerald-400">₹{amount.toLocaleString()}</span>
          </div>

          {!paymentMode && (
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setPaymentMode('ONLINE')}
                className="flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-900 hover:bg-blue-600/20 border border-slate-200 dark:border-white/10 hover:border-blue-500/50 rounded-2xl transition-all hover:-translate-y-1 group"
              >
                <div className="w-12 h-12 bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-500 group-hover:text-slate-900 dark:hover:text-white transition-colors">
                  <Smartphone className="w-6 h-6" />
                </div>
                <span className="font-bold text-slate-800 dark:text-white">Pay Online</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">UPI, Cards, Netbanking</span>
              </button>

              <button 
                onClick={() => setPaymentMode('OFFLINE')}
                className="flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-900 hover:bg-emerald-600/20 border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 rounded-2xl transition-all hover:-translate-y-1 group"
              >
                <div className="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-4 group-hover:bg-emerald-500 group-hover:text-slate-800 dark:text-white transition-colors">
                  <Building className="w-6 h-6" />
                </div>
                <span className="font-bold text-slate-800 dark:text-white">Pay Offline</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">Cash or Cheque at Desk</span>
              </button>
            </div>
          )}

          {paymentMode === 'ONLINE' && !processing && (
            <div className="space-y-4 animate-fade-in-up">
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Select Online Method</h3>
              
              <div 
                onClick={() => setOnlineMethod('UPI')}
                className={`p-4 rounded-xl border flex items-center cursor-pointer transition-colors ${onlineMethod === 'UPI' ? 'bg-blue-600/20 border-blue-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 hover:border-slate-200 dark:border-white/10'}`}
              >
                <Smartphone className={`w-6 h-6 mr-4 ${onlineMethod === 'UPI' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
                <div className="flex-1">
                  <h4 className="text-slate-800 dark:text-white font-bold">UPI Apps</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">GPay, PhonePe, Paytm</p>
                </div>
                {onlineMethod === 'UPI' && <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              </div>

              <div 
                onClick={() => setOnlineMethod('NETBANKING')}
                className={`p-4 rounded-xl border flex items-center cursor-pointer transition-colors ${onlineMethod === 'NETBANKING' ? 'bg-blue-600/20 border-blue-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 hover:border-slate-200 dark:border-white/10'}`}
              >
                <CreditCard className={`w-6 h-6 mr-4 ${onlineMethod === 'NETBANKING' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
                <div className="flex-1">
                  <h4 className="text-slate-800 dark:text-white font-bold">Netbanking</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">All Indian Banks Supported</p>
                </div>
                {onlineMethod === 'NETBANKING' && <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              </div>

              <div 
                onClick={() => setOnlineMethod('QR')}
                className={`p-4 rounded-xl border flex items-center cursor-pointer transition-colors ${onlineMethod === 'QR' ? 'bg-blue-600/20 border-blue-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 hover:border-slate-200 dark:border-white/10'}`}
              >
                <QrCode className={`w-6 h-6 mr-4 ${onlineMethod === 'QR' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
                <div className="flex-1">
                  <h4 className="text-slate-800 dark:text-white font-bold">Generate QR Code</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Scan & Pay instantly</p>
                </div>
                {onlineMethod === 'QR' && <CheckCircle2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              </div>
            </div>
          )}

          {processing && (
            <div className="py-12 text-center animate-pulse">
              <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">Processing Payment...</h3>
              <p className="text-slate-500 dark:text-slate-400 mt-2">Please do not refresh or close this window.</p>
            </div>
          )}

        </div>

        <div className="p-6 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 flex justify-between">
          <button 
            onClick={() => paymentMode ? setPaymentMode(null) : onClose()} 
            disabled={processing}
            className="px-6 py-2.5 rounded-xl text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-200 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            {paymentMode ? 'Back' : 'Cancel'}
          </button>
          <button 
            onClick={handleProceed}
            disabled={!paymentMode || (paymentMode === 'ONLINE' && !onlineMethod) || processing}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Proceed {paymentMode === 'ONLINE' && onlineMethod && `with ${onlineMethod}`}
            {!processing && <ArrowRight className="w-4 h-4 ml-2" />}
          </button>
        </div>
      </div>
    </div>
  );
}
