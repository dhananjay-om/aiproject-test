import { Navigate, Outlet } from 'react-router-dom';
import { useMe } from '@/api/auth';
import { PageSpinner } from '@/components/ui/Spinner';
import { AdminLayout } from './AdminLayout';

/**
 * Gate for authenticated routes. While the identity check is in flight we show
 * a spinner; on failure (401) we redirect to login; otherwise we render the
 * admin shell with the matched child route inside.
 */
export function ProtectedRoute() {
  const { data, isLoading, isError } = useMe();

  if (isLoading) return <PageSpinner />;
  if (isError || !data) return <Navigate to="/login" replace />;

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
