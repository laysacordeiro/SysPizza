import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Download, LoaderCircle, TriangleAlert } from 'lucide-react';
import { get } from '../api/client.js';
import { keys } from '../lib/queryClient.js';
import { formatNumber, formatQuantity } from '../lib/format.js';
import { Feedback } from '../components/Feedback.jsx';
import { PageHeading } from '../components/PageHeading.jsx';
import { EmptyState } from '../components/EmptyState.jsx';

const list = (queryKey, path) => ({ queryKey, queryFn: () => get(path) });
const today = () => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date()).replace('-feira', '');

function alertText(item) {
  if (Number(item.quantidade) <= 0) return `${item.nome}: esgotado`;
  // "restam 6" para unidades, "restam 4,5 kg" para o resto
  return `${item.nome}: restam ${item.unidade === 'UNIDADE' ? formatNumber(item.quantidade) : formatQuantity(item.quantidade, item.unidade)}`;
}

export default function AdminDashboard() {
  const queries = [
    useQuery(list(keys.alertas, '/api/estoque/alertas')),
    useQuery(list(keys.produtos, '/api/produtos/listar')),
    useQuery(list(keys.pizzas, '/api/pizzas/listar')),
    useQuery(list(keys.mesas, '/api/mesas/listar')),
    useQuery(list(keys.usuarios, '/api/usuarios/listar')),
  ];
  const [alerts, products, pizzas, tables, employees] = queries.map(query => query.data || []);
  const loading = queries.some(query => query.isLoading);
  const error = queries.some(query => query.isError) ? 'Alguns dados não puderam ser carregados. Atualize a página para tentar de novo.' : '';
  const count = (items, test) => items.filter(test).length;

  return <>
    <PageHeading title={today()} className="date" actions={<button className="btn btn-secondary" onClick={() => window.print()}><Download size={20} /> Baixar PDF</button>} />
    {loading && <p className="loading-line"><LoaderCircle size={16} className="spin" /> Carregando o painel…</p>}
    <Feedback error={error} />
    {alerts.length > 0 && <section className="stock-banner" aria-label="Reposição de estoque">
      <TriangleAlert size={22} />
      <strong>{alerts.length} {alerts.length === 1 ? 'item precisa' : 'itens precisam'} de reposição</strong>
      {alerts.slice(0, 3).map(item => <span key={item.id}>{alertText(item)}</span>)}
      {alerts.length > 3 && <span>e mais {alerts.length - 3}</span>}
      <div className="spacer" />
      <Link className="btn btn-secondary btn-sm" to="/admin/estoque"><ArrowRight size={20} /> Ver estoque</Link>
    </section>}

    <div className="row">
      <section className="card grow-2" style={{ justifyContent: 'center', gap: 18 }} aria-label="Resumo do dia">
        <div className="equation">
          <div className="metric"><span>Faturamento</span><span className="big-number">—</span></div>
          <span className="operator" aria-hidden="true">−</span>
          <div className="metric"><span>Custos e despesas</span><span className="big-number">—</span></div>
          <span className="operator" aria-hidden="true">=</span>
          <div className="metric profit"><span>Lucro</span><span className="big-number">—</span></div>
        </div>
        <p className="muted">Os valores aparecem quando o módulo de pedidos e pagamentos estiver pronto.</p>
        <div className="quick-stats">
          <span><strong>{count(products, item => item.ativo)}</strong> produtos à venda</span>
          <span><strong>{count(pizzas, item => item.ativo)}</strong> pizzas no cardápio</span>
          <span><strong>{count(tables, item => item.status === 'OCUPADA')}</strong> de {tables.length} mesas ocupadas</span>
          <span><strong>{count(employees, item => item.ativo)}</strong> funcionários com acesso</span>
        </div>
      </section>
      <section className="card grow-1" style={{ gap: 9 }}>
        <h2>Como pagaram</h2>
        {['Pix', 'Crédito', 'Débito', 'Dinheiro'].map(name => <div className="list-line" key={name}><span>{name}</span><span>—</span></div>)}
      </section>
    </div>

    <div className="row">
      <section className="card grow-2" style={{ gap: 20 }}>
        <h2>Faturamento dos últimos 7 dias</h2>
        <div className="chart-empty"><p>O gráfico aparece quando houver pedidos pagos.</p></div>
      </section>
      <section className="card grow-1">
        <h2>Mais vendidos hoje</h2>
        <EmptyState title="Sem vendas ainda" message="Os itens mais pedidos do dia aparecem aqui." />
      </section>
    </div>
  </>;
}
