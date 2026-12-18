import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleCheck, Circle, Pencil, Pizza, Plus } from 'lucide-react';
import { get, patch, post, put } from '../api/client.js';
import { keys } from '../lib/queryClient.js';
import { formatMoney, parseDecimal, toInputDecimal } from '../lib/format.js';
import { PageHeading } from '../components/PageHeading.jsx';
import { Modal } from '../components/Modal.jsx';
import { AffixInput, FieldControl, FormField } from '../components/FormField.jsx';
import { ModalActions } from '../components/ModalActions.jsx';
import { Pill, StatusBadge } from '../components/StatusBadge.jsx';
import { Feedback } from '../components/Feedback.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { Switch } from '../components/Switch.jsx';
import { Stepper } from '../components/Stepper.jsx';
import { PizzaDisc } from '../components/PizzaDisc.jsx';

const pizzaBlank = { nome: '', descricao: '', preco: '', saborIds: [], ativo: true };
const flavorBlank = { nome: '', descricao: '', disponivel: true, motivo: '' };
const sizeBlank = { nome: '', quantidadeFatias: '8', multiplicadorPreco: '1,00', ativo: true };
const byMultiplier = (a, b) => Number(a.multiplicadorPreco) - Number(b.multiplicadorPreco);

function SizePrices({ items, line }) {
  return <div className="size-prices">{items.map(item => <div key={item.id}>
    <span className="price"><PizzaDisc filled={item.fatias} size={Math.min(44, 28 + item.fatias * 2)} line={line} /><span className="big-number">{formatMoney(item.preco)}</span></span>
    <small>{item.nome}, {item.fatias} fatias</small>
  </div>)}</div>;
}

