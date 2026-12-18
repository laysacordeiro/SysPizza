import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { post } from '../api/client.js';
import { homeFor, useAuth } from '../auth/AuthContext.jsx';
import { Logo } from '../components/Logo.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { FieldControl, FormField } from '../components/FormField.jsx';
import { formatCpf } from '../lib/format.js';

export default function LoginPage() {
  const { user, notice, login } = useAuth();
  const location = useLocation();
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Depois de entrar, volta para a página que a pessoa tentou abrir (se o cargo permitir)
  if (user) {
    const from = location.state?.from;
    return <Navigate to={from && from.startsWith(homeFor(user)) ? from : homeFor(user)} replace />;
  }

  async function submit(event) {
    event.preventDefault();
    if (cpf.replace(/\D/g, '').length !== 11) { setError('Informe um CPF com 11 dígitos.'); return; }
    if (!senha) { setError('Informe sua senha para continuar.'); return; }
    setBusy(true); setError('');
    try {
      const data = await post('/api/auth/login', { cpf: cpf.replace(/\D/g, ''), senha }, { auth: false });
      const nextUser = { id: data.id, nome: data.nome, cpf: data.cpf, cargo: data.cargo };
      login(data.token, nextUser);
    } catch (problem) {
      setError(problem.message === 'Não foi possível concluir a operação.' ? 'CPF ou senha incorretos.' : problem.message);
    } finally { setBusy(false); }
  }

  return <main className="login">
    <div className="login-art"><img src="/marca-fundo-escuro.svg" alt="" /></div>
    <section className="login-form">
      <Logo />
      <h1>Entrar</h1>
      {notice && !error && <Feedback error={notice} />}
      <form onSubmit={submit} noValidate>
        <FormField label="CPF"><FieldControl name="cpf" inputMode="numeric" autoComplete="username" placeholder="000.000.000-00" value={cpf} maxLength={14} onChange={event => { setCpf(formatCpf(event.target.value)); setError(''); }} /></FormField>
        <FormField label="Senha"><PasswordInput visible={visible} onToggle={() => setVisible(!visible)} value={senha} onChange={event => { setSenha(event.target.value); setError(''); }} /></FormField>
        <Feedback error={error} />
        <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <p className="muted">Esqueceu a senha? Peça ao administrador para cadastrar outra.</p>
    </section>
  </main>;
}

function PasswordInput({ visible, onToggle, id, ...props }) {
  return <div className="affix"><input id={id} name="senha" type={visible ? 'text' : 'password'} autoComplete="current-password" {...props} /><button type="button" aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'} onClick={onToggle}>{visible ? <EyeOff size={20} /> : <Eye size={20} />}</button></div>;
}
