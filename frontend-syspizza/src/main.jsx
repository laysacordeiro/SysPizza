import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Eye, EyeOff, LockKeyhole, ArrowLeft, Pizza, Check } from 'lucide-react';
import './style.css';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/$/, '');

function Logo({ dark = false }) {
  return <div className={`brand ${dark ? 'brand-dark' : ''}`}><img src="/marca.svg" alt="" /><span>SysPizza</span></div>;
}

function formatCpf(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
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

  if (user) return <main className="welcome-screen">
    <div className="welcome-top"><Logo dark /><button className="back-button" onClick={logout}><ArrowLeft size={17} /> Sair</button></div>
    <section className="welcome-card">
      <div className="success-icon"><Check size={27} strokeWidth={2.5} /></div>
      <span className="eyebrow">ACESSO AUTORIZADO</span>
      <h1>Olá, {user.nome?.split(' ')[0] || 'tudo certo'}!</h1>
      <p className="welcome-message">Em desenvolvimento...</p>
      <p className="welcome-detail">Estamos preparando esta área para você. Em breve, as ferramentas do SysPizza estarão disponíveis por aqui.</p>
      <div className="welcome-pizza"><Pizza size={18} /> <span>Seu sistema de pizzaria está quase no ponto.</span></div>
    </section>
    <footer className="welcome-footer">SysPizza <span>·</span> Gestão simples, sabor extraordinário.</footer>
  </main>;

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
