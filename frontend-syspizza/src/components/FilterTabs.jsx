import React from 'react';

// Filtros em fichas (o selecionado fica verde)
export function FilterTabs({ options, value, onChange, label = 'Filtro' }) {
  return <div className="chips" role="group" aria-label={label}>{options.map(option => <button type="button" key={option.value} className="chip" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>{option.label}</button>)}</div>;
}
