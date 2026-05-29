import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { useLogout } from '@/api/auth';
import { Button } from '@/components/ui/Button';

export function Topbar() {
  const { toggleSidebar, theme, toggleTheme } = useUIStore();
  const { name, email } = useAuthStore();
  const logout = useLogout();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      navigate('/login', { replace: true });
    } catch {
      toast.error('Could not log out');
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900">
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Toggle navigation"
        className="rounded-md p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 lg:hidden"
      >
        ☰
      </button>

      <div className="flex flex-1 items-center justify-end gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="rounded-md p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <div className="hidden text-right sm:block">
          <div className="text-sm font-medium leading-tight">{name ?? 'User'}</div>
          <div className="text-xs text-gray-500">{email}</div>
        </div>

        <Button variant="secondary" size="sm" onClick={handleLogout} loading={logout.isPending}>
          Logout
        </Button>
      </div>
    </header>
  );
}
