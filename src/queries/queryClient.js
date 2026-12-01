import { QueryClient } from '@tanstack/react-query'
import { isClientError } from '../utils/errors'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      gcTime: 5 * 60 * 1000,
      refetchOnWindowFocus: false,
      // Never retry 4xx (wrong input / forbidden / not found). Retry flaky network twice.
      retry: (failureCount, error) => !isClientError(error) && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
})
