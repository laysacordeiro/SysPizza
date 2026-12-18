import React from 'react';

const point = (angle, radius) => `${(16 + radius * Math.sin(angle)).toFixed(2)} ${(16 - radius * Math.cos(angle)).toFixed(2)}`;

// Pizza com N fatias: mostra o tamanho e, na fila, o andamento do pedido
export function PizzaDisc({ filled, total = filled, size = 28, color = '#FFC83D', empty = '#D3DAD0', line = '#FFFFFF' }) {
  let body;
  if (filled >= total) body = <circle cx="16" cy="16" r="14" fill={color} />;
  else {
    const angle = (2 * Math.PI * filled) / total;
    body = <><circle cx="16" cy="16" r="14" fill={empty} />{filled > 0 && <path d={`M16 16L${point(0, 14)}A14 14 0 ${angle > Math.PI ? 1 : 0} 1 ${point(angle, 14)}Z`} fill={color} />}</>;
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" style={{ flex: 'none', display: 'block' }}>
    {body}
    {Array.from({ length: total }, (_, index) => <path key={index} d={`M16 16L${point((2 * Math.PI * index) / total, 16)}`} stroke={line} strokeWidth="1.8" />)}
  </svg>;
}
