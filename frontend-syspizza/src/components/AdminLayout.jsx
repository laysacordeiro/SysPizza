import React from 'react';
import { NavLink } from 'react-router-dom';
import { Armchair, ClipboardList, CupSoda, LayoutDashboard, LogOut, Package, Pizza, UsersRound } from 'lucide-react';
import { Logo } from './Logo.jsx';

// eslint-disable-next-line react-refresh/only-export-components
export const sections = [
  { id: 'painel', path: '/admin', label: 'Painel', icon: LayoutDashboard },
  { id: 'pedidos', path: '/admin/pedidos', label: 'Pedidos', icon: ClipboardList },
  { id: 'pizzas', path: '/admin/pizzas', label: 'Pizzas', icon: Pizza },
  { id: 'produtos', path: '/admin/produtos', label: 'Produtos', icon: CupSoda },
  { id: 'estoque', path: '/admin/estoque', label: 'Estoque', icon: Package },
  { id: 'mesas', path: '/admin/mesas', label: 'Mesas', icon: Armchair },
  { id: 'funcionarios', path: '/admin/funcionarios', label: 'Funcionários', icon: UsersRound },
];

const roleNames = { ADMIN: 'Administradora', CAIXA: 'Caixa', PIZZAIOLO: 'Pizzaiolo', GARCOM: 'Garçom' };

export function AdminLayout({ user, onLogout, alertsCount = 0, realtime = false, children }) {
  return <div className="admin-shell">
    <aside className="sidebar">
      <div className="sidebar-brand"><Logo dark /></div>
      <nav className="nav" aria-label="Administração">
        {sections.map(({ id, path, label, icon: Icon }) => <NavLink key={id} to={path} end={id === 'painel'} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <Icon size={20} aria-hidden="true" /><span>{label}</span>
          {id === 'estoque' && alertsCount > 0 && <span className="nav-badge" aria-label={`${alertsCount} ${alertsCount === 1 ? 'item precisa' : 'itens precisam'} de reposição`}>{alertsCount}</span>}
        </NavLink>)}
      </nav>
      <span className={`live-status ${realtime ? 'on' : ''}`} role="status">{realtime ? 'Avisos ao vivo' : 'Avisos desconectados'}</span>
      <div className="sidebar-user">
        <div><strong>{user.nome || 'Administrador'}</strong><span>{roleNames[user.cargo] || 'Equipe SysPizza'}</span></div>
        <button type="button" aria-label="Sair" title="Sair" onClick={onLogout}><LogOut size={20} /></button>
      </div>
    </aside>
    <main className="admin-main">{children}</main>
  </div>;
}
