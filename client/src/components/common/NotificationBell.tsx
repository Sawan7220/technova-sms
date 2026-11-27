import { useState, useRef, useEffect } from 'react';
import { Bell, Check, CheckCircle2, Paperclip } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from '../../api/notificationApi';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { data: notificationsRes, refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationApi.getMyNotifications(),
    refetchInterval: 30000 // Poll every 30 seconds
  });

  const notifications = notificationsRes?.data || [];
  const unreadCount = notifications.filter((n: any) => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await notificationApi.markAsRead(id);
    refetch();
  };

  const handleMarkAllAsRead = async () => {
    await notificationApi.markAllAsRead();
    refetch();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="relative p-2 rounded-full hover:bg-white dark:bg-slate-900 transition-colors"
      >
        <Bell className="w-6 h-6 text-slate-500 dark:text-slate-400" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 inline-flex items-center justify-center w-5 h-5 text-[10px] font-bold text-white bg-red-500 rounded-full border-2 border-slate-900 animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in-up origin-top-right">
          <div className="p-4 border-b border-slate-200 dark:border-white/10 flex justify-between items-center bg-white dark:bg-slate-900">
            <h3 className="font-bold text-slate-800 dark:text-white">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center"
              >
                <CheckCircle2 className="w-3 h-3 mr-1" /> Mark all read
              </button>
            )}
          </div>
          
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                <Bell className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p>No notifications yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {notifications.map((notif: any) => (
                  <div 
                    key={notif.id} 
                    className={`p-4 flex items-start space-x-3 hover:bg-white dark:bg-slate-900 transition-colors ${!notif.isRead ? 'bg-cyan-900/10' : ''}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${!notif.isRead ? 'font-bold text-slate-800 dark:text-white' : 'font-medium text-slate-500 dark:text-slate-400'}`}>
                        {notif.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 break-words">{notif.message}</p>
                      {notif.attachmentUrl && (
                        <a 
                          href={`http://localhost:5000${notif.attachmentUrl}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="inline-flex items-center mt-2 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-300"
                        >
                          <Paperclip className="w-3 h-3 mr-1" /> View Attachment
                        </a>
                      )}
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 font-medium">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!notif.isRead && (
                      <button 
                        onClick={() => handleMarkAsRead(notif.id)}
                        title="Mark as read"
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-white hover:bg-slate-700 rounded-lg transition-colors flex-shrink-0"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
