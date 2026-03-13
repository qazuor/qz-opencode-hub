import { useState, useEffect, useCallback } from 'react';

interface StreamEvent {
  type: string;
  data: string;
  timestamp: number;
}

export function useStream(sessionId: string) {
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!sessionId) return;

    const eventSource = new EventSource(`/api/sessions/${sessionId}/stream`);

    eventSource.addEventListener('connected', (e) => {
      setIsConnected(true);
      const data = JSON.parse(e.data);
      setEvents(prev => [...prev, { type: 'connected', data: data.text || 'Connected', timestamp: Date.now() }]);
    });

    eventSource.addEventListener('output', (e) => {
      const data = JSON.parse(e.data);
      setEvents(prev => [...prev, { type: 'output', data: data.text || data, timestamp: Date.now() }]);
    });

    eventSource.addEventListener('error', (e) => {
      const data = JSON.parse(e.data);
      setEvents(prev => [...prev, { type: 'error', data: data.text || 'Error', timestamp: Date.now() }]);
    });

    eventSource.addEventListener('complete', (e) => {
      const data = JSON.parse(e.data);
      setEvents(prev => [...prev, { type: 'complete', data: data.text || 'Complete', timestamp: Date.now() }]);
    });

    eventSource.onerror = () => {
      setIsConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
      setIsConnected(false);
    };
  }, [sessionId]);

  const clearEvents = useCallback(() => {
    setEvents([]);
  }, []);

  return { events, isConnected, clearEvents };
}
