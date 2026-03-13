import { useQuery } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';

export default function Sessions() {
  const { project } = useParams<{ project: string }>();

  const { data, isLoading, error } = useQuery({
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

  const instances = data?.data || [];
  const instance = instances.find((i: any) => i.alias === project);
  const sessions = instance?.sessions || [];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-primary border-b border-gray-800 p-4">
        <div className="flex items-center gap-2">
          <Link to="/" className="text-gray-400 hover:text-white">
            ←
          </Link>
          <h1 className="text-lg font-bold">{project}</h1>
        </div>
      </header>

      <main className="p-4">
        {sessions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400">No sessions</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sessions.map((session: any) => (
              <Link
                key={session.id}
                to={`/server/${project}/session/${session.id}`}
                className="block p-4 bg-secondary rounded-lg hover:bg-gray-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`text-lg ${
                      session.status === 'active' ? '▸' : '○'
                    }`}
                  />
                  <span className="font-medium">{session.name}</span>
                </div>
                <div className="mt-1 text-sm text-gray-400">
                  {session.status}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
