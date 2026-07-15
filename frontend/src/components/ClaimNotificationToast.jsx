import React, { useEffect, useRef } from 'react';
import {
  Bell, CheckCircle, Search, XCircle, Banknote, ShieldCheck, Clock, X
} from 'lucide-react';

// Per-status visual config
const STATUS_CONFIG = {
  'Under Review': {
    icon: Search,
    bg: 'bg-amber-50',
    border: 'border-amber-300',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    pill: 'bg-amber-100 text-amber-700',
    bar: 'bg-amber-400',
    label: 'Under Review',
  },
  'Approved': {
    icon: CheckCircle,
    bg: 'bg-emerald-50',
    border: 'border-emerald-300',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    pill: 'bg-emerald-100 text-emerald-700',
    bar: 'bg-emerald-500',
    label: 'Approved',
  },
  'Rejected': {
    icon: XCircle,
    bg: 'bg-red-50',
    border: 'border-red-300',
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    pill: 'bg-red-100 text-red-700',
    bar: 'bg-red-500',
    label: 'Rejected',
  },
  'Settlement Processing': {
    icon: Banknote,
    bg: 'bg-sky-50',
    border: 'border-sky-300',
    iconBg: 'bg-sky-100',
    iconColor: 'text-sky-600',
    pill: 'bg-sky-100 text-sky-700',
    bar: 'bg-sky-500',
    label: 'Settlement Processing',
  },
  'Settled': {
    icon: ShieldCheck,
    bg: 'bg-purple-50',
    border: 'border-purple-300',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    pill: 'bg-purple-100 text-purple-700',
    bar: 'bg-purple-500',
    label: 'Settled',
  },
};

const DEFAULT_CONFIG = {
  icon: Bell,
  bg: 'bg-slate-50',
  border: 'border-slate-300',
  iconBg: 'bg-slate-100',
  iconColor: 'text-slate-600',
  pill: 'bg-slate-100 text-slate-700',
  bar: 'bg-slate-400',
  label: 'Updated',
};

/**
 * ClaimNotificationToast
 *
 * Props:
 *  - notifications: Array<{ id, claimId, claimTitle, insuranceType, newStatus, agentName, timestamp }>
 *  - onDismiss: (id) => void   — called when user clicks ✕ or auto-dismiss fires
 */
export default function ClaimNotificationToast({ notifications = [], onDismiss }) {
  if (notifications.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none"
      role="region"
      aria-label="Claim notifications"
      aria-live="polite"
    >
      {notifications.map((notif) => (
        <ToastItem key={notif.id} notif={notif} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ notif, onDismiss }) {
  const cfg = STATUS_CONFIG[notif.newStatus] || DEFAULT_CONFIG;
  const StatusIcon = cfg.icon;
  const timerRef = useRef(null);
  const AUTO_DISMISS_MS = 6000;

  // Auto-dismiss after 6 s
  useEffect(() => {
    timerRef.current = setTimeout(() => onDismiss(notif.id), AUTO_DISMISS_MS);
    return () => clearTimeout(timerRef.current);
  }, [notif.id, onDismiss]);

  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    let h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  };

  // Shorten claim ID for display
  const shortId = notif.claimId?.slice(-6).toUpperCase() || '------';

  return (
    <div
      className={`
        pointer-events-auto
        relative overflow-hidden
        rounded-2xl border shadow-lg
        ${cfg.bg} ${cfg.border}
        animate-slideInRight
        transition-all
      `}
      style={{ animation: 'slideInRight 0.35s cubic-bezier(.22,.68,0,1.2) both' }}
      role="alert"
    >
      {/* Auto-dismiss progress bar */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 ${cfg.bar} opacity-50 rounded-full`}
        style={{ animation: `shrinkWidth ${AUTO_DISMISS_MS}ms linear forwards` }}
      />

      <div className="flex items-start gap-3 p-4 pr-10">
        {/* Icon */}
        <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${cfg.iconBg}`}>
          <StatusIcon className={`w-5 h-5 ${cfg.iconColor}`} aria-hidden="true" />
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Bell className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">Claim Update</p>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.pill}`}>
              {cfg.label}
            </span>
          </div>

          <p className="mt-1 text-sm font-bold text-slate-800 leading-snug">
            Your claim{' '}
            <span className="font-extrabold text-[#0c2d57]">#{shortId}</span> is now{' '}
            <span className={`${cfg.iconColor}`}>{notif.newStatus}</span>.
          </p>

          {notif.claimTitle && (
            <p className="text-xs text-slate-500 mt-0.5 truncate">{notif.claimTitle}</p>
          )}

          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {notif.agentName && (
              <span className="text-[10px] text-slate-400 font-semibold">
                By Agent {notif.agentName}
              </span>
            )}
            {notif.timestamp && (
              <>
                <span className="text-[10px] text-slate-300">·</span>
                <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                  <Clock className="w-3 h-3" aria-hidden="true" />
                  {formatTime(notif.timestamp)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Dismiss button */}
      <button
        onClick={() => onDismiss(notif.id)}
        className="absolute top-3 right-3 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
