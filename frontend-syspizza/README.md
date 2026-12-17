# SysPizza Frontend

## Executar localmente

1. Copie `.env.example` para `.env` se a API não estiver em `http://localhost:8080` e ajuste `VITE_API_URL`.
2. Na pasta `frontend-syspizza`, execute `npm install` e depois `npm run dev`.
3. Mantenha o backend SysPizza em execução na porta 8080. O frontend está configurado para desenvolvimento em `http://localhost:5173`.

O login chama `POST /api/auth/login` com `{ "cpf": "...", "senha": "..." }`. Após autenticação, o token JWT e os dados básicos do usuário ficam no `localStorage` para a sessão da interface.
