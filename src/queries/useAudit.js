import { keepPreviousData, useQuery } from '@tanstack/react-query'
import * as auditApi from '../api/audit'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

export function useAuditLogs(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.audit.list(cleaned),
    queryFn: ({ signal }) => auditApi.listAuditLogs(cleaned, signal),
    placeholderData: keepPreviousData,
    ...options,
  })
}
