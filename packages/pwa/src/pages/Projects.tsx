import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';

export default function Projects() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['instances'],
    queryFn: () => api.getInstances(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <p className="text-red-400">Error loading projects</p>
        <button onClick={() => refetch()} className="text-accent underline">
          Retry
        </button>
      </div>
    );
  }

  const instances = data?.data || [];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-primary border-b border-gray-800 p-4 flex items-center justify-between">
        <h1 className="text-lg font-bold">Projects</h1>
        <Link
          to="/settings"
          className="p-2 text-gray-400 hover:text-white"
        >
          ⚙️
        </Link>
      </header>

      <main className="p-4">
        {instances.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-4">No projects running</p>
            <p className="text-sm text-gray-500">
              Start one with: qz-opencode up
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {instances.map((instance: any) => (
              <Link
                key={instance.id}
                to={`/server/${instance.alias}`}
                className="block p-4 bg-secondary rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-3 h-3 rounded-full ${
                      instance.status === 'running'
                        ? 'bg-accent'
                        : 'bg-gray-600'
                    }`}
                  />
                  <span className="font-medium">{instance.alias}</span>
                </div>
                <div className="mt-2 text-sm text-gray-400">
                  Port: {instance.port} •{' '}
                  {instance.sessions?.length || 0} session
                  {instance.sessions?.length !== 1 ? 's' : ''}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <button
        onClick={() => refetch()}
        className="fixed bottom-4 right-4 w-12 h-12 bg-accent text-black rounded-full shadow-lg flex items-center justify-center"
      >
        ↻
      </button>
    </div>
  );
}
