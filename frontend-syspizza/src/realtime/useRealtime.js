import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { useQueryClient } from '@tanstack/react-query';
import { API_URL } from '../api/client.js';
import { getToken } from '../auth/session.js';
import { keys } from '../lib/queryClient.js';

// O backend usa SockJS em /ws; o WebSocket puro fica em /ws/websocket
export function brokerUrl(apiUrl = API_URL) {
  return `${apiUrl.replace(/^http/, 'ws')}/ws/websocket`;
}

// Liga as telas aos avisos do backend: quando o estoque ou um sabor muda,
// os dados são buscados de novo sem precisar clicar em "Atualizar".
export function useRealtime(user) {
  const queryClient = useQueryClient();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    const client = new Client({
      brokerURL: brokerUrl(),
      reconnectDelay: 5000,
      beforeConnect: () => { client.connectHeaders = { Authorization: `Bearer ${getToken()}` }; },
      onConnect: () => {
        setConnected(true);
        if (user.cargo === 'ADMIN') {
          client.subscribe('/topic/estoque', () => queryClient.invalidateQueries({ queryKey: ['estoque'] }));
        }
        client.subscribe('/topic/sabores', () => {
          queryClient.invalidateQueries({ queryKey: keys.sabores });
          queryClient.invalidateQueries({ queryKey: keys.pizzas });
        });
      },
      onWebSocketClose: () => setConnected(false),
      onStompError: () => setConnected(false),
    });
    client.activate();
    return () => { client.deactivate(); };
  }, [user, queryClient]);

  return connected;
}
