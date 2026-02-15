"use client";

import React, { useEffect } from "react";

export type ToastType = "success" | "error" | "info";

export type ToastState = {
  show: boolean;
  type: ToastType;
  message: string;
};

export default function Toast({
  toast,
  onClose,
  duration = 2200,
}: {
  toast: ToastState;
  onClose: () => void;
  duration?: number;
}) {
  useEffect(() => {
    if (!toast.show) return;
    const t = setTimeout(() => onClose(), duration);
    return () => clearTimeout(t);
  }, [toast.show, duration, onClose]);

  if (!toast.show) return null;

  const cls =
    toast.type === "success"
      ? "alert-success"
      : toast.type === "error"
      ? "alert-error"
      : "alert-info";

  return (
    <div className="toast toast-top toast-end z-50">
      <div className={`alert ${cls} shadow`}>
        <span className="text-sm">{toast.message}</span>
        <button className="btn btn-ghost btn-xs" onClick={onClose}>
          ✕
        </button>
      </div>
    </div>
  );
}
