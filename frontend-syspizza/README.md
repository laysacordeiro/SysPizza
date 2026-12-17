# SysPizza Frontend

## Executar localmente

1. Copie `.env.example` para `.env` se a API não estiver em `http://localhost:8080` e ajuste `VITE_API_URL`.
2. Na pasta `frontend-syspizza`, execute `npm install` e depois `npm run dev`.
3. Mantenha o backend SysPizza em execução na porta 8080. O frontend está configurado para desenvolvimento em `http://localhost:5173`.

O login chama `POST /api/auth/login` com `{ "cpf": "...", "senha": "..." }`. Após autenticação, o token JWT e os dados básicos do usuário ficam no `localStorage` para a sessão da interface.

Após entrar como administrador, o painel carrega alertas de estoque e listas de pizzas, produtos, mesas e funcionários da API, enviando o token JWT nas consultas. Caixa e Cozinha exibem “Em desenvolvimento...”. Pedidos também permanece sinalizado como em desenvolvimento até existir um endpoint de pedidos. O backend atual ainda não registra vendas, pagamentos ou despesas, então os resumos financeiros mostram essa indisponibilidade em vez de números simulados.
