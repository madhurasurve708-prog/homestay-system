import React, { useEffect } from 'react';
import { Crown, LogOut, X } from 'lucide-react';

export interface ExitConfirmationModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirmExit: () => void;
  onLogout?: () => void;
  title?: string;
  description?: string;
}

export const ExitConfirmationModal: React.FC<ExitConfirmationModalProps> = ({
  isOpen,
  onCancel,
  onConfirmExit,
  onLogout,
  title = 'Exit Sun Shine Home Stay?',
  description = 'Are you sure you want to leave the management dashboard?',
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[2px] transition-opacity"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-stone-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#d5ad67]/50 bg-[#183a31] text-[#e2c283]">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <h3 id="exit-modal-title" className="font-display text-lg font-bold text-[#102820]">
                {title}
              </h3>
              <p className="text-xs text-stone-500">Sun Shine Home Stay · Malvan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700 cursor-pointer transition"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="py-4 text-xs leading-relaxed text-stone-600">
          <p>{description}</p>
          <p className="mt-2 text-[11px] text-stone-500">
            Your authenticated staff session will remain saved on this device. You will not be logged out.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end pt-2">
          <button
            type="button"
            onClick={onConfirmExit}
            className="w-full sm:w-auto rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer transition"
          >
            Exit to Website
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto rounded-xl bg-[#102820] px-5 py-2.5 text-xs font-bold text-[#e2c283] hover:bg-[#183a31] shadow-xs cursor-pointer transition"
          >
            Stay on Dashboard
          </button>
        </div>

        {onLogout && (
          <div className="mt-4 border-t border-stone-100 pt-3 text-center">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-700 hover:underline cursor-pointer"
            >
              <LogOut className="h-3 w-3" />
              Sign out of this session instead
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
