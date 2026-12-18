import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChefHat, LayoutDashboard, Wallet } from 'lucide-react';
import { get, post, put } from '../api/client.js';
import { keys } from '../lib/queryClient.js';
import { formatCpf, formatPhone } from '../lib/format.js';
import { PageHeading } from '../components/PageHeading.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { FieldControl, FormField } from '../components/FormField.jsx';
import { ModalActions } from '../components/ModalActions.jsx';
import { Switch } from '../components/Switch.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Feedback } from '../components/Feedback.jsx';

const blank = { nome: '', telefone: '', cpf: '', senha: '', cargo: 'CAIXA', ativo: true };
const roles = {
  CAIXA: ['Caixa', 'Mesas, pedidos e pagamentos', Wallet],
  PIZZAIOLO: ['Pizzaiolo', 'Fila da cozinha e sabores', ChefHat],
  ADMIN: ['Administradora', 'Painel completo', LayoutDashboard],
  GARCOM: ['Garçom', 'Mesas e pedidos', Wallet],
};

function RoleCards({ value, onChange, choices, stacked = false, name }) {
  return <fieldset className="choice-group"><legend>Cargo</legend><div className={`role-cards ${stacked ? 'stacked' : ''}`}>
    {choices.map(cargo => { const [label, description, Icon] = roles[cargo]; return <label className="role-card" key={cargo}>
      <input type="radio" name={name} value={cargo} checked={value === cargo} onChange={() => onChange(cargo)} /><Icon size={24} aria-hidden="true" />
      <span><strong>{label}</strong><small>{description}</small></span>
    </label>; })}
  </div></fieldset>;
}

const Pair = ({ row, children }) => row ? <div className="form-row">{children}</div> : children;

function EmployeeFields({ draft, setDraft, editing }) {
  return <>
    <Pair row={editing}>
      <FormField label="Nome"><FieldControl required maxLength={150} autoComplete="off" value={draft.nome} onChange={event => setDraft({ ...draft, nome: event.target.value })} /></FormField>
      <FormField label="Telefone"><FieldControl type="tel" required maxLength={20} value={draft.telefone} onChange={event => setDraft({ ...draft, telefone: formatPhone(event.target.value) })} placeholder="(85) 99999-0000" /></FormField>
    </Pair>
    <FormField label="CPF" hint={editing ? 'O CPF é o login e não pode ser trocado.' : 'Será o usuário para entrar no sistema.'}><FieldControl required={!editing} readOnly={editing} inputMode="numeric" minLength={14} maxLength={14} value={formatCpf(draft.cpf)} onChange={event => setDraft({ ...draft, cpf: formatCpf(event.target.value) })} placeholder="000.000.000-00" /></FormField>
    {!editing && <FormField label="Senha inicial"><FieldControl type="password" required minLength={6} maxLength={100} autoComplete="new-password" value={draft.senha} onChange={event => setDraft({ ...draft, senha: event.target.value })} placeholder="Pelo menos 6 caracteres" /></FormField>}
  </>;
}

export default function EmployeesPage() {
  const queryClient = useQueryClient();
  const { data: employees = [], isLoading: loading, error: loadError } = useQuery({ queryKey: keys.usuarios, queryFn: () => get('/api/usuarios/listar') });
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.usuarios });
  const [newDraft, setNewDraft] = useState(blank);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function create(event) {
    event.preventDefault(); setCreating(true); setCreateError('');
    try {
      await post('/api/usuarios/criar', { nome: newDraft.nome.trim(), telefone: newDraft.telefone.trim(), cpf: newDraft.cpf.replace(/\D/g, ''), senha: newDraft.senha, cargo: newDraft.cargo });
      setSuccess(`${newDraft.nome.trim()} foi cadastrado e já pode entrar.`); setNewDraft(blank); await refresh();
    } catch (problem) { setCreateError(problem.message); }
    finally { setCreating(false); }
  }
  function openEdit(user) { setEditing(user); setDraft({ nome: user.nome, telefone: formatPhone(user.telefone), cpf: user.cpf, senha: '', cargo: user.cargo, ativo: user.ativo }); setError(''); }
  function close() { setEditing(null); setError(''); }
  async function save(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      await put(`/api/usuarios/${editing.id}/atualizar`, { nome: draft.nome.trim(), telefone: draft.telefone.trim(), cargo: draft.cargo, ativo: draft.ativo });
      close(); setSuccess('Funcionário atualizado.'); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }

  const editChoices = editing && !['CAIXA', 'PIZZAIOLO'].includes(editing.cargo) ? [editing.cargo] : ['CAIXA', 'PIZZAIOLO'];
  const columns = [
    { key: 'nome', label: 'Nome', width: '30%' },
    { key: 'telefone', label: 'Telefone', width: '22%', render: row => formatPhone(row.telefone) || '—' },
    { key: 'cargo', label: 'Cargo', width: '18%', render: row => roles[row.cargo]?.[0] || row.cargo },
    { key: 'ativo', label: 'Acesso', width: '18%', render: row => <StatusBadge active={row.ativo} on="Ativo" off="Sem acesso" /> },
    { key: 'acao', label: 'Ação', render: row => <button className="btn btn-text btn-sm table-action" onClick={() => openEdit(row)} aria-label={`Editar ${row.nome}`}>Editar</button> },
  ];

  return <>
    <PageHeading title="Funcionários" />
    <Feedback error={!editing && loadError?.message} success={success} onDismiss={() => setSuccess('')} />
    <div className="row top">
      <div className="grow-2"><DataTable columns={columns} rows={employees} loading={loading} roomy caption="Funcionários" emptyTitle="Nenhum funcionário cadastrado" emptyMessage="Cadastre a equipe ao lado para liberar os acessos." /></div>
      <form className="card grow-1" onSubmit={create} aria-labelledby="novo-funcionario">
        <h2 id="novo-funcionario" style={{ fontSize: 24 }}>Cadastrar funcionário</h2>
        <EmployeeFields draft={newDraft} setDraft={setNewDraft} editing={false} />
        <RoleCards name="cargo-novo" stacked value={newDraft.cargo} onChange={cargo => setNewDraft({ ...newDraft, cargo })} choices={['CAIXA', 'PIZZAIOLO']} />
        <Feedback error={createError} />
        <button className="btn btn-primary btn-block" type="submit" disabled={creating}>{creating ? 'Cadastrando…' : 'Cadastrar funcionário'}</button>
      </form>
    </div>

    {editing && <Modal size="wide" title="Editar funcionário" description={editing.nome} onClose={close}>
      <form className="modal-form" onSubmit={save}>
        <EmployeeFields draft={draft} setDraft={setDraft} editing />
        <RoleCards name="cargo-editar" value={draft.cargo} onChange={cargo => setDraft({ ...draft, cargo })} choices={editChoices} />
        <Switch checked={draft.ativo} onChange={ativo => setDraft({ ...draft, ativo })} label="Acesso ao sistema" description={draft.ativo ? 'Ativo, pode entrar no sistema.' : 'Desligado, sai na hora e não consegue entrar de novo.'} />
        <Feedback error={error} />
        <ModalActions onCancel={close} submitLabel="Salvar alterações" busy={saving} />
      </form>
    </Modal>}
  </>;
}
