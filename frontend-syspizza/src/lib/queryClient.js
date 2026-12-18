import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: true },
  },
});

// Chaves usadas pelas telas. Invalidar ['estoque'] também atualiza ['estoque', 'alertas'].
export const keys = {
  alertas: ['estoque', 'alertas'],
  estoque: ['estoque', 'lista'],
  produtos: ['produtos'],
  categorias: ['categorias'],
  pizzas: ['pizzas'],
  sabores: ['sabores'],
  tamanhos: ['tamanhos'],
  mesas: ['mesas'],
  usuarios: ['usuarios'],
};
