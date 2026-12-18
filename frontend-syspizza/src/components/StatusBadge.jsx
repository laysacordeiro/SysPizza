import React from 'react';

const names = {
  NORMAL: ['Em dia', 'ok'], BAIXO: ['Acabando', 'low'], ESGOTADO: ['Esgotado', 'bad'],
  DISPONIVEL: ['Disponível', 'ok'], EM_FALTA: ['Em falta', 'bad'],
  LIVRE: ['Livre', 'ok'], OCUPADA: ['Ocupada', 'low'], INATIVA: ['Inativa', 'neutral'],
};

export function Pill({ tone = 'ok', children }) {
  return <span className={`pill pill-${tone}`}>{children}</span>;
}

export function StatusBadge({ status, active, on = 'Ativo', off = 'Inativo' }) {
  if (typeof active === 'boolean') return <Pill tone={active ? 'ok' : 'neutral'}>{active ? on : off}</Pill>;
  const [label, tone] = names[status] || [status || '—', 'neutral'];
  return <Pill tone={tone}>{label}</Pill>;
}
