import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Minus, Package, Pencil, Plus } from 'lucide-react';
import { get, patch, post, put } from '../api/client.js';
import { keys } from '../lib/queryClient.js';
import { formatQuantity, parseDecimal, toInputDecimal, unitLabel } from '../lib/format.js';
import { Modal } from '../components/Modal.jsx';
import { AffixInput, FieldControl, FormField } from '../components/FormField.jsx';
import { ModalActions } from '../components/ModalActions.jsx';
import { PageHeading } from '../components/PageHeading.jsx';
import { FilterTabs } from '../components/FilterTabs.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { ConfirmDialog } from '../components/ConfirmDialog.jsx';
import { Segmented } from '../components/Segmented.jsx';
import { StockLevel } from '../components/StockLevel.jsx';
import { stockSituation } from '../lib/stock.js';

const categoryOptions = [['INGREDIENTES', 'Ingredientes'], ['BEBIDAS', 'Bebidas'], ['EMBALAGENS', 'Embalagens'], ['OUTROS', 'Outros']];
const unitOptions = [['KG', 'kg'], ['G', 'g'], ['L', 'L'], ['ML', 'ml'], ['UNIDADE', 'un']];
const categoryLabel = value => categoryOptions.find(option => option[0] === value)?.[1] || 'Outros';
const initialItem = { nome: '', categoria: 'INGREDIENTES', unidade: 'KG', quantidade: '', quantidadeMinima: '' };

function LevelPreview({ quantity, minimum, unit }) {
  const situation = stockSituation(quantity, minimum);
  return <div className="level-preview">
    <span className={`big-number ${situation === 'ESGOTADO' ? 'stock-qty bad' : ''}`} style={{ flex: 'none' }}>{formatQuantity(quantity, unit)}</span>
    <div className="level-block"><StockLevel quantity={quantity} minimum={minimum} situation={situation} /><span>Mínimo {formatQuantity(minimum, unit)}</span></div>
    <StatusBadge status={situation} />
  </div>;
}

