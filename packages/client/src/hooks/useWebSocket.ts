import { useEffect, useRef, useCallback } from 'react';
import type { ClientMessage, ServerMessage } from '@stream-deck/shared';
import { useConnectionStore, useLayoutStore } from '../stores/stores';

type MessageHandler = (message: ServerMessage) => void;

export function useWebSocket(serverUrl: string | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const handlersRef = useRef<MessageHandler[]>([]);

  const {
    setConnected,
    setConnecting,
    setDisconnected,
    setError,
    setServerInfo,
    incrementReconnectAttempts,
    resetReconnectAttempts,
    status,
  } = useConnectionStore();

  const { setLayout, setProfiles, setActiveProfile, updateControlState, setActivePage } = useLayoutStore();

  const handleMessage = useCallback((event: MessageEvent) => {
    try {
      const message = JSON.parse(event.data) as ServerMessage;

      // Route message to stores
      switch (message.type) {
        case 'server:info':
          setServerInfo(message.info);
          break;
        case 'layout:update':
          setLayout(message.layout);
          break;
        case 'profiles:list':
          setProfiles(message.profiles);
          break;
        case 'profile:loaded':
          setActiveProfile(message.profile);
          break;
        case 'page:switched':
          setActivePage(message.pageIndex);
          break;
        case 'state:update':
          updateControlState(message.controlId, message.state);
          break;
        case 'error':
          console.error('[WS] Server error:', message.code, message.message);
          break;
      }

      // Notify any registered handlers
      for (const handler of handlersRef.current) {
        handler(message);
      }
    } catch (err) {
      console.error('[WS] Failed to parse message:', err);
    }
  }, [setServerInfo, setLayout, setProfiles, setActiveProfile, updateControlState, setActivePage]);

  const connect = useCallback(() => {
    if (!serverUrl) return;
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.CONNECTING ||
        wsRef.current.readyState === WebSocket.OPEN)
    ) {
      return;
    }

    setConnecting();

    try {
      const ws = new WebSocket(serverUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (wsRef.current !== ws) {
          // Stale socket (e.g. React StrictMode double-mount) — ignore
          ws.close();
          return;
        }
        console.log('[WS] Connected to', serverUrl);
        setConnected(serverUrl);
        resetReconnectAttempts();

        // Request initial state
        send({ type: 'server:info' });
        send({ type: 'layout:request' });
        send({ type: 'profile:list' });
      };

      ws.onmessage = handleMessage;

      ws.onclose = () => {
        if (wsRef.current !== ws) return; // stale socket, ignore
        console.log('[WS] Disconnected');
        wsRef.current = null;
        setDisconnected();
        scheduleReconnect();
      };

      ws.onerror = () => {
        if (wsRef.current !== ws) return;
        // onclose will follow and handle reconnect
        console.warn('[WS] Connection error');
      };
    } catch (err) {
      setError(String(err));
      scheduleReconnect();
    }
  }, [serverUrl, setConnected, setConnecting, setDisconnected, setError, resetReconnectAttempts, handleMessage]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = undefined;
    }
    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null; // mark as intentional before closing
      ws.close();
    }
    setDisconnected();
  }, [setDisconnected]);

  const send = useCallback((message: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  const addMessageHandler = useCallback((handler: MessageHandler) => {
    handlersRef.current.push(handler);
    return () => {
      handlersRef.current = handlersRef.current.filter(h => h !== handler);
    };
  }, []);

  const scheduleReconnect = useCallback(() => {
    const attempts = useConnectionStore.getState().reconnectAttempts;
    const delay = Math.min(1000 * Math.pow(2, attempts), 30000);
    incrementReconnectAttempts();

    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [connect, incrementReconnectAttempts]);

  // Connect when serverUrl changes
  useEffect(() => {
    if (serverUrl) {
      connect();
    }
    return () => {
      disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverUrl]);

  return {
    send,
    connect,
    disconnect,
    addMessageHandler,
    status,
  };
}
