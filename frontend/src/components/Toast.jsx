import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export default function Toast({ toast }) {
  if (!toast) return null;
  const Icon = toast.type === 'error' ? AlertCircle : toast.type === 'success' ? CheckCircle2 : Info;
  return (
    <div className="toast-container">
      <div className={`toast toast-${toast.type || 'info'}`}>
        <Icon size={18} />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
