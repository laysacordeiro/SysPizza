import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Eye, EyeOff, LockKeyhole, ArrowLeft, Pizza, Check, LayoutDashboard, ClipboardList, CupSoda, Package, Armchair, UsersRound, CookingPot, Wallet, LogOut, Download, AlertTriangle, ArrowRight, RefreshCw, LoaderCircle } from 'lucide-react';
import './style.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

function Logo({ dark = false }) {
  return <div className={`brand ${dark ? 'brand-dark' : ''}`}><img src={dark ? '/marca-syspizza-fundo-escuro.svg' : '/marca-syspizza-fundo-claro.svg'} alt="SysPizza" /></div>;
}

function formatCpf(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

const adminSections = [
  { id: 'painel', label: 'Painel', icon: LayoutDashboard },
  { id: 'pedidos', label: 'Pedidos', icon: ClipboardList },
  { id: 'pizzas', label: 'Pizzas', icon: Pizza },
  { id: 'produtos', label: 'Produtos', icon: CupSoda },
  { id: 'estoque', label: 'Estoque', icon: Package },
  { id: 'mesas', label: 'Mesas', icon: Armchair },
  { id: 'funcionarios', label: 'Funcionários', icon: UsersRound }
];

const resources = {
  pizzas: { title: 'Pizzas', endpoint: '/api/pizzas/listar', columns: [['nome', 'Pizza'], ['preco', 'Preço base'], ['ativo', 'Status']] },
  produtos: { title: 'Produtos', endpoint: '/api/produtos/listar', columns: [['nome', 'Produto'], ['categoriaNome', 'Categoria'], ['preco', 'Preço'], ['ativo', 'Status']] },
  estoque: { title: 'Estoque', endpoint: '/api/estoque/listar', columns: [['nome', 'Item'], ['quantidade', 'Quantidade'], ['unidade', 'Unidade'], ['situacao', 'Situação']] },
  mesas: { title: 'Mesas', endpoint: '/api/mesas/listar', columns: [['numero', 'Mesa'], ['capacidade', 'Lugares'], ['status', 'Status']] },
  funcionarios: { title: 'Funcionários', endpoint: '/api/usuarios/listar', columns: [['nome', 'Nome'], ['cargo', 'Cargo'], ['ativo', 'Status']] },
};

async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`, { headers: { Accept: 'application/json', Authorization: `Bearer ${localStorage.getItem('syspizza.token') || ''}` } });
  if (response.status === 401) throw new Error('Sua sessão expirou. Entre novamente.');
  if (!response.ok) throw new Error('Não foi possível carregar os dados. Tente atualizar a tela.');
  return response.json();
}

function money(value) {
  return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 });
}

function Dashboard({ user, onLogout }) {
  const [section, setSection] = useState('painel');
  const [period, setPeriod] = useState('Hoje');
  const [data, setData] = useState({ alerts: [], products: [], pizzas: [], tables: [], employees: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  React.useEffect(() => {
    let active = true;
    setLoading(true); setError('');
    Promise.allSettled([
      apiGet('/api/estoque/alertas'), apiGet('/api/produtos/listar'), apiGet('/api/pizzas/listar'),
      apiGet('/api/mesas/listar'), apiGet('/api/usuarios/listar'),
    ]).then(results => {
      if (!active) return;
      const names = ['alerts', 'products', 'pizzas', 'tables', 'employees'];
      const next = {};
      results.forEach((result, index) => { next[names[index]] = result.status === 'fulfilled' ? result.value : []; });
      setData(next);
      const failed = results.filter(result => result.status === 'rejected');
      if (failed.length) setError(failed.some(result => result.reason?.message?.includes('sessão expirou')) ? 'Sua sessão expirou. Entre novamente.' : 'Alguns dados não puderam ser carregados. Verifique sua conexão e atualize o painel.');
      setLoading(false);
    });
    return () => { active = false; };
  }, [revision]);

  const activeProducts = data.products.filter(item => item.ativo).length;
  const activePizzas = data.pizzas.filter(item => item.ativo).length;
  const occupiedTables = data.tables.filter(item => item.status === 'OCUPADA').length;
  const nav = adminSections.find(item => item.id === section);
  const inventoryRoute = () => setSection('estoque');

  function panelContent() {
    if (section === 'painel') return <>
      {data.alerts.length > 0 && <section className="inventory-alert" aria-live="polite">
        <AlertTriangle size={24} />
        <strong>{loading ? 'Conferindo estoque…' : `${data.alerts.length} ${data.alerts.length === 1 ? 'item precisa' : 'itens precisam'} de reposição`}</strong>
        <div className="alert-items">{data.alerts.slice(0, 3).map(item => <span key={item.id}>{item.nome}: {item.quantidade} {String(item.unidade || '').toLowerCase()}</span>)}</div>
        <button className="alert-action" onClick={inventoryRoute}>Ver estoque <ArrowRight size={18} /></button>
      </section>}
      {error && <div className="dashboard-error" role="alert">{error}{error.includes('sessão expirou') && <button onClick={onLogout}>Entrar novamente</button>}</div>}
      <section className="dashboard-grid">
        <article className="summary-card">
          <div className="summary-head"><span>Resumo financeiro</span><span className="period-pill">{period}</span></div>
          <div className="finance-metrics">
            <div><span>Faturamento</span><strong>—</strong></div><b>−</b>
            <div><span>Custos e despesas</span><strong>—</strong></div><b>=</b>
            <div className="profit-metric"><span>Lucro</span><strong>—</strong></div>
          </div>
          <p className="module-note">As vendas e despesas aparecerão aqui quando os módulos de pedidos e pagamentos estiverem disponíveis.</p>
          <div className="operational-stats"><span><strong>{activeProducts}</strong> produtos ativos</span><span><strong>{activePizzas}</strong> pizzas ativas</span><span><strong>{occupiedTables}</strong> mesas ocupadas</span></div>
        </article>
        <article className="payment-card">
          <h2>Como pagaram</h2>
          <div className="empty-insight"><span className="empty-icon"><ClipboardList size={22} /></span><p>Os meios de pagamento serão resumidos após a integração do caixa.</p></div>
        </article>
        <article className="chart-card">
          <div className="card-heading"><h2>Faturamento dos últimos 7 dias</h2><span>Sem dados de vendas</span></div>
          <div className="chart-empty"><div className="chart-baseline" /><p>O gráfico será preenchido quando houver pedidos registrados.</p></div>
        </article>
        <article className="best-sellers-card">
          <h2>Mais vendidos hoje</h2>
          <div className="empty-insight compact"><span className="empty-icon"><Pizza size={22} /></span><p>Os itens mais vendidos aparecerão quando o módulo de pedidos estiver integrado.</p></div>
        </article>
      </section>
      <section className="quick-stats"><div><Package size={19} /><span>Itens em reposição</span><strong>{data.alerts.length}</strong></div><div><CupSoda size={19} /><span>Produtos ativos</span><strong>{activeProducts}</strong></div><div><Armchair size={19} /><span>Mesas ocupadas</span><strong>{occupiedTables} / {data.tables.length}</strong></div><div><UsersRound size={19} /><span>Funcionários ativos</span><strong>{data.employees.filter(item => item.ativo).length}</strong></div></section>
    </>;

    if (section === 'pedidos' || nav?.developing) return <section className="development-panel"><span className="development-mark">{nav && <nav.icon size={26} />}</span><span className="eyebrow">ÁREA DO SISTEMA</span><h2>{nav?.label} em desenvolvimento...</h2><p>Esta tela estará disponível em breve.</p><button className="primary-small" onClick={() => setSection('painel')}>Voltar ao painel</button></section>;

    const config = resources[section];
    if (!config) return null;
    return <ResourceList key={section} section={section} config={config} revision={revision} onReload={() => setRevision(value => value + 1)} />;
  }

  return <main className="admin-shell">
    <aside className="admin-sidebar">
      <div className="sidebar-brand"><Logo dark /></div>
      <nav className="admin-nav" aria-label="Menu principal">{adminSections.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${section === item.id ? 'active' : ''}`} onClick={() => setSection(item.id)}><Icon size={21} strokeWidth={1.9} /><span>{item.label}</span>{item.id === 'estoque' && data.alerts.length > 0 && <b className="nav-badge">{data.alerts.length}</b>}</button>; })}</nav>
      <div className="sidebar-user"><div className="user-avatar">{user.nome?.slice(0, 1)?.toUpperCase() || 'S'}</div><div className="user-ident"><strong>{user.nome || 'Administrador'}</strong><span>{user.cargo === 'ADMIN' ? 'Administradora' : user.cargo || 'Equipe SysPizza'}</span></div><button className="logout-button" aria-label="Sair" title="Sair" onClick={onLogout}><LogOut size={19} /></button></div>
    </aside>
    <section className="admin-content">
      <header className="dashboard-header"><div><span className="eyebrow">VISÃO GERAL</span><h1>{section === 'painel' ? new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()) : nav?.label}</h1></div><div className="header-actions"><label htmlFor="period-select">Período</label><select id="period-select" value={period} onChange={event => setPeriod(event.target.value)}><option>Hoje</option><option>Esta semana</option><option>Este mês</option></select><button className="pdf-button" onClick={() => window.print()}><Download size={18} /> Baixar PDF</button><button className="refresh-button" onClick={() => setRevision(value => value + 1)} title="Atualizar dados" aria-label="Atualizar dados"><RefreshCw size={18} /></button></div></header>
      {loading && <div className="loading-strip"><LoaderCircle size={15} className="spin" /> Atualizando dados do sistema…</div>}
      {panelContent()}
      <footer className="admin-footer">SysPizza <span>·</span> Gestão simples, sabor extraordinário.</footer>
    </section>
  </main>;
}

