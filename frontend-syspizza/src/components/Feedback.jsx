import React from 'react';
import { CircleAlert, CircleCheck, X } from 'lucide-react';

export function Feedback({ error, success, onDismiss }) {
  if (!error && !success) return null;
  return <div className={`feedback ${error ? 'feedback-error' : 'feedback-success'}`} role={error ? 'alert' : 'status'}>
    {error ? <CircleAlert size={20} /> : <CircleCheck size={20} />}<span>{error || success}</span>
    {onDismiss && <button type="button" onClick={onDismiss} aria-label="Fechar aviso"><X size={18} /></button>}
  </div>;
}