export default function PizzasPage() {
  const queryClient = useQueryClient();
  const pizzasQuery = useQuery({ queryKey: keys.pizzas, queryFn: () => get('/api/pizzas/listar') });
  const flavorsQuery = useQuery({ queryKey: keys.sabores, queryFn: () => get('/api/sabores/listar') });
  const sizesQuery = useQuery({ queryKey: keys.tamanhos, queryFn: () => get('/api/tamanhos-pizza/listar') });
  const pizzas = useMemo(() => [...(pizzasQuery.data || [])].sort((a, b) => Number(b.ativo) - Number(a.ativo)), [pizzasQuery.data]);
  const flavors = flavorsQuery.data || [];
  const sizes = useMemo(() => [...(sizesQuery.data || [])].sort(byMultiplier), [sizesQuery.data]);
  const activeSizes = sizes.filter(size => size.ativo);
  const loading = pizzasQuery.isLoading || flavorsQuery.isLoading || sizesQuery.isLoading;
  const loadError = pizzasQuery.error || flavorsQuery.error || sizesQuery.error;
  const refresh = () => Promise.all([keys.pizzas, keys.sabores, keys.tamanhos].map(queryKey => queryClient.invalidateQueries({ queryKey })));

  const [modal, setModal] = useState('');
  const [editingPizza, setEditingPizza] = useState(null);
  const [editingFlavor, setEditingFlavor] = useState(null);
  const [editingSize, setEditingSize] = useState(null);
  const [returnToPizza, setReturnToPizza] = useState(false);
  const [pizzaDraft, setPizzaDraft] = useState(pizzaBlank);
  const [flavorDraft, setFlavorDraft] = useState(flavorBlank);
  const [sizeDraft, setSizeDraft] = useState(sizeBlank);
  const [history, setHistory] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const baseSize = activeSizes.find(size => Number(size.multiplicadorPreco) === 1);
  const examplePrice = Number(pizzas.find(item => item.ativo)?.preco) || 40;
  const fatiasOf = id => sizes.find(size => size.id === id)?.quantidadeFatias || 8;
  const pricesOf = pizza => pizza.precos.map(item => ({ id: item.tamanhoId, nome: item.tamanho, preco: item.preco, fatias: fatiasOf(item.tamanhoId), mult: Number(sizes.find(size => size.id === item.tamanhoId)?.multiplicadorPreco || 0) })).sort((a, b) => a.mult - b.mult);

  function close() { setModal(''); setError(''); }
  function openPizza(pizza = null) {
    setEditingPizza(pizza);
    setPizzaDraft(pizza ? { nome: pizza.nome, descricao: pizza.descricao || '', preco: toInputDecimal(pizza.preco), saborIds: pizza.sabores.map(flavor => flavor.id), ativo: pizza.ativo } : pizzaBlank);
    setModal('pizza'); setError('');
  }
  function toggleDraftFlavor(id) { setPizzaDraft(current => ({ ...current, saborIds: current.saborIds.includes(id) ? current.saborIds.filter(value => value !== id) : [...current.saborIds, id] })); }
  async function savePizza(event) {
    event.preventDefault();
    if (!pizzaDraft.saborIds.length) { setError('Escolha pelo menos um sabor.'); return; }
    setSaving(true); setError('');
    try {
      const payload = { nome: pizzaDraft.nome.trim(), descricao: pizzaDraft.descricao.trim() || null, preco: parseDecimal(pizzaDraft.preco), saborIds: pizzaDraft.saborIds };
      if (editingPizza) {
        await put(`/api/pizzas/atualizar/${editingPizza.id}`, payload);
        if (editingPizza.ativo !== pizzaDraft.ativo) await patch(`/api/pizzas/${editingPizza.id}/${pizzaDraft.ativo ? 'ativar' : 'desativar'}`);
      } else await post('/api/pizzas/cadastrar', payload);
      close(); setSuccess(editingPizza ? 'Pizza atualizada.' : 'Pizza cadastrada.'); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }

  function openFlavor(flavor = null, fromPizza = false) {
    setEditingFlavor(flavor); setReturnToPizza(fromPizza);
    setFlavorDraft(flavor ? { nome: flavor.nome, descricao: flavor.descricao || '', disponivel: flavor.disponivel, motivo: '' } : flavorBlank);
    setModal('flavor'); setError('');
  }
  function closeFlavor() { setModal(returnToPizza ? 'pizza' : ''); setReturnToPizza(false); setError(''); }
  async function saveFlavor(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { nome: flavorDraft.nome.trim(), descricao: flavorDraft.descricao.trim() || null };
      if (editingFlavor) {
        await put(`/api/sabores/atualizar/${editingFlavor.id}`, payload);
        if (editingFlavor.disponivel !== flavorDraft.disponivel) await patch(`/api/sabores/${editingFlavor.id}/disponibilidade`, { disponivel: flavorDraft.disponivel, motivo: flavorDraft.motivo.trim() || null });
      } else await post('/api/sabores/cadastrar', payload);
      setSuccess(editingFlavor ? 'Sabor atualizado.' : 'Sabor cadastrado e disponível.'); closeFlavor(); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }
  async function openFlavorHistory(flavor) {
    try { setHistory(await get(`/api/sabores/${flavor.id}/historico`)); setEditingFlavor(flavor); setModal('history'); }
    catch (problem) { setError(problem.message); }
  }

  function openSize(size = null) {
    setEditingSize(size);
    setSizeDraft(size ? { nome: size.nome, quantidadeFatias: String(size.quantidadeFatias), multiplicadorPreco: toInputDecimal(Number(size.multiplicadorPreco).toFixed(2)), ativo: size.ativo } : sizeBlank);
    setModal('size'); setError('');
  }
  async function saveSize(event) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { nome: sizeDraft.nome.trim(), quantidadeFatias: Number(sizeDraft.quantidadeFatias), multiplicadorPreco: parseDecimal(sizeDraft.multiplicadorPreco) };
      if (editingSize) {
        await put(`/api/tamanhos-pizza/atualizar/${editingSize.id}`, payload);
        if (editingSize.ativo !== sizeDraft.ativo) await patch(`/api/tamanhos-pizza/${editingSize.id}/${sizeDraft.ativo ? 'ativar' : 'desativar'}`);
      } else await post('/api/tamanhos-pizza/cadastrar', payload);
      close(); setSuccess(editingSize ? 'Tamanho atualizado.' : 'Tamanho cadastrado.'); await refresh();
    } catch (problem) { setError(problem.message); }
    finally { setSaving(false); }
  }

  const draftPrice = parseDecimal(pizzaDraft.preco) || 0;
  const pricePreview = activeSizes.map(size => ({ id: size.id, nome: size.nome, fatias: size.quantidadeFatias, preco: draftPrice * Number(size.multiplicadorPreco) }));
  const sizeFatias = Math.max(1, Math.min(16, Number(sizeDraft.quantidadeFatias) || 1));

  return <>
    <PageHeading title="Pizzas" actions={<>
      <button className="btn btn-secondary" onClick={() => openFlavor()}><Plus size={20} /> Cadastrar sabor</button>
      <button className="btn btn-primary" onClick={() => openPizza()}><Plus size={20} /> Cadastrar pizza</button>
    </>} />
    <Feedback error={!modal && (error || loadError?.message)} success={success} onDismiss={() => { setError(''); setSuccess(''); }} />

    <div className="row top">
      <div className="stack grow-2">
        {loading ? <div className="card"><p className="muted">Carregando cardápio…</p></div>
          : pizzas.length === 0 ? <div className="card"><EmptyState icon={Pizza} title="Nenhuma pizza no cardápio" message="Cadastre os sabores e os tamanhos, depois a primeira pizza." /></div>
          : pizzas.map(pizza => <article className={`card pizza-card ${pizza.ativo ? '' : 'inactive'}`} key={pizza.id}>
            <div className="pizza-head">
              <div><h2>{pizza.nome}{!pizza.ativo && <Pill tone="neutral">Fora do cardápio</Pill>}</h2><p>{pizza.sabores.map(item => item.nome).join(', ')}</p></div>
              <button className="btn btn-secondary btn-sm" onClick={() => openPizza(pizza)} aria-label={`Editar ${pizza.nome}`}><Pencil size={18} /> Editar</button>
            </div>
            {pizza.precos.length ? <SizePrices items={pricesOf(pizza)} /> : <p className="muted">Cadastre tamanhos para ver os preços.</p>}
          </article>)}

        <section className="card" style={{ gap: 12 }}>
          <div className="pizza-head" style={{ alignItems: 'center' }}><h2 style={{ flex: 1 }}>Tamanhos</h2><button className="btn btn-text btn-sm" onClick={() => openSize()}><Plus size={20} /> Cadastrar tamanho</button></div>
          <p className="muted">O preço da pizza vale para o tamanho de multiplicador 1,00. Os outros são calculados a partir dele.</p>
          {sizes.length ? <div style={{ overflowX: 'auto' }}><table className="plain-table">
            <thead><tr><th scope="col">Tamanho</th><th scope="col">Fatias</th><th scope="col">Multiplicador</th><th scope="col">Pizza de {formatMoney(examplePrice)}</th><th scope="col"><span className="visually-hidden">Ação</span></th></tr></thead>
            <tbody>{sizes.map(size => <tr key={size.id}>
              <th scope="row">{size.nome} {!size.ativo && <Pill tone="neutral">Inativo</Pill>}</th>
              <td>{size.quantidadeFatias}</td>
              <td>{Number(size.multiplicadorPreco).toFixed(2).replace('.', ',')}</td>
              <td>{formatMoney(examplePrice * Number(size.multiplicadorPreco))}</td>
              <td style={{ textAlign: 'right' }}><button className="btn btn-text btn-sm table-action" onClick={() => openSize(size)} aria-label={`Editar tamanho ${size.nome}`}>Editar</button></td>
            </tr>)}</tbody>
          </table></div> : <p className="muted">Nenhum tamanho cadastrado.</p>}
        </section>
      </div>

      <section className="card grow-1" style={{ gap: 6 }}>
        <h2 style={{ marginBottom: 6 }}>Sabores</h2>
        {flavors.length ? flavors.map(flavor => <div className="flavor-row" key={flavor.id}>
          <button className="link-btn" onClick={() => openFlavor(flavor)}>{flavor.nome}</button>
          <StatusBadge status={flavor.disponivel ? 'DISPONIVEL' : 'EM_FALTA'} />
        </div>) : <p className="muted">Nenhum sabor cadastrado.</p>}
        <p className="muted" style={{ fontSize: 15, marginTop: 8 }}>O pizzaiolo muda a disponibilidade na cozinha; aqui você também pode, abrindo o sabor. O caixa vê na hora.</p>
      </section>
    </div>

    {modal === 'pizza' && <Modal size="wide" title={editingPizza ? 'Editar pizza' : 'Cadastrar pizza'} description="Os sabores escolhidos podem ser combinados meio a meio." onClose={close}>
      <form className="modal-form" onSubmit={savePizza}>
        <FormField label="Nome"><FieldControl required maxLength={100} value={pizzaDraft.nome} onChange={event => setPizzaDraft({ ...pizzaDraft, nome: event.target.value })} placeholder="Ex.: Tradicional" /></FormField>
        <FormField label="Descrição" optional><FieldControl as="textarea" rows="2" maxLength={300} value={pizzaDraft.descricao} onChange={event => setPizzaDraft({ ...pizzaDraft, descricao: event.target.value })} /></FormField>
        <FormField label="Preço da pizza" className="half" hint={baseSize ? `Vale para o tamanho ${baseSize.nome}. Os outros são calculados.` : 'Vale para o tamanho de multiplicador 1,00.'}><AffixInput prefix="R$" inputMode="decimal" required value={pizzaDraft.preco} onChange={event => setPizzaDraft({ ...pizzaDraft, preco: event.target.value })} placeholder="0,00" /></FormField>
        <fieldset className="choice-group"><legend>Sabores</legend>
          <div className="choice-chips">{flavors.map(flavor => { const chosen = pizzaDraft.saborIds.includes(flavor.id); return <button type="button" key={flavor.id} className="choice-chip" aria-pressed={chosen} onClick={() => toggleDraftFlavor(flavor.id)}>{chosen ? <CircleCheck size={20} /> : <Circle size={20} />}<span>{flavor.nome}</span>{!flavor.disponivel && <em>em falta</em>}</button>; })}</div>
          <p className="hint">Escolha pelo menos um. Um sabor em falta pode entrar no cardápio e volta a ser vendido quando o pizzaiolo liberar.</p>
        </fieldset>
        <div className="preview"><span className="preview-title">Preço em cada tamanho</span>{pricePreview.length ? <SizePrices items={pricePreview.map(item => ({ ...item, fatias: item.fatias }))} line="#F2F4EF" /> : <p className="muted">Cadastre tamanhos para calcular os preços.</p>}</div>
        {editingPizza && <Switch checked={pizzaDraft.ativo} onChange={ativo => setPizzaDraft({ ...pizzaDraft, ativo })} label="No cardápio" description="Desligada, a pizza some do caixa mas continua no histórico." />}
        <Feedback error={error} />
        <ModalActions onCancel={close} submitLabel={editingPizza ? 'Salvar alterações' : 'Cadastrar pizza'} busy={saving} start={<button className="btn btn-text" type="button" onClick={() => openFlavor(null, true)}><Plus size={20} /> Cadastrar sabor novo</button>} />
      </form>
    </Modal>}

    {modal === 'flavor' && <Modal title={editingFlavor ? 'Editar sabor' : 'Cadastrar sabor'} description={editingFlavor ? editingFlavor.nome : 'Depois de cadastrado, escolha em quais pizzas ele entra.'} onClose={closeFlavor}>
      <form className="modal-form" onSubmit={saveFlavor}>
        <FormField label="Nome"><FieldControl required maxLength={100} value={flavorDraft.nome} onChange={event => setFlavorDraft({ ...flavorDraft, nome: event.target.value })} placeholder="Ex.: Frango com catupiry" /></FormField>
        <FormField label="Ingredientes" optional hint="Aparece para o caixa responder dúvidas do cliente."><FieldControl as="textarea" rows="3" maxLength={300} value={flavorDraft.descricao} onChange={event => setFlavorDraft({ ...flavorDraft, descricao: event.target.value })} placeholder="Ex.: Frango desfiado, catupiry, milho e orégano." /></FormField>
        {editingFlavor ? <>
          <Switch checked={flavorDraft.disponivel} onChange={disponivel => setFlavorDraft({ ...flavorDraft, disponivel })} label="Disponível" description={flavorDraft.disponivel ? 'O caixa pode vender este sabor.' : 'O caixa vê o sabor como em falta.'} />
          {editingFlavor.disponivel && !flavorDraft.disponivel && <FormField label="Motivo da falta" optional><FieldControl maxLength={200} value={flavorDraft.motivo} onChange={event => setFlavorDraft({ ...flavorDraft, motivo: event.target.value })} placeholder="Ex.: Acabou a calabresa" /></FormField>}
        </> : <p className="notice-ok"><CircleCheck size={20} />Todo sabor novo começa disponível. Quem marca a falta é o pizzaiolo, na cozinha.</p>}
        <Feedback error={error} />
        <ModalActions onCancel={closeFlavor} submitLabel={editingFlavor ? 'Salvar alterações' : 'Cadastrar sabor'} busy={saving} start={editingFlavor && <button className="btn btn-text" type="button" onClick={() => openFlavorHistory(editingFlavor)}>Ver histórico</button>} />
      </form>
    </Modal>}

    {modal === 'size' && <Modal title={editingSize ? 'Editar tamanho' : 'Cadastrar tamanho'} description="Vale para todas as pizzas do cardápio." onClose={close}>
      <form className="modal-form" onSubmit={saveSize}>
        <FormField label="Nome"><FieldControl required maxLength={50} value={sizeDraft.nome} onChange={event => setSizeDraft({ ...sizeDraft, nome: event.target.value })} placeholder="Ex.: Família" /></FormField>
        <div className="form-row">
          <Stepper label="Fatias" value={sizeDraft.quantidadeFatias} onChange={quantidadeFatias => setSizeDraft({ ...sizeDraft, quantidadeFatias })} />
          <FormField label="Multiplicador de preço" hint="1,00 é o preço cadastrado na pizza."><AffixInput suffix="×" inputMode="decimal" required value={sizeDraft.multiplicadorPreco} onChange={event => setSizeDraft({ ...sizeDraft, multiplicadorPreco: event.target.value })} /></FormField>
        </div>
        <div className="preview"><span className="preview-title">Como fica</span><div className="level-preview" style={{ gap: 16 }}><PizzaDisc filled={sizeFatias} size={56} line="#F2F4EF" /><div><p>Uma pizza de {formatMoney(examplePrice)} sai por</p><span className="big-number" style={{ fontSize: 30 }}>{formatMoney(examplePrice * (parseDecimal(sizeDraft.multiplicadorPreco) || 0))}</span></div></div></div>
        {editingSize && <Switch checked={sizeDraft.ativo} onChange={ativo => setSizeDraft({ ...sizeDraft, ativo })} label="Tamanho ativo" description="Desligado, o tamanho some do cardápio e do caixa." />}
        <Feedback error={error} />
        <ModalActions onCancel={close} submitLabel={editingSize ? 'Salvar alterações' : 'Cadastrar tamanho'} busy={saving} />
      </form>
    </Modal>}

    {modal === 'history' && <Modal title={`Disponibilidade de ${editingFlavor?.nome}`} description="Últimas mudanças registradas." onClose={() => setModal('flavor')}>
      <div className="history-list">{history.length ? history.map(entry => <div key={entry.id}>
        <StatusBadge status={entry.disponivel ? 'DISPONIVEL' : 'EM_FALTA'} />
        <span>{entry.motivo || (entry.disponivel ? 'Voltou ao cardápio' : 'Marcado em falta')}</span>
        <small>{entry.usuarioNome}, {new Date(entry.alteradoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</small>
      </div>) : <p className="muted">Nenhuma mudança de disponibilidade registrada.</p>}</div>
      <div className="modal-actions"><button className="btn btn-primary" onClick={() => setModal('flavor')}>Voltar ao sabor</button></div>
    </Modal>}
  </>;
}