function ResourceList({ section, config, revision, onReload }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  React.useEffect(() => {
    let active = true;
    apiGet(config.endpoint).then(items => { if (active) setRows(items); }).catch(problem => { if (active) setError(problem.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [section, config.endpoint, revision]);
  const display = (key, value) => {
    if (key === 'preco') return money(value);
    if (key === 'ativo') return <span className={`status-pill ${value ? 'status-on' : 'status-off'}`}>{value ? 'Ativo' : 'Inativo'}</span>;
    if (key === 'situacao') return <span className={`status-pill ${value === 'NORMAL' ? 'status-on' : 'status-low'}`}>{value === 'BAIXO' ? 'Baixo' : value === 'ESGOTADO' ? 'Esgotado' : value || '—'}</span>;
    return value ?? '—';
  };
  return <section className="resource-panel"><div className="resource-heading"><div><span className="eyebrow">ADMINISTRAÇÃO</span><h2>{config.title}</h2></div><button className="resource-refresh" onClick={onReload}><RefreshCw size={16} /> Atualizar</button></div>{error && <div className="dashboard-error" role="alert">{error}</div>}{loading ? <div className="resource-empty"><LoaderCircle size={19} className="spin" /> Carregando dados…</div> : rows.length ? <div className="table-scroll"><table><thead><tr>{config.columns.map(([, label]) => <th key={label}>{label}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={row.id ?? index}>{config.columns.map(([key]) => <td key={key}>{display(key, row[key])}</td>)}</tr>)}</tbody></table></div> : <div className="resource-empty">Nenhum registro encontrado.</div>}</section>;
}

function App() {
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('syspizza.user') || 'null'); } catch { return null; }
  });

  async function handleSubmit(event) {
    event.preventDefault();
    if (cpf.replace(/\D/g, '').length !== 11) { setError('Informe um CPF válido com 11 dígitos.'); return; }
    if (!senha) { setError('Informe sua senha para continuar.'); return; }
    setBusy(true); setError('');
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ cpf: cpf.replace(/\D/g, ''), senha }),
      });
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) throw new Error('CPF ou senha incorretos. Confira seus dados e tente novamente.');
        if (response.status === 400) throw new Error('Confira o CPF e a senha informados.');
        throw new Error('Não foi possível entrar agora. Tente novamente em instantes.');
      }
      const data = await response.json();
      localStorage.setItem('syspizza.token', data.token);
      localStorage.setItem('syspizza.user', JSON.stringify({ id: data.id, nome: data.nome, cpf: data.cpf, cargo: data.cargo }));
      setUser({ nome: data.nome, cargo: data.cargo });
    } catch (e) {
      setError(e instanceof TypeError ? 'Não foi possível conectar ao sistema. Verifique se o servidor está disponível.' : e.message);
    } finally { setBusy(false); }
  }

  function logout() {
    localStorage.removeItem('syspizza.token'); localStorage.removeItem('syspizza.user');
    setUser(null); setSenha(''); setError('');
  }

  if (user) return user.cargo === 'ADMIN' ? <Dashboard user={user} onLogout={logout} /> : <main className="welcome-screen"><div className="welcome-top"><Logo dark /><button className="back-button" onClick={logout}><ArrowLeft size={17} /> Sair</button></div><section className="welcome-card"><div className="success-icon"><Check size={27} strokeWidth={2.5} /></div><span className="eyebrow">ACESSO AUTORIZADO</span><h1>Olá, {user.nome?.split(' ')[0] || 'tudo certo'}!</h1><p className="welcome-message">Em desenvolvimento...</p><p className="welcome-detail">As telas da sua área estarão disponíveis em breve.</p><div className="welcome-pizza"><Pizza size={18} /> <span>Seu sistema de pizzaria está quase no ponto.</span></div></section><footer className="welcome-footer">SysPizza <span>·</span> Gestão simples, sabor extraordinário.</footer></main>;

  return <main className="login-screen">
    <aside className="visual-panel" aria-label="Identidade SysPizza">
      <img className="large-mark" src="/marca-fundo-escuro.svg" alt="Símbolo SysPizza" />
    </aside>
    <section className="form-panel">
      <div className="form-content">
        <Logo />
        <div className="form-heading"><span className="eyebrow">BEM-VINDO DE VOLTA</span><h1>Entrar</h1><p>Acesse sua conta para continuar.</p></div>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="cpf">CPF</label>
          <input id="cpf" name="cpf" type="text" inputMode="numeric" autoComplete="username" placeholder="000.000.000-00" value={cpf} onChange={e => { setCpf(formatCpf(e.target.value)); if (error) setError(''); }} maxLength={14} />
          <div className="password-label"><label htmlFor="senha">Senha</label></div>
          <div className="password-wrap"><input id="senha" name="senha" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Digite sua senha" value={senha} onChange={e => { setSenha(e.target.value); if (error) setError(''); }} /><button type="button" className="reveal-button" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={19} /> : <Eye size={19} />}</button></div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="submit-button" type="submit" disabled={busy}><LockKeyhole size={17} />{busy ? 'Entrando…' : 'Entrar'}</button>
        </form>
        <p className="help-text">Esqueceu a senha? Peça ao administrador para cadastrar outra.</p>
      </div>
      <footer className="form-footer"><span>© {new Date().getFullYear()} SysPizza</span><span>Feito para quem ama servir bem.</span></footer>
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
