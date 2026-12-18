import { describe, expect, it } from 'vitest';
import { formatMoney, formatNumber, formatQuantity, parseDecimal, unitLabel } from './format.js';

describe('formatação', () => {
  it('mostra quantidades da API no padrão brasileiro', () => {
    expect(formatNumber('4.500')).toBe('4,5');
    expect(formatNumber('1250.000')).toBe('1.250');
    expect(formatQuantity('0.250', 'KG')).toBe('0,25 kg');
  });

  it('usa "un" para unidade, e não "unidade"', () => {
    expect(unitLabel('UNIDADE')).toBe('un');
    expect(formatQuantity('12', 'UNIDADE')).toBe('12 un');
  });

  it('formata dinheiro em reais', () => {
    expect(formatMoney(42.5).replace(/\s/g, ' ')).toBe('R$ 42,50');
  });

  it('lê decimais com vírgula ou ponto', () => {
    expect(parseDecimal('4,5')).toBe(4.5);
    expect(parseDecimal('4.5')).toBe(4.5);
    expect(parseDecimal('1.234,56')).toBe(1234.56);
    expect(parseDecimal('')).toBeNaN();
  });
});

describe('campos', () => {
  it('leva o valor da API para o campo com vírgula', async () => {
    const { toInputDecimal } = await import('./format.js');
    expect(toInputDecimal('4.500')).toBe('4,5');
    expect(toInputDecimal('1250.000')).toBe('1250');
    expect(toInputDecimal(null)).toBe('');
  });
});
