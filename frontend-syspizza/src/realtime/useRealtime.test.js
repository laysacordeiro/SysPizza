import { expect, it } from 'vitest';
import { brokerUrl } from './useRealtime.js';

it('aponta para o WebSocket puro do SockJS', () => {
  expect(brokerUrl('http://localhost:8080')).toBe('ws://localhost:8080/ws/websocket');
  expect(brokerUrl('https://api.syspizza.com.br')).toBe('wss://api.syspizza.com.br/ws/websocket');
});
