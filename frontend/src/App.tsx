import { RouterProvider } from 'react-router'
import { AuthProvider } from '@/context/AuthProvider'
import { EnvironmentProvider } from '@/context/EnvironmentProvider'
import { ToastProvider } from '@/context/ToastProvider'
import { router } from '@/routes/router'

/**
 * The root component: sets up app-wide providers, then hands over to the router.
 *
 * Provider order matters: the environment is needed by auth, and toasts are
 * available everywhere.
 */
export function App() {
  return (
    <ToastProvider>
      <EnvironmentProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </EnvironmentProvider>
    </ToastProvider>
  )
}
