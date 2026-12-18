# SysPizza · interface administrativa

Aplicação React/Vite com a identidade visual definida no PDF, usando a marca vetorial fornecida, os ícones de traço do kit, as cores Manjericão/Queijo/Tomate e as fontes Gabarito e Figtree.

## Executar localmente

1. Mantenha o backend ativo na porta `8080`.
2. Em `frontend-syspizza`, execute `npm install` e `npm run dev`.
3. Abra `http://localhost:5173`. Para usar outra URL de API, copie `.env.example` para `.env` e altere `VITE_API_URL`.

O acesso envia CPF e senha para `POST /api/auth/login`. A API devolve o JWT e os dados do usuário. O frontend mantém ambos no `localStorage`, envia `Authorization: Bearer <token>` nas consultas e remove a sessão ao sair. A sessão também termina sozinha quando o token vence (campo `exp`) ou quando a API responde 401; nos dois casos a pessoa volta para `/entrar` com um aviso. Erros de sessão, permissão, validação e conflitos de negócio são apresentados na tela.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento em `http://localhost:5173` |
| `npm run lint` | ESLint (inclui `no-redeclare` e as regras de hooks do React) |
| `npm test` | Testes com Vitest e Testing Library |
| `npm run build` | Build de produção em `dist/` |

## Organização

- **Rotas** (`react-router-dom`): `/entrar`, `/admin` (painel), `/admin/pizzas`, `/admin/produtos`, `/admin/estoque`, `/admin/mesas`, `/admin/funcionarios`, `/admin/pedidos`, `/admin/caixa`, `/admin/cozinha` e `/equipe`. `RequireRole` só deixa entrar quem tem o cargo certo. Em produção, o servidor precisa devolver `index.html` para qualquer rota.
- **Dados** (`@tanstack/react-query`): cada lista tem uma chave em `src/lib/queryClient.js`. Depois de salvar, a tela invalida a chave e os dados são buscados de novo; o botão de atualizar do topo invalida tudo.
- **Tempo real** (`@stomp/stompjs`): `src/realtime/useRealtime.js` conecta em `ws://<api>/ws/websocket` com o token e, quando chega aviso em `/topic/estoque` ou `/topic/sabores`, recarrega as listas afetadas. O ponto amarelo no menu mostra se a conexão está ativa.
- **Formatação** (`src/lib/format.js`): dinheiro, quantidades com unidade (`4,5 kg`, `12 un`), CPF, telefone e leitura de decimais com vírgula.
- **Diálogos**: `ConfirmDialog` substitui `window.confirm`/`window.prompt`. O `Modal` foca o primeiro campo, mantém o Tab dentro dele e devolve o foco ao fechar.

## Funcionalidades por tela

### Painel

- Busca alertas reais em `GET /api/estoque/alertas` e só mostra o banner quando há itens abaixo do mínimo ou esgotados. O atalho abre Estoque.
- Exibe contagens reais de produtos, pizzas, mesas ocupadas, funcionários e itens em reposição.
- Os cartões de faturamento, pagamentos, histórico de vendas e mais vendidos ficam sem valores simulados: a API ainda não tem pedidos, pagamentos nem despesas.
- Baixar PDF usa a impressão do navegador para salvar a tela atual.

### Produtos e categorias

- Lista, filtra por categoria e por situação de venda, cadastra e edita produtos.
- Ativa/desativa produtos com os endpoints existentes. Produtos desligados deixam de aparecer para venda, sem apagar o histórico.
- Cria, renomeia e ativa/desativa categorias. Uma categoria inativa deixa de ser oferecida no cadastro e no caixa.
- Endpoints: `/api/produtos` e `/api/categorias`.

### Pizzas, sabores e tamanhos

- Cadastra e edita pizzas e seus sabores, calcula a prévia do preço pelos tamanhos ativos e ativa/desativa pizzas.
- Cadastra/edita sabores, marca falta ou retorno à disponibilidade, registra um motivo opcional e consulta o histórico de alterações.
- Cadastra/edita tamanhos com fatias e multiplicador; ativa/desativa tamanhos compartilhados por todo o cardápio.
- Endpoints: `/api/pizzas`, `/api/sabores` e `/api/tamanhos-pizza`.

### Estoque

- Lista por situação e categoria (ingredientes, bebidas, embalagens e outros), com saldo, mínimo, barra de nível e estado.
- Cadastra itens e edita nome, categoria e mínimo. A unidade não muda após a criação; o saldo só muda por entrada ou saída para manter o histórico.
- Registra entrada/saída, quantidade e motivo, com prévia do saldo. Não permite saldo negativo.
- Desativa itens sem apagar seu histórico. O painel volta a buscar alertas após cada movimento.
- Endpoints: `/api/estoque/listar`, `/alertas`, `/cadastrar`, `/atualizar/{id}`, `/{id}/entrada`, `/{id}/saida` e `/{id}/desativar`.
- O campo de categoria foi acrescentado ao item do estoque; a migração `V008_add_categoria_estoque.db` atribui `OUTROS` aos registros antigos.

### Mesas

- Mostra cartões de mesas livres, ocupadas e inativas.
- Cadastra mesa com número único e lugares; ao editar, o número permanece fixo.
- Permite ocupar/liberar e ativar/desativar. O backend só desativa mesas livres e só libera mesas ocupadas.
- Endpoints: `/api/mesas`.

### Funcionários

- Lista nome, telefone, cargo e acesso; cadastra equipe com senha inicial e cargo Caixa ou Pizzaiolo.
- Edita nome, telefone e cargo. CPF é exibido como login e não pode ser alterado. O estado de acesso liga/desliga a conta; contas desligadas são bloqueadas pelo backend mesmo com token antigo.
- Endpoints: `/api/usuarios`.

### Caixa, Cozinha e Pedidos

Caixa e Cozinha permanecem como telas “Em desenvolvimento...”, conforme solicitado. Pedidos também permanece em desenvolvimento até o backend disponibilizar os respectivos endpoints.

## Organização do frontend

- `src/api/client.js`: chamadas HTTP autenticadas e tratamento consistente dos erros da API.
- `src/components/`: layout, marca, campos, modais, tabela, filtros, etiquetas e feedback reutilizáveis.
- `src/pages/`: painéis e fluxos de cada domínio.
- `src/App.jsx`: login, sessão e navegação entre as áreas.

## Organização do backend

- `backend-syspizza/src/main/java/br/com/syspizza/estoque`: enum, entidade, serviços, DTOs e controladores do estoque.
- `backend-syspizza/src/main/resources/db/V008_add_categoria_estoque.db`: atualização do banco para guardar a categoria visual do estoque.
