import React, { cloneElement, isValidElement, useId } from 'react';
import { CircleAlert } from 'lucide-react';

// Rótulo, campo, dica e erro. O id do campo é ligado ao rótulo e à dica automaticamente.
export function FormField({ label, optional = false, hint, error, children, className = '' }) {
  const id = useId();
  const hintId = `${id}-dica`;
  const control = isValidElement(children) ? cloneElement(children, {
    id: children.props.id || id,
    'aria-describedby': hint || error ? hintId : undefined,
    'aria-invalid': error ? true : undefined,
  }) : children;
  return <div className={`field ${className}`}>
    <label className="field-label" htmlFor={isValidElement(children) ? control.props.id : undefined}>{label}{optional && <span className="optional"> (opcional)</span>}</label>
    {control}
    {error ? <p className="field-error" id={hintId}><CircleAlert size={16} />{error}</p> : hint && <p className="hint" id={hintId}>{hint}</p>}
  </div>;
}

export function FieldControl({ as: Element = 'input', className = '', ...props }) {
  return <Element className={`control ${className}`} {...props} />;
}

// Campo com prefixo ou sufixo dentro da caixa (R$, kg, ×)
export function AffixInput({ prefix, suffix, disabled, id, ...props }) {
  return <div className={`affix ${disabled ? 'disabled' : ''}`}>{prefix && <span aria-hidden="true">{prefix}</span>}<input id={id} disabled={disabled} {...props} />{suffix && <span aria-hidden="true">{suffix}</span>}</div>;
}
