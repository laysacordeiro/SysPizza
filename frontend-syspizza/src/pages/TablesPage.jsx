import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Armchair, Pencil, Plus } from 'lucide-react';
import { get, patch, post, put } from '../api/client.js';
import { keys } from '../lib/queryClient.js';
import { PageHeading } from '../components/PageHeading.jsx';
import { Modal } from '../components/Modal.jsx';
import { FieldControl, FormField } from '../components/FormField.jsx';
import { ModalActions } from '../components/ModalActions.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { Stepper } from '../components/Stepper.jsx';

const statusActions = { LIVRE: ['desativar', 'Desativar mesa'], INATIVA: ['ativar', 'Ativar mesa'], OCUPADA: ['liberar', 'Liberar mesa'] };
const statusWords = { desativar: 'desativada', ativar: 'ativada', liberar: 'liberada' };

export default function TablesPage() {
  const queryClient = useQueryClient();
  const { data: tables = [], isLoading: loading, error: loadError } = useQuery({ queryKey: keys.mesas, queryFn: () => get('/api/mesas/listar') });
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.mesas });
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState({ numero: '', capacidade: '4' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const nextNumber = tables.reduce((max, table) => Math.max(max, table.numero), 0) + 1;
  function close() { setModal(false); setError(''); }
  function openCreate() { setEditing(null); setDraft({ numero: String(nextNumber), capacidade: '4' }); setModal(true); setError(''); }
  function openEdit(table) { setEditing(table); setDraft({ numero: String(table.numero), capacidade: String(table.capacidade) }); setModal(true); setError(''); }
  async function save(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await put(`/api/mesas/atualizar/${editing.id}`, { capacidade: Number(draft.capacidade) });
      else await post('/api/mesas/cadastrar', { numero: Number(draft.numero), capacidade: Number(draft.capacidade) });
      close(); setSuccess(editing ? `Mesa ${editing.numero} atualizada.` : `Mesa ${draft.numero} cadastrada como livre.`); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function changeStatus(table, action) {
    setSaving(true); setError('');
    try { await patch(`/api/mesas/${table.id}/${action}`); close(); setSuccess(`Mesa ${table.numero} ${statusWords[action]}.`); await refresh(); }
    catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }

  const action = editing && statusActions[editing.status];
  return <>
    <PageHeading title="Mesas" actions={<button className="btn btn-primary" onClick={openCreate}><Plus size={20} /> Cadastrar mesa</button>} />
    <p className="page-note">O número é fixo: depois de cadastrado, só a quantidade de lugares pode mudar.</p>
    <Feedback error={!modal && (error || loadError?.message)} success={success} onDismiss={() => { setError(''); setSuccess(''); }} />
    {loading ? <p className="muted">Carregando mesas…</p> : tables.length ? <div className="tables-grid">{tables.map(table => <article className={`table-tile ${table.status === 'INATIVA' ? 'inactive' : ''}`} key={table.id}>
      <span className="big-number" aria-label={`Mesa ${table.numero}`}>{table.numero}</span>
      <div><strong>{table.capacidade} lugares</strong><StatusBadge status={table.status} /></div>
      <button className="icon-btn" aria-label={`Editar mesa ${table.numero}`} onClick={() => openEdit(table)}><Pencil size={18} /></button>
    </article>)}</div> : <div className="table-card"><EmptyState icon={Armchair} title="Nenhuma mesa cadastrada" message="Cadastre as mesas do salão para elas aparecerem no caixa." /></div>}

    {modal && <Modal title={editing ? `Editar mesa ${editing.numero}` : 'Cadastrar mesa'} description={editing ? 'Só a quantidade de lugares pode mudar.' : 'A mesa começa livre e aparece para o caixa.'} onClose={close}>
      <form className="modal-form" onSubmit={save}>
        <div className="form-row">
          <FormField label="Número" hint="Não muda depois de cadastrado."><FieldControl type="number" inputMode="numeric" min="1" step="1" required disabled={Boolean(editing)} value={draft.numero} onChange={event => setDraft({ ...draft, numero: event.target.value })} /></FormField>
          <Stepper label="Lugares" value={draft.capacidade} onChange={capacidade => setDraft({ ...draft, capacidade })} suffix="pessoas" />
        </div>
        {editing?.status === 'OCUPADA' && <p className="hint">Mesa ocupada não pode ser desativada. Libere primeiro, se o atendimento já acabou.</p>}
        <Feedback error={error} />
        <ModalActions onCancel={close} submitLabel={editing ? 'Salvar alterações' : 'Cadastrar mesa'} busy={saving} start={action && <button type="button" className={`btn btn-text ${action[0] === 'desativar' ? 'danger' : ''}`} disabled={saving} onClick={() => changeStatus(editing, action[0])}>{action[1]}</button>} />
      </form>
    </Modal>}
  </>;
}
