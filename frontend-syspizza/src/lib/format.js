const moneyFormat = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const quantityFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 });

export const UNIT_LABELS = { KG: 'kg', G: 'g', L: 'L', ML: 'ml', UNIDADE: 'un' };

export function formatMoney(value) {
  return moneyFormat.format(Number(value || 0));
}

// "4.500" vindo da API vira "4,5"
export function formatNumber(value) {
  return quantityFormat.format(Number(value || 0));
}

export function unitLabel(unit) {
  return UNIT_LABELS[unit] || String(unit || '').toLowerCase();
}

export function formatQuantity(value, unit) {
  return `${formatNumber(value)} ${unitLabel(unit)}`.trim();
}

// Aceita "4,5", "4.5" e "1.234,5" e devolve número (ou NaN)
export function parseDecimal(input) {
  if (typeof input === 'number') return input;
  const text = String(input ?? '').trim().replace(/\s/g, '');
  if (!text) return NaN;
  const normalized = text.includes(',') ? text.replace(/\./g, '').replace(',', '.') : text;
  return Number(normalized);
}

export function formatCpf(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 11);
  return digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function formatPhone(value) {
  const digits = String(value || '').replace(/\D/g, '').slice(0, 11);
  if (digits.length < 3) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, digits.length - 4)}-${digits.slice(-4)}`;
}

// Valor da API para dentro de um campo: 4.500 → "4,5"
export function toInputDecimal(value) {
  if (value === null || value === undefined || value === '') return '';
  return String(Number(value)).replace('.', ',');
}
