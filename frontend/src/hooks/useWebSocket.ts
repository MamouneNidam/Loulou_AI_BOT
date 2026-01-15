import { useState, useEffect, useCallback, useRef } from 'react';

export interface OutfitItem {
  id: string;
  name: string;
  image_url: string;
}

export interface WardrobeItem {
  id: string;
  name: string;
  type: string;
  color: string;
  image_url: string;
}

export interface WeatherData {
  city: string;
  temperature: string;
  condition: string;
  wind: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  occasion: string;
  spritesheet: string;
  items: OutfitItem[];
}

export interface Product {
  name: string;
  price: string;
  price_value: number | null;
  url: string;
  image_url: string;
}

export interface WebSocketMessage {
  type: 'text' | 'outfit' | 'wardrobe' | 'weather' | 'history' | 'products';
  content?: string;
  message?: string;
  spritesheet?: string;
  items?: OutfitItem[];
  wardrobeItems?: WardrobeItem[];
  weather?: WeatherData;
}

interface UseWebSocketOptions {
  url: string;
  onMessage?: (message: WebSocketMessage) => void;
  onWardrobe?: (items: WardrobeItem[]) => void;
  onWeather?: (weather: WeatherData) => void;
  onHistory?: (entry: HistoryEntry) => void;
  onProducts?: (products: Product[], query: string) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  reconnectAttempts?: number;
  reconnectInterval?: number;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';

export const useWebSocket = ({
  url,
  onMessage,
  onWardrobe,
  onWeather,
  onHistory,
  onProducts,
  onConnect,
  onDisconnect,
  reconnectAttempts = 5,
  reconnectInterval = 3000,
}: UseWebSocketOptions) => {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [isTyping, setIsTyping] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectCountRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    setStatus('connecting');

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setStatus('connected');
        reconnectCountRef.current = 0;
        onConnect?.();
      };

      ws.onmessage = (event) => {
        setIsTyping(false);

        try {
          const data = JSON.parse(event.data);

          if (data.type === 'wardrobe') {
            onWardrobe?.(data.items);
          } else if (data.type === 'weather') {
            onWeather?.({
              city: data.city,
              temperature: data.temperature,
              condition: data.condition,
              wind: data.wind,
            });
          } else if (data.type === 'history') {
            onHistory?.(data.entry);
          } else if (data.type === 'products') {
            onProducts?.(data.items, data.query);
          } else if (data.type === 'outfit') {
            onMessage?.({
              type: 'outfit',
              message: data.message,
              spritesheet: data.spritesheet,
              items: data.items,
            });
          } else {
            onMessage?.({
              type: 'text',
              content: data.message || data.content || event.data,
            });
          }
        } catch {
          onMessage?.({
            type: 'text',
            content: event.data,
          });
        }
      };

      ws.onclose = () => {
        setStatus('disconnected');
        onDisconnect?.();

        if (reconnectCountRef.current < reconnectAttempts) {
          reconnectCountRef.current++;
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectInterval);
        }
      };

      ws.onerror = () => {
        setStatus('error');
      };
    } catch (error) {
      setStatus('error');
      console.error('WebSocket connection error:', error);
    }
  }, [url, onMessage, onWardrobe, onWeather, onHistory, onProducts, onConnect, onDisconnect, reconnectAttempts, reconnectInterval]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    reconnectCountRef.current = reconnectAttempts;
    wsRef.current?.close();
  }, [reconnectAttempts]);

  const sendMessage = useCallback((text: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      setIsTyping(true);
      wsRef.current.send(JSON.stringify({ text }));
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    status,
    isTyping,
    sendMessage,
    connect,
    disconnect,
  };
};
