import React, { useState } from 'react';
import { Send, Bell, Paperclip, CheckCircle2, AlertCircle } from 'lucide-react';
import { notificationApi } from '../../api/notificationApi';

export default function AdminNotifications() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('ALL');
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<{ loading: boolean; error: string; success: boolean }>({
    loading: false,
    error: '',
    success: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ loading: true, error: '', success: false });

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('message', message);
      formData.append('targetRole', targetRole);
      if (file) {
        formData.append('attachment', file);
      }

      await notificationApi.sendNotification(formData);
      setStatus({ loading: false, error: '', success: true });
      setTitle('');
      setMessage('');
      setFile(null);

      setTimeout(() => {
        setStatus((s) => ({ ...s, success: false }));
      }, 3000);
    } catch (err: any) {
      setStatus({
        loading: false,
        error: err.response?.data?.message || 'Failed to send notification',
        success: false,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Broadcast Notifications</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Send announcements, urgent notices, and system alerts to users.</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-6 max-w-2xl shadow-xs">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100 dark:border-slate-800">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl border border-blue-200/60 dark:border-blue-800/60 shadow-xs">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Compose Broadcast Notice</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Recipients will receive real-time notifications on their portal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {status.error && (
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-400 p-3.5 rounded-lg flex items-center gap-2.5 text-sm font-medium">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{status.error}</span>
            </div>
          )}

          {status.success && (
            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 p-3.5 rounded-lg flex items-center gap-2.5 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Notification broadcasted successfully to all target users!</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Target Audience
            </label>
            <select
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="ALL" className="dark:bg-slate-800">All Active Users (Campus-wide)</option>
              <option value="STUDENT" className="dark:bg-slate-800">All Enrolled Students</option>
              <option value="FACULTY" className="dark:bg-slate-800">Faculty & Teaching Staff</option>
              <option value="ADMIN" className="dark:bg-slate-800">Administrative Staff</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Notification Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="e.g. End Semester Exam Schedule Released"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Notice Content
            </label>
            <textarea
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y placeholder:text-slate-400 dark:placeholder:text-slate-500"
              placeholder="Type your official announcement or circular details here..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              Attachment Document (Optional)
            </label>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-700 dark:text-slate-300 file:mr-3 file:py-1 file:px-3 file:rounded-md file:border file:border-slate-300 dark:file:border-slate-700 file:text-xs file:font-semibold file:bg-white dark:file:bg-slate-700 file:text-slate-700 dark:file:text-slate-200 hover:file:bg-slate-100 dark:hover:file:bg-slate-600 cursor-pointer"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={status.loading || !title || !message}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {status.loading ? (
                'Broadcasting...'
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Broadcast Notice
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
