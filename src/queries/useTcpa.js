import { keepPreviousData, useQuery } from '@tanstack/react-query'
import * as tcpaApi from '../api/tcpa'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

export function useTcpaUsage(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.tcpa.usage(cleaned),
    queryFn: ({ signal }) => tcpaApi.getUsage(cleaned, signal),
    placeholderData: keepPreviousData,
    ...options,
  })
}
