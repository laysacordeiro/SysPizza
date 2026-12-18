import React from 'react';
import { Search } from 'lucide-react';

export function EmptyState({ title = 'Nada por aqui ainda', message = 'Ajuste os filtros ou cadastre o primeiro item.', icon: Icon = Search }) {
  return <div className="empty"><span className="empty-icon"><Icon size={20} /></span><strong>{title}</strong><p>{message}</p></div>;
}
