import React, { useId } from 'react';

export function Switch({ checked, onChange, label, description }) {
  const id = useId();
  return <div className="switch-row"><div><strong id={id}>{label}</strong>{description && <span className="hint">{description}</span>}</div>
    <button type="button" role="switch" className="switch" aria-checked={checked} aria-labelledby={id} onClick={() => onChange(!checked)}><span /></button></div>;
}
