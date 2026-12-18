import React from 'react';

import { levelWidth, stockSituation } from '../lib/stock.js';

const tone = { NORMAL: '', BAIXO: 'low', ESGOTADO: 'bad' };

export function StockLevel({ quantity, minimum, situation = stockSituation(quantity, minimum) }) {
  return <div className="level" role="presentation"><div className={`level-fill ${tone[situation] || ''}`} style={{ width: `${levelWidth(quantity, minimum)}%` }} /><div className="level-mark" /></div>;
}
