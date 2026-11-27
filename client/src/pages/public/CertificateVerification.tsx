import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { certificateApi } from '../../api/certificateApi';
import { Award, CheckCircle, XCircle, Search, Calendar, ShieldCheck, ArrowLeft, Loader2 } from 'lucide-react';

export default function CertificateVerification() {
  const { certificateId } = useParams();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchId, setSearchId] = useState(certificateId || '');

  const verify = async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await certificateApi.verify(id);
      if (res.success) {
        setResult(res.data);
      } else {
        setError(res.message || 'Invalid Certificate');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Certificate not found or invalid.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (certificateId) {
      verify(certificateId);
    } else {
      setLoading(false);
    }
  }, [certificateId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId) {
      verify(searchId);
      // Optional: Update URL without page reload
      window.history.pushState({}, '', `/verify-certificate/${searchId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-300 flex flex-col font-sans">
      
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-500/30">
            <Award className="w-6 h-6 text-amber-500" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">EduManage <span className="text-amber-500 font-medium">Verify</span></span>
        </div>
        <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors flex items-center">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Portal
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-4xl mx-auto">
        
        <div className="text-center mb-10 w-full animate-fade-in-up">
          <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight mb-4">
            Certificate Verification
          </h1>
          <p className="text-slate-400 max-w-lg mx-auto">Enter a Certificate ID to securely verify its authenticity. We ensure tamper-proof validation of all issued credentials.</p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="w-full max-w-2xl mb-12 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="relative flex items-center">
            <div className="absolute left-4 text-slate-500">
              <Search className="w-5 h-5" />
            </div>
            <input 
              type="text" 
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Certificate ID (e.g. CERT-16893452...)"
              className="w-full bg-slate-900/60 border border-white/10 rounded-2xl py-4 pl-12 pr-32 text-lg text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all shadow-xl backdrop-blur-sm"
              required
            />
            <button 
              type="submit" 
              disabled={loading}
              className="absolute right-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-bold py-2 px-6 rounded-xl transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] disabled:opacity-50"
            >
              Verify
            </button>
          </div>
        </form>

        {/* Results Area */}
        <div className="w-full max-w-2xl min-h-[300px] flex items-center justify-center animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          
          {loading ? (
            <div className="flex flex-col items-center text-amber-500">
              <Loader2 className="w-10 h-10 animate-spin mb-4" />
              <p className="font-medium animate-pulse text-slate-400">Verifying on blockchain/database...</p>
            </div>
          ) : result ? (
            
            // Success Card
            <div className="w-full bg-gradient-to-b from-slate-800/80 to-slate-900/80 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-8 shadow-[0_10px_40px_-10px_rgba(16,185,129,0.3)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 to-teal-400"></div>
              
              <div className="flex justify-between items-start mb-8">
                <div>
                  <div className="flex items-center space-x-2 text-emerald-400 mb-2 font-bold bg-emerald-500/10 inline-flex px-3 py-1 rounded-full border border-emerald-500/20">
                    <CheckCircle className="w-4 h-4" />
                    <span>AUTHENTIC & VERIFIED</span>
                  </div>
                  <h2 className="text-2xl font-black text-white">{result.type}</h2>
                  <p className="text-slate-400 font-mono mt-1 text-sm">{result.certificateId}</p>
                </div>
                <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Awarded To</p>
                  <p className="text-xl font-bold text-white">{result.studentName}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center"><Calendar className="w-3 h-3 mr-1"/> Issue Date</p>
                    <p className="text-white font-medium">{new Date(result.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                  <div className="bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center"><Award className="w-3 h-3 mr-1"/> Issuing Authority</p>
                    <p className="text-white font-medium">EduManage Institution</p>
                  </div>
                </div>
              </div>
            </div>

          ) : error ? (
            
            // Error Card
            <div className="w-full bg-slate-800/50 backdrop-blur-xl border border-rose-500/30 rounded-3xl p-8 text-center shadow-xl">
              <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center border border-rose-500/20 mx-auto mb-4">
                <XCircle className="w-8 h-8 text-rose-500" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Verification Failed</h3>
              <p className="text-rose-400 mb-6">{error}</p>
              <div className="text-sm text-slate-500 bg-slate-900/50 p-4 rounded-xl inline-block text-left">
                <p className="font-bold text-slate-400 mb-1">Possible reasons:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>The Certificate ID is mistyped.</li>
                  <li>The certificate has been revoked.</li>
                  <li>The certificate does not exist in our registry.</li>
                </ul>
              </div>
            </div>

          ) : (
            <div className="text-slate-500 text-center">
              <ShieldCheck className="w-16 h-16 opacity-20 mx-auto mb-4" />
              <p>Enter an ID above to verify a certificate</p>
            </div>
          )}
        </div>

      </main>
      
      {/* Footer */}
      <footer className="py-6 text-center text-slate-500 text-sm border-t border-white/5 bg-slate-900/30">
        &copy; {new Date().getFullYear()} EduManage Certificate Authority. All rights reserved.
      </footer>
    </div>
  );
}
