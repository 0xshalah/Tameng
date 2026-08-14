"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type ToastKind = "success" | "error";

interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
  ttl: number;
}

const ToastContext = createContext<(message: string, kind?: ToastKind) => void>(
  () => {},
);

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((message: string, kind: ToastKind = "success") => {
    const ttl = Math.min(7000, Math.max(2000, message.length * 50));
    setToast({ id: Date.now(), message, kind, ttl });
  }, []);

  const dismiss = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast || toast.kind === "error") return;
    timerRef.current = setTimeout(() => setToast(null), toast.ttl);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [toast]);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 left-4 right-4 z-[70] flex flex-col items-center sm:left-auto sm:right-6 sm:items-end"
      >
        {toast && (
          <div
            key={toast.id}
            role={toast.kind === "error" ? "alert" : "status"}
            className={`toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] sm:w-auto ${
              toast.kind === "error"
                ? "border-pink/60 bg-[#2b1226] text-white"
                : "border-hairline bg-night text-white"
            }`}
          >
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={dismiss}
              aria-label="Tutup notifikasi"
              className="rounded px-1.5 font-mono text-muted-dark transition-colors hover:text-white"
            >
              ✕
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
