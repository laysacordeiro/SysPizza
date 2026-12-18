import React from 'react';
import { LoaderCircle } from 'lucide-react';
import { EmptyState } from './EmptyState.jsx';

// A primeira coluna é o cabeçalho da linha (th scope="row"), como no design
export function DataTable({ columns, rows, loading = false, emptyTitle, emptyMessage, rowKey = item => item.id, roomy = false, caption }) {
  if (loading) return <div className="table-card"><div className="empty"><LoaderCircle size={20} className="spin" /> Carregando…</div></div>;
  if (!rows.length) return <div className="table-card"><EmptyState title={emptyTitle} message={emptyMessage} /></div>;
  return <div className={`table-card ${roomy ? 'roomy' : ''}`}><table>
    {caption && <caption className="visually-hidden">{caption}</caption>}
    <thead><tr>{columns.map(column => <th scope="col" key={column.key} className={column.align === 'right' ? 'right' : undefined} style={column.width ? { width: column.width } : undefined}>{column.label}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={rowKey(row)}>{columns.map((column, index) => {
      const Cell = index === 0 ? 'th' : 'td';
      return <Cell key={column.key} scope={index === 0 ? 'row' : undefined} className={column.align === 'right' ? 'right' : undefined}>{column.render ? column.render(row) : row[column.key] ?? '—'}</Cell>;
    })}</tr>)}</tbody>
  </table></div>;
}
