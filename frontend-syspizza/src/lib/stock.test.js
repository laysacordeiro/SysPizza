import { expect, it } from 'vitest';
import { levelWidth, stockSituation } from './stock.js';

it('a barra usa 3× o mínimo como cheia', () => {
  expect(levelWidth(5, 5)).toBeCloseTo(33.33, 1);
  expect(levelWidth(30, 5)).toBe(100);
  expect(levelWidth(0, 5)).toBe(0);
  expect(levelWidth(2, 0)).toBe(100);
});

it('calcula a situação como o backend', () => {
  expect(stockSituation(0, 5)).toBe('ESGOTADO');
  expect(stockSituation(5, 5)).toBe('BAIXO');
  expect(stockSituation(5.1, 5)).toBe('NORMAL');
});
