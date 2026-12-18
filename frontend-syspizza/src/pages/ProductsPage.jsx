import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Plus, Tags } from 'lucide-react';
import { get, patch, post, put } from '../api/client.js';
import { keys } from '../lib/queryClient.js';
import { formatMoney, parseDecimal, toInputDecimal } from '../lib/format.js';
import { PageHeading } from '../components/PageHeading.jsx';
import { FilterTabs } from '../components/FilterTabs.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { Modal } from '../components/Modal.jsx';
import { AffixInput, FieldControl, FormField } from '../components/FormField.jsx';
import { ModalActions } from '../components/ModalActions.jsx';
import { Pill, StatusBadge } from '../components/StatusBadge.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { Switch } from '../components/Switch.jsx';

const initialProduct = { categoriaId: '', nome: '', descricao: '', preco: '', ativo: true };
const plural = count => count === 0 ? 'Sem produtos' : `${count} ${count === 1 ? 'produto' : 'produtos'}`;

export default function ProductsPage() {
  const queryClient = useQueryClient();
  const productsQuery = useQuery({ queryKey: keys.produtos, queryFn: () => get('/api/produtos/listar') });
  const categoriesQuery = useQuery({ queryKey: keys.categorias, queryFn: () => get('/api/categorias/listar') });
  const products = useMemo(() => productsQuery.data || [], [productsQuery.data]);
  const categories = useMemo(() => categoriesQuery.data || [], [categoriesQuery.data]);
  const loading = productsQuery.isLoading || categoriesQuery.isLoading;
  const loadError = productsQuery.error || categoriesQuery.error;
  const refresh = () => Promise.all([keys.produtos, keys.categorias].map(queryKey => queryClient.invalidateQueries({ queryKey })));

  const [situation, setSituation] = useState('TODOS');
  const [categoryFilter, setCategoryFilter] = useState('TODAS');
  const [modal, setModal] = useState('');
  const [draft, setDraft] = useState(initialProduct);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [renaming, setRenaming] = useState(null);
  const [renameText, setRenameText] = useState('');

  const visible = useMemo(() => products.filter(product => {
    if (situation === 'ATIVOS' && !product.ativo) return false;
    if (situation === 'INATIVOS' && product.ativo) return false;
    return categoryFilter === 'TODAS' || String(product.categoriaId) === categoryFilter;
  }), [products, situation, categoryFilter]);
  const categoryTabs = [{ value: 'TODAS', label: 'Todas' }, ...categories.filter(category => category.ativo).map(category => ({ value: String(category.id), label: category.nome }))];
  const countIn = category => products.filter(product => product.categoriaId === category.id).length;

  function close() { setModal(''); setError(''); setRenaming(null); }
  function openNew() { setEditing(null); setDraft({ ...initialProduct, categoriaId: categories.find(category => category.ativo)?.id?.toString() || '' }); setModal('product'); setError(''); }
  function openEdit(product) { setEditing(product); setDraft({ categoriaId: String(product.categoriaId), nome: product.nome, descricao: product.descricao || '', preco: toInputDecimal(product.preco), ativo: product.ativo }); setModal('product'); setError(''); }

  async function saveProduct(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { categoriaId: Number(draft.categoriaId), nome: draft.nome.trim(), descricao: draft.descricao.trim() || null, preco: parseDecimal(draft.preco), ativo: draft.ativo };
      if (editing) await put(`/api/produtos/atualizar/${editing.id}`, payload);
      else await post('/api/produtos/cadastrar', payload);
      close(); setSuccess(editing ? 'Produto atualizado.' : 'Produto cadastrado.'); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function addCategory(event) {
    event.preventDefault(); setSaving(true); setError('');
    try { await post('/api/categorias/cadastrar', { nome: categoryName.trim() }); setCategoryName(''); await refresh(); }
    catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function saveCategoryName(event, category) {
    event.preventDefault(); setSaving(true); setError('');
    try { await put(`/api/categorias/atualizar/${category.id}`, { nome: renameText.trim() }); setRenaming(null); await refresh(); }
    catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function toggleCategory(category) {
    setError('');
    try { await patch(`/api/categorias/${category.id}/${category.ativo ? 'desativar' : 'ativar'}`); await refresh(); }
    catch (problem) { setError(problem.message); }
  }

  const columns = [
    { key: 'nome', label: 'Produto', width: '34%' },
    { key: 'categoriaNome', label: 'Categoria', width: '20%' },
    { key: 'preco', label: 'Preço', align: 'right', width: '14%', render: row => formatMoney(row.preco) },
    { key: 'status', label: 'Situação', width: '18%', render: row => <StatusBadge active={row.ativo} on="À venda" off="Inativo" /> },
    { key: 'acoes', label: 'Ação', render: row => <button className="btn btn-text btn-sm table-action" onClick={() => openEdit(row)} aria-label={`Editar ${row.nome}`}>Editar</button> },
  ];

  return <>
    <PageHeading title="Produtos" actions={<>
      <button className="btn btn-secondary" onClick={() => { setModal('categories'); setError(''); }}><Tags size={20} /> Gerenciar categorias</button>
      <button className="btn btn-primary" onClick={openNew}><Plus size={20} /> Cadastrar produto</button>
    </>} />
    <Feedback error={!modal && (error || loadError?.message)} success={success} onDismiss={() => { setError(''); setSuccess(''); }} />
    <div className="toolbar">
      <FilterTabs label="Categoria" options={categoryTabs} value={categoryFilter} onChange={setCategoryFilter} />
      <div className="spacer" />
      <label className="inline-select">Situação<FieldControl as="select" value={situation} onChange={event => setSituation(event.target.value)}><option value="TODOS">Todos</option><option value="ATIVOS">À venda</option><option value="INATIVOS">Inativos</option></FieldControl></label>
    </div>
    <DataTable columns={columns} rows={visible} loading={loading} caption="Produtos" emptyTitle="Nenhum produto nesta seleção" emptyMessage="Cadastre um produto ou escolha outra categoria." />

    {modal === 'product' && <Modal title={editing ? 'Editar produto' : 'Cadastrar produto'} description="Bebidas, açaí, sorvetes e adicionais. Pizzas têm cadastro próprio." onClose={close}>
      <form className="modal-form" onSubmit={saveProduct}>
        <FormField label="Categoria" hint="Só aparecem as categorias ativas."><FieldControl as="select" required value={draft.categoriaId} onChange={event => setDraft({ ...draft, categoriaId: event.target.value })}><option value="">Escolha uma categoria</option>{categories.filter(category => category.ativo || String(category.id) === draft.categoriaId).map(category => <option key={category.id} value={category.id}>{category.nome}{!category.ativo ? ' (inativa)' : ''}</option>)}</FieldControl></FormField>
        <FormField label="Nome"><FieldControl required maxLength={100} value={draft.nome} onChange={event => setDraft({ ...draft, nome: event.target.value })} placeholder="Ex.: Coca-Cola 600ml" /></FormField>
        <FormField label="Descrição" optional><FieldControl as="textarea" rows="3" maxLength={300} value={draft.descricao} onChange={event => setDraft({ ...draft, descricao: event.target.value })} placeholder="Ex.: Garrafa de vidro, servida gelada." /></FormField>
        <FormField label="Preço" hint="Pedidos já feitos guardam o preço antigo." className="half"><AffixInput prefix="R$" inputMode="decimal" required value={draft.preco} onChange={event => setDraft({ ...draft, preco: event.target.value })} placeholder="0,00" /></FormField>
        <Switch checked={draft.ativo} onChange={ativo => setDraft({ ...draft, ativo })} label="À venda" description="Desligado, o produto some do caixa mas continua no histórico." />
        <Feedback error={error} />
        <ModalActions onCancel={close} submitLabel={editing ? 'Salvar alterações' : 'Cadastrar produto'} busy={saving} />
      </form>
    </Modal>}

    {modal === 'categories' && <Modal size="wide" title="Categorias" description="Organizam os produtos no caixa e nos relatórios." onClose={close}>
      <div className="modal-form">
        <form className="field" onSubmit={addCategory}>
          <label className="field-label" htmlFor="nova-categoria">Nova categoria</label>
          <div className="category-add"><FieldControl id="nova-categoria" required maxLength={100} value={categoryName} onChange={event => setCategoryName(event.target.value)} placeholder="Ex.: Sobremesas" /><button className="btn btn-primary" disabled={saving}><Plus size={20} /> Adicionar</button></div>
          <p className="hint">Não pode repetir um nome que já existe, mesmo com letras diferentes.</p>
        </form>
        <Feedback error={error} />
        <div>{categories.map(category => <div className="category-row" key={category.id}>
          {renaming === category.id
            ? <form className="category-rename" onSubmit={event => saveCategoryName(event, category)}><FieldControl aria-label={`Novo nome de ${category.nome}`} required maxLength={100} autoFocus value={renameText} onChange={event => setRenameText(event.target.value)} /><button type="submit" className="icon-btn" aria-label="Salvar nome" disabled={saving}><Check size={18} /></button><button type="button" className="btn btn-text btn-sm" onClick={() => setRenaming(null)}>Cancelar</button></form>
            : <>
              <div><strong>{category.nome}</strong><small>{plural(countIn(category))}</small></div>
              <Pill tone={category.ativo ? 'ok' : 'neutral'}>{category.ativo ? 'Ativa' : 'Inativa'}</Pill>
              <button className="btn btn-text btn-sm" onClick={() => { setRenaming(category.id); setRenameText(category.nome); }}>Renomear</button>
              <button className="btn btn-secondary btn-sm" onClick={() => toggleCategory(category)}>{category.ativo ? 'Desativar' : 'Ativar'}</button>
            </>}
        </div>)}</div>
        <p className="hint">Desativar uma categoria tira os produtos dela do caixa. Nada é apagado.</p>
        <div className="modal-actions"><button className="btn btn-primary" onClick={close}><Check size={20} /> Concluir</button></div>
      </div>
    </Modal>}
  </>;
}
