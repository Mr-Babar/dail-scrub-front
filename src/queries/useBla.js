import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as blaApi from '../api/bla'
import { startDownload } from '../utils/download'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

// Cursor pages: `after` = the `next_after` of the previous page (no page numbers:
// page 1 and page 1,000,000 are equally fast on the server).
export function useBankPage(params) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.bla.bank(cleaned),
    queryFn: ({ signal }) => blaApi.getBankPage(cleaned, signal),
    placeholderData: keepPreviousData,
  })
}

export function useBankSummary(params) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.bla.summary(cleaned),
    queryFn: ({ signal }) => blaApi.getBankSummary(cleaned, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAreaCodes(params) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.bla.areaCodes(cleaned),
    queryFn: ({ signal }) => blaApi.listAreaCodes(cleaned, signal),
    staleTime: 60 * 1000,
  })
}

const EXPORT_ACTIVE = new Set(['pending', 'running'])

// Polls every 2 seconds while an export is being prepared, then stops.
export function useBankExports(options = {}) {
  return useQuery({
    queryKey: queryKeys.bla.exports,
    queryFn: ({ signal }) => blaApi.listExports(signal),
    refetchInterval: (query) =>
      query.state.data?.results?.some((item) => EXPORT_ACTIVE.has(item.state)) ? 2000 : false,
    staleTime: 0,
    ...options,
  })
}

export function useCreateExport() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: blaApi.createExport,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bla.exports }),
  })
}

export function useExportDownload() {
  return useMutation({
    mutationFn: blaApi.createExportDownloadLink,
    onSuccess: (link) => startDownload(link.url),
  })
}

export function useBlaUsage(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.bla.usage(cleaned),
    queryFn: ({ signal }) => blaApi.getUsage(cleaned, signal),
    placeholderData: keepPreviousData,
    ...options,
  })
}
