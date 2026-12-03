import { Provider } from 'react-redux'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { RouterProvider } from 'react-router-dom'
import { CompanyTitle } from './components/Brand/Brand'
import ToastContainer from './components/Toast/ToastContainer'
import { queryClient } from './queries/queryClient'
import { router } from './routes'
import { store } from './store'

export default function App() {
  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <CompanyTitle />
        <RouterProvider router={router} />
        <ToastContainer />
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </Provider>
  )
}
