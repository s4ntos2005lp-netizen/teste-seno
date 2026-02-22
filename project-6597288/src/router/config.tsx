import { lazy } from 'react';
import { RouteObject } from 'react-router-dom';

const LoginPage = lazy(() => import('../pages/login/page'));
const SignupPage = lazy(() => import('../pages/signup/page'));
const DashboardPage = lazy(() => import('../pages/dashboard/page'));
const IntegracoesPage = lazy(() => import('../pages/integracoes/page'));
const VendasPage = lazy(() => import('../pages/vendas/page'));
const LogsPage = lazy(() => import('../pages/logs/page'));
const AdminPage = lazy(() => import('../pages/admin/page'));
const AdminPlanilhaPage = lazy(() => import('../pages/admin-planilha/page'));
const TestHashPage = lazy(() => import('../pages/test-hash/page'));
const NotFoundPage = lazy(() => import('../pages/NotFound'));

const routes: RouteObject[] = [
  {
    path: '/',
    element: <LoginPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/cadastro',
    element: <SignupPage />,
  },
  {
    path: '/dashboard',
    element: <DashboardPage />,
  },
  {
    path: '/integracoes',
    element: <IntegracoesPage />,
  },
  {
    path: '/vendas',
    element: <VendasPage />,
  },
  {
    path: '/logs',
    element: <LogsPage />,
  },
  {
    path: '/admin',
    element: <AdminPage />,
  },
  {
    path: '/admin/planilha',
    element: <AdminPlanilhaPage />,
  },
  {
    path: '/test-hash',
    element: <TestHashPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
];

export default routes;
