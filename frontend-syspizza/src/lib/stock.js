// A barra vai até 3× o mínimo; a marca preta fica no mínimo (1/3 da barra)
export function levelWidth(quantity, minimum) {
  const q = Number(quantity) || 0;
  const m = Number(minimum) || 0;
  if (m <= 0) return q > 0 ? 100 : 0;
  return Math.max(0, Math.min(100, (q / m / 3) * 100));
}

export function stockSituation(quantity, minimum) {
  const q = Number(quantity) || 0;
  if (q <= 0) return 'ESGOTADO';
  return q <= (Number(minimum) || 0) ? 'BAIXO' : 'NORMAL';
}
