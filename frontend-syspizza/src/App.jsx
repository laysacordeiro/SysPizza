import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { ClipboardList, LogOut, Pizza } from 'lucide-react';
import { get } from './api/client.js';
import { AuthProvider, homeFor, useAuth } from './auth/AuthContext.jsx';
import { RequireRole } from './auth/RequireRole.jsx';
import { AdminLayout } from './components/AdminLayout.jsx';
import { Logo } from './components/Logo.jsx';
import { PageHeading } from './components/PageHeading.jsx';
import { keys, queryClient } from './lib/queryClient.js';
import { useRealtime } from './realtime/useRealtime.js';
import LoginPage from './pages/LoginPage.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import InventoryPage from './pages/InventoryPage.jsx';
import PizzasPage from './pages/PizzasPage.jsx';
import TablesPage from './pages/TablesPage.jsx';
import EmployeesPage from './pages/EmployeesPage.jsx';

function DevelopmentPage({ name, message }) {
  const navigate = useNavigate();
  return <><PageHeading title={name} /><section className="placeholder"><span className="empty-icon"><ClipboardList size={20} /></span><h2>Em construção</h2><p>{message}</p><button className="btn btn-secondary" onClick={() => navigate('/admin')}>Voltar ao painel</button></section></>;
}

function AdminArea() {
  const { user, logout } = useAuth();
  const realtime = useRealtime(user);
  const { data: alerts = [] } = useQuery({ queryKey: keys.alertas, queryFn: () => get('/api/estoque/alertas') });
  return <AdminLayout user={user} onLogout={logout} alertsCount={alerts.length} realtime={realtime}><Outlet /></AdminLayout>;
}

function TeamWelcome() {
  const { user, logout } = useAuth();
  const area = user.cargo === 'PIZZAIOLO' ? 'A fila da cozinha e o controle de sabores' : 'As mesas, os pedidos e o caixa';
  return <div className="team"><header className="team-top"><Logo dark /><button className="btn btn-text" onClick={logout}><LogOut size={20} /> Sair</button></header>
    <main><section className="placeholder"><span className="empty-icon"><Pizza size={20} /></span><h1>Olá, {user.nome?.split(' ')[0] || 'tudo certo'}!</h1><p>{area} chegam junto com o módulo de pedidos. Por enquanto, seu acesso está liberado.</p></section></main></div>;
}

function Home() {
  const { user } = useAuth();
  return <Navigate to={homeFor(user)} replace />;
}

export function AppRoutes() {
  return <Routes>
    <Route path="/entrar" element={<LoginPage />} />
    <Route path="/admin" element={<RequireRole roles={['ADMIN']}><AdminArea /></RequireRole>}>
      <Route index element={<AdminDashboard />} />
      <Route path="pizzas" element={<PizzasPage />} />
      <Route path="produtos" element={<ProductsPage />} />
      <Route path="estoque" element={<InventoryPage />} />
      <Route path="mesas" element={<TablesPage />} />
      <Route path="funcionarios" element={<EmployeesPage />} />
      <Route path="pedidos" element={<DevelopmentPage name="Pedidos" message="O histórico de pedidos aparece aqui quando o módulo de pedidos estiver pronto." />} />
    </Route>
    <Route path="/equipe" element={<RequireRole roles={['CAIXA', 'PIZZAIOLO', 'GARCOM']}><TeamWelcome /></RequireRole>} />
    <Route path="/" element={<Home />} />
    <Route path="*" element={<Home />} />
  </Routes>;
}

export default function App() {
  return <QueryClientProvider client={queryClient}><BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter></QueryClientProvider>;
}
