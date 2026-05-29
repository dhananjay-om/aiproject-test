import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { PageSpinner } from './components/ui/Spinner';

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Blogs = lazy(() => import('./pages/Blogs'));
const BlogEditor = lazy(() => import('./pages/BlogEditor'));
const Categories = lazy(() => import('./pages/Categories'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageSpinner />}>{node}</Suspense>;
}

export const router = createBrowserRouter([
  { path: '/login', element: withSuspense(<Login />) },
  { path: '/register', element: withSuspense(<Register />) },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      { index: true, element: withSuspense(<Dashboard />) },
      { path: 'blogs', element: withSuspense(<Blogs />) },
      { path: 'blogs/new', element: withSuspense(<BlogEditor />) },
      { path: 'blogs/:id/edit', element: withSuspense(<BlogEditor />) },
      { path: 'categories', element: withSuspense(<Categories />) },
      { path: 'settings', element: withSuspense(<Settings />) },
    ],
  },
  { path: '/404', element: withSuspense(<NotFound />) },
  { path: '*', element: <Navigate to="/404" replace /> },
]);
