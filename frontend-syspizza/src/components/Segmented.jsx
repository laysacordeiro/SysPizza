import React from 'react';

export function Segmented({ legend, options, value, onChange, disabled = false }) {
  return <fieldset className="segmented"><legend>{legend}</legend><div>{options.map(([optionValue, label]) => <button type="button" key={optionValue} aria-pressed={value === optionValue} disabled={disabled && value !== optionValue} onClick={() => onChange(optionValue)}>{label}</button>)}</div></fieldset>;
}
