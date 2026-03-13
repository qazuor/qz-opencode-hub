import { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useStream } from '../hooks/useStream';
import PromptInput from '../components/PromptInput';
import OutputStream from '../components/OutputStream';

export default function Session() {
  const { project, sessionId } = useParams<{ project: string; sessionId: string }>();
  const [prompt, setPrompt] = useState('');
  const outputRef = useRef<HTMLDivElement>(null);

  // Get session info
  const { data: sessionData, isLoading } = useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => api.getSession(sessionId!),
    enabled: !!sessionId,
  });

  // Stream output
  const { events, isConnected } = useStream(sessionId!);

  // Send prompt mutation
  const sendPromptMutation = useMutation({
    mutationFn: ({ prompt }: { prompt: string }) => 
      api.sendPrompt(sessionId!, prompt),
    onSuccess: () => {
      setPrompt('');
    },
  });

  const handleSend = () => {
    if (prompt.trim() && !sendPromptMutation.isPending) {
      sendPromptMutation.mutate({ prompt });
    }
  };

  // Auto-scroll to bottom
  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [events]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  const session = sessionData?.data;

  return (
    <div className="flex flex-col h-screen">
      <header className="sticky top-0 bg-primary border-b border-gray-800 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link to={`/server/${project}`} className="text-gray-400 hover:text-white">
            ←
          </Link>
          <div>
            <h1 className="font-bold">{session?.name}</h1>
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-accent' : 'bg-gray-600'}`} />
              {isConnected ? 'Connected' : 'Disconnected'}
            </div>
          </div>
        </div>
      </header>

      <div 
        ref={outputRef}
        className="flex-1 overflow-auto p-4 bg-primary"
      >
        <OutputStream events={events} />
      </div>

      <div className="border-t border-gray-800 p-4">
        <PromptInput
          value={prompt}
          onChange={setPrompt}
          onSend={handleSend}
          isLoading={sendPromptMutation.isPending}
        />
      </div>
    </div>
  );
}
