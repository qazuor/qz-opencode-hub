import { useState } from 'react';
import { useAuth } from '../lib/auth';
import { Link } from 'react-router-dom';

export default function Settings() {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 bg-primary border-b border-gray-800 p-4">
        <div className="flex items-center gap-2">
          <Link to="/" className="text-gray-400 hover:text-white">
            ←
          </Link>
          <h1 className="text-lg font-bold">Settings</h1>
        </div>
      </header>

      <main className="p-4 space-y-6">
        {/* User Section */}
        <section>
          <h2 className="text-sm text-gray-400 mb-2">Account</h2>
          <div className="bg-secondary rounded-lg p-4">
            <p className="font-medium">{user?.email}</p>
            <p className="text-sm text-gray-400">{user?.name}</p>
          </div>
        </section>

        {/* Notifications Section */}
        <section>
          <h2 className="text-sm text-gray-400 mb-2">Notifications</h2>
          <div className="bg-secondary rounded-lg p-4">
            <label className="flex items-center justify-between">
              <span>Push Notifications</span>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                className="w-5 h-5 accent-accent"
              />
            </label>
          </div>
        </section>

        {/* About Section */}
        <section>
          <h2 className="text-sm text-gray-400 mb-2">About</h2>
          <div className="bg-secondary rounded-lg p-4 space-y-2">
            <p>QZ OpenCode Remote v1.0.0</p>
            <p className="text-sm text-gray-400">
              Control OpenCode from your mobile device
            </p>
          </div>
        </section>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full py-3 bg-red-900 hover:bg-red-800 text-red-100 rounded-lg transition-colors"
        >
          Logout
        </button>
      </main>
    </div>
  );
}
