import React, { useId } from 'react';
import { Minus, Plus } from 'lucide-react';

export function Stepper({ label, value, onChange, min = 1, suffix }) {
  const id = useId();
  const current = Number(value) || 0;
  return <div className="field"><label className="field-label" htmlFor={id}>{label}</label><div className="stepper">
    <button type="button" aria-label={`Diminuir ${label.toLowerCase()}`} onClick={() => onChange(String(Math.max(min, current - 1)))}><Minus size={20} /></button>
    <input id={id} type="number" inputMode="numeric" min={min} step="1" required value={value} onChange={event => onChange(event.target.value)} />
    <button type="button" aria-label={`Aumentar ${label.toLowerCase()}`} onClick={() => onChange(String(current + 1))}><Plus size={20} /></button>
    {suffix && <span>{suffix}</span>}
  </div></div>;
}
