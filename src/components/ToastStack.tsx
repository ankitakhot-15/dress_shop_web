import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Heart, ShoppingBag, X } from 'lucide-react';

export interface ToastNotice {
  id: string;
  kind: 'bag' | 'wishlist' | 'info';
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastStackProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      aria-label="Store notifications"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto bg-[#0D0D0D] text-[#F5F2EA] border border-[#CBA361]/45 rounded-sm shadow-2xl px-4 py-3.5 flex items-start gap-3"
          >
            <div className="w-8 h-8 rounded-full bg-[#1A130C] border border-[#CBA361]/40 flex items-center justify-center shrink-0 mt-0.5">
              {toast.kind === 'bag' ? (
                <ShoppingBag className="w-4 h-4 text-[#CBA361]" />
              ) : toast.kind === 'wishlist' ? (
                <Heart className="w-4 h-4 text-[#E9938A] fill-current" />
              ) : (
                <Check className="w-4 h-4 text-[#CBA361]" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold tracking-wide text-[#F5F2EA]">{toast.title}</p>
              {toast.subtitle && (
                <p className="mt-0.5 text-xs text-[#EDE6D6]/75 line-clamp-1">{toast.subtitle}</p>
              )}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    onDismiss(toast.id);
                  }}
                  className="mt-1.5 text-[11px] font-semibold text-[#CBA361] hover:text-[#F6E2A8] underline underline-offset-4 cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#EDE6D6]/55 hover:text-[#FFFFFF] p-0.5 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