export default function InventoryPage() {
  const queryClient = useQueryClient();
  const { data: items = [], isLoading: loading, error: loadError } = useQuery({ queryKey: keys.estoque, queryFn: () => get('/api/estoque/listar') });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['estoque'] });
  const [filter, setFilter] = useState('TODOS');
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [itemForm, setItemForm] = useState(initialItem);
  const [moveForm, setMoveForm] = useState({ tipo: 'ENTRADA', quantidade: '', motivo: '' });
  const [editing, setEditing] = useState(null);
  const [archiving, setArchiving] = useState(null);

  const needing = items.filter(item => item.situacao !== 'NORMAL').length;
  const visibleItems = useMemo(() => items.filter(item => {
    if (filter === 'REPOSICAO') return item.situacao !== 'NORMAL';
    return filter === 'TODOS' || filter === (item.categoria || 'OUTROS');
  }), [items, filter]);
  const tabs = [{ value: 'TODOS', label: 'Todos' }, { value: 'REPOSICAO', label: needing ? `Precisam de reposição (${needing})` : 'Precisam de reposição' }, ...categoryOptions.map(([value, label]) => ({ value, label }))];

  function openCreate() { setEditing(null); setItemForm(initialItem); setModal('item'); setError(''); }
  function openEdit(item) { setEditing(item); setItemForm({ nome: item.nome, categoria: item.categoria || 'OUTROS', unidade: item.unidade, quantidade: String(item.quantidade), quantidadeMinima: toInputDecimal(item.quantidadeMinima) }); setModal('item'); setError(''); }
  function close() { setModal(null); setError(''); }

  async function saveItem(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      if (editing) await put(`/api/estoque/atualizar/${editing.id}`, { nome: itemForm.nome.trim(), categoria: itemForm.categoria, quantidadeMinima: parseDecimal(itemForm.quantidadeMinima) });
      else await post('/api/estoque/cadastrar', { nome: itemForm.nome.trim(), categoria: itemForm.categoria, unidade: itemForm.unidade, quantidade: parseDecimal(itemForm.quantidade || '0'), quantidadeMinima: parseDecimal(itemForm.quantidadeMinima) });
      close(); setSuccess(editing ? 'Item atualizado.' : 'Item cadastrado no estoque.'); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function saveMovement(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      await post(`/api/estoque/${modal.item.id}/${moveForm.tipo === 'ENTRADA' ? 'entrada' : 'saida'}`, { quantidade: parseDecimal(moveForm.quantidade), motivo: moveForm.motivo.trim() || null });
      close(); setSuccess(moveForm.tipo === 'ENTRADA' ? 'Entrada registrada.' : 'Saída registrada.'); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function archive(item) {
    try { await patch(`/api/estoque/${item.id}/desativar`); setSuccess(`${item.nome} saiu do estoque.`); await refresh(); }
    catch (problem) { setError(problem.message); }
    finally { setArchiving(null); }
  }
  function startMovement(item, tipo) { setMoveForm({ tipo, quantidade: '', motivo: '' }); setModal({ kind: 'movement', item }); setError(''); }

  const unit = unitLabel(itemForm.unidade);
  const moveItem = modal?.kind === 'movement' ? modal.item : null;
  const moveAmount = parseDecimal(moveForm.quantidade) || 0;
  const after = moveItem ? Number(moveItem.quantidade) + (moveForm.tipo === 'ENTRADA' ? 1 : -1) * moveAmount : 0;
  const afterSituation = moveItem ? stockSituation(after, moveItem.quantidadeMinima) : null;

  return <>
    <PageHeading title="Estoque" actions={<button className="btn btn-primary" onClick={openCreate}><Plus size={20} /> Cadastrar item</button>} />
    <Feedback error={!modal && (error || loadError?.message)} success={success} onDismiss={() => { setError(''); setSuccess(''); }} />
    <FilterTabs label="Filtrar estoque" options={tabs} value={filter} onChange={setFilter} />
    {loading ? <div className="table-card"><div className="empty">Carregando estoque…</div></div>
      : visibleItems.length === 0 ? <div className="table-card"><EmptyState icon={Package} title={filter === 'REPOSICAO' ? 'Estoque em dia' : 'Nenhum item aqui'} message={filter === 'REPOSICAO' ? 'Nenhum item precisa de reposição agora.' : 'Cadastre um item para acompanhar a quantidade.'} /></div>
      : <ul className="stock-list">{visibleItems.map(item => <li className="stock-item" key={item.id}>
        <div className="stock-name"><strong>{item.nome}</strong><span>{categoryLabel(item.categoria)}</span></div>
        <span className={`big-number stock-qty ${item.situacao === 'ESGOTADO' ? 'bad' : ''}`}>{formatQuantity(item.quantidade, item.unidade)}</span>
        <div className="level-block"><StockLevel quantity={item.quantidade} minimum={item.quantidadeMinima} situation={item.situacao} /><span>Mínimo {formatQuantity(item.quantidadeMinima, item.unidade)}</span></div>
        <div className="stock-pill"><StatusBadge status={item.situacao} /></div>
        <div className="stock-actions">
          <button className="btn btn-secondary btn-sm" onClick={() => startMovement(item, 'ENTRADA')} aria-label={`Entrada de ${item.nome}`}><Plus size={20} /> Entrada</button>
          <button className="btn btn-secondary btn-sm" onClick={() => startMovement(item, 'SAIDA')} aria-label={`Saída de ${item.nome}`}><Minus size={20} /> Saída</button>
          <button className="icon-btn" onClick={() => openEdit(item)} aria-label={`Editar ${item.nome}`} title="Editar"><Pencil size={18} /></button>
        </div>
      </li>)}</ul>}
    <p className="legend">A marca na barra é o mínimo. Quando a cor não passa dela, o sistema avisa aqui e no painel.</p>

    {modal === 'item' && <Modal title={editing ? 'Editar item de estoque' : 'Cadastrar item de estoque'} description={editing ? `${editing.nome}. A quantidade muda só por entrada ou saída.` : 'Ingredientes, bebidas, embalagens ou qualquer coisa que acaba.'} onClose={close}>
      <form onSubmit={saveItem} className="modal-form">
        <FormField label="Nome"><FieldControl required maxLength={100} value={itemForm.nome} onChange={event => setItemForm({ ...itemForm, nome: event.target.value })} placeholder="Ex.: Orégano" /></FormField>
        <FormField label="Categoria"><FieldControl as="select" value={itemForm.categoria} onChange={event => setItemForm({ ...itemForm, categoria: event.target.value })}>{categoryOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</FieldControl></FormField>
        <Segmented legend="Unidade" options={unitOptions} value={itemForm.unidade} onChange={unidade => setItemForm({ ...itemForm, unidade })} disabled={Boolean(editing)} />
        <div className="form-row">
          {!editing && <FormField label="Quantidade atual"><AffixInput suffix={unit} inputMode="decimal" required value={itemForm.quantidade} onChange={event => setItemForm({ ...itemForm, quantidade: event.target.value })} placeholder="0" /></FormField>}
          <FormField label="Avisar quando chegar em"><AffixInput suffix={unit} inputMode="decimal" required value={itemForm.quantidadeMinima} onChange={event => setItemForm({ ...itemForm, quantidadeMinima: event.target.value })} placeholder="0" /></FormField>
        </div>
        <div className="preview"><span className="preview-title">Como vai aparecer</span><LevelPreview quantity={editing ? editing.quantidade : parseDecimal(itemForm.quantidade) || 0} minimum={parseDecimal(itemForm.quantidadeMinima) || 0} unit={itemForm.unidade} /></div>
        {!editing && <p className="hint">Depois do cadastro, a quantidade só muda por entrada ou saída, para ficar no histórico.</p>}
        <Feedback error={error} />
        <ModalActions onCancel={close} submitLabel={editing ? 'Salvar alterações' : 'Cadastrar item'} busy={saving} start={editing && <button type="button" className="btn btn-text danger" onClick={() => { setArchiving(editing); close(); }}>Tirar do estoque</button>} />
      </form>
    </Modal>}

    {moveItem && <Modal size="narrow" title={moveItem.nome} description={`Resta ${formatQuantity(moveItem.quantidade, moveItem.unidade)}. Mínimo ${formatQuantity(moveItem.quantidadeMinima, moveItem.unidade)}.`} onClose={close}>
      <form onSubmit={saveMovement} className="modal-form">
        <Segmented legend="Tipo de movimento" options={[['ENTRADA', 'Entrada'], ['SAIDA', 'Saída']]} value={moveForm.tipo} onChange={tipo => setMoveForm({ ...moveForm, tipo })} />
        <div className="form-row"><FormField label={moveForm.tipo === 'ENTRADA' ? 'Quanto entrou' : 'Quanto saiu'}><AffixInput suffix={unitLabel(moveItem.unidade)} inputMode="decimal" required autoFocus value={moveForm.quantidade} onChange={event => setMoveForm({ ...moveForm, quantidade: event.target.value })} /></FormField></div>
        <FormField label="Motivo" optional><FieldControl maxLength={200} value={moveForm.motivo} onChange={event => setMoveForm({ ...moveForm, motivo: event.target.value })} placeholder={moveForm.tipo === 'ENTRADA' ? 'Ex.: Compra no atacado' : 'Ex.: Perda ou consumo'} /></FormField>
        <div className="preview">
          <span className="preview-title">{moveForm.tipo === 'ENTRADA' ? 'Depois desta entrada' : 'Depois desta saída'}</span>
          {after < 0 ? <p className="preview-note bad">Não dá para tirar mais do que tem: restam {formatQuantity(moveItem.quantidade, moveItem.unidade)}.</p> : <>
            <LevelPreview quantity={after} minimum={moveItem.quantidadeMinima} unit={moveItem.unidade} />
            {moveAmount > 0 && moveItem.situacao !== 'NORMAL' && afterSituation === 'NORMAL' && <p className="preview-note">O aviso de reposição deste item sai do painel.</p>}
            {moveAmount > 0 && moveItem.situacao === 'NORMAL' && afterSituation !== 'NORMAL' && <p className="preview-note bad">O item vai aparecer no aviso de reposição do painel.</p>}
          </>}
        </div>
        <Feedback error={error} />
        <ModalActions onCancel={close} icon={moveForm.tipo === 'ENTRADA' ? Plus : Minus} submitLabel={moveForm.tipo === 'ENTRADA' ? 'Registrar entrada' : 'Registrar saída'} busy={saving} />
      </form>
    </Modal>}
    {archiving && <ConfirmDialog title={`Tirar “${archiving.nome}” do estoque?`} message="O item sai da lista e dos avisos. O histórico de movimentações continua guardado." confirmLabel="Tirar do estoque" danger onConfirm={() => archive(archiving)} onCancel={() => setArchiving(null)} />}
  </>;
}
