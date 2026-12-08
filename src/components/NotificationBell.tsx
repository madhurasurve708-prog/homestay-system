import React, { useState } from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useHms } from '../context/HmsContext';
import { useTranslation } from '../i18n/LanguageContext';
import type { NotificationItem, StaffRole } from '../types/hms';

interface NotificationBellProps {
  notifications?: NotificationItem[];
  role?: StaffRole;
  onRefresh?: () => void;
}

export const NotificationBell: React.FC<NotificationBellProps> = ({
  notifications,
  role = 'admin',
}) => {
  const { state, markNotificationRead, markAllNotificationsRead } = useHms();
  const { language, t } = useTranslation();
  const [open, setOpen] = useState(false);

  const items =
    notifications ??
    state.notifications.filter(
      (n) => role === 'admin' || n.targetRole === role || n.targetRole === 'all'
    );

  const unreadCount = items.filter((n) => !n.isRead).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:border-[#b58b4c] hover:text-[#173a32]"
        aria-label={t('notifications.title')}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-black text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-sm overflow-hidden rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl sm:w-96">
          <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#18362e]">
              {t('notifications.title')} ({t('notifications.unreadCount', { count: unreadCount })})
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead(role)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#9b763f] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> {t('notifications.readAll')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('common.close')}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="max-h-96 divide-y divide-stone-100 overflow-y-auto">
            {items.length === 0 ? (
              <p className="p-6 text-center text-xs text-stone-500">{t('notifications.empty')}</p>
            ) : (
              items.slice(0, 25).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className={`block w-full px-4 py-3 text-left transition hover:bg-[#faf8f3] ${
                    !n.isRead ? 'bg-amber-50/40' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-[#18362e]">{n.title}</p>
                    {!n.isRead && (
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#b58b4c]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-5 text-stone-600">{n.message}</p>
                  <p className="mt-1 text-[10px] text-stone-400">
                    {new Date(n.createdAt).toLocaleString(language === 'mr' ? 'mr-IN' : 'en-IN', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
