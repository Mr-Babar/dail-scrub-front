import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as scrubApi from '../api/scrub'
import { startDownload } from '../utils/download'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

export const RUNNING_STATUSES = new Set(['pending', 'cleaning', 'processing'])
const POLL_MS = 2000

export function useScrubFeatures() {
  return useQuery({
    queryKey: queryKeys.scrub.features,
    queryFn: ({ signal }) => scrubApi.listFeatures(signal),
    staleTime: 5 * 60 * 1000,
  })
}

export function useScrubJobs(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.scrub.jobs.list(cleaned),
    queryFn: ({ signal }) => scrubApi.listJobs(cleaned, signal),
    placeholderData: keepPreviousData,
    // keep the list moving only while something on this page is still running
    refetchInterval: (query) =>
      query.state.data?.results?.some((job) => RUNNING_STATUSES.has(job.status)) ? POLL_MS * 2 : false,
    ...options,
  })
}

// Polls every 2 seconds while the job runs, then stops by itself.
export function useScrubJob(id) {
  return useQuery({
    queryKey: queryKeys.scrub.jobs.detail(id),
    queryFn: ({ signal }) => scrubApi.getJob(id, signal),
    enabled: Boolean(id),
    refetchInterval: (query) => (RUNNING_STATUSES.has(query.state.data?.status) ? POLL_MS : false),
    staleTime: 0,
  })
}

export function useUploadScrubFile() {
  return useMutation({ mutationFn: scrubApi.uploadFile })
}

export function useStartScrubJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: scrubApi.startJob,
    onSuccess: (job) => {
      queryClient.setQueryData(queryKeys.scrub.jobs.detail(job.id), job)
      queryClient.invalidateQueries({ queryKey: queryKeys.scrub.jobs.all })
    },
  })
}

export function useCheckSingle() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: scrubApi.checkSingle,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.scrub.jobs.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.bla.all }),
      ]),
  })
}

export function useCancelScrubJob() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: scrubApi.cancelJob,
    onSuccess: (job) => {
      queryClient.setQueryData(queryKeys.scrub.jobs.detail(job.id), job)
      queryClient.invalidateQueries({ queryKey: queryKeys.scrub.jobs.all })
    },
  })
}

export function useJobDownload() {
  return useMutation({
    mutationFn: scrubApi.createJobDownloadLink,
    onSuccess: (link) => startDownload(link.url),
  })
}
