import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ErrorPage } from './pages/ErrorPage'

// 懒加载组件
const AppLayout = lazy(() => import('./pages/App/AppLayout'))
const LoginPage = lazy(() => import('./pages/Auth/LoginPage'))
const RegisterPage = lazy(() => import('./pages/Auth/RegisterPage'))

// 加载中组件
const PageLoader = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="flex items-center gap-2 text-gray-600">
      <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
      <span>加载中...</span>
    </div>
  </div>
)

// Suspense 包装器
const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
)

const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  const token = localStorage.getItem('im_token')
  if (!token) return <Navigate to="/auth/login" replace />
  return <>{children}</>
}

export const router = createBrowserRouter([
  {
    path: '/auth/login',
    element: withSuspense(LoginPage),
    errorElement: <ErrorPage />
  },
  {
    path: '/auth/register',
    element: withSuspense(RegisterPage),
    errorElement: <ErrorPage />
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        {withSuspense(AppLayout)}
      </RequireAuth>
    ),
    errorElement: <ErrorPage />,
    children: []
  }
])
