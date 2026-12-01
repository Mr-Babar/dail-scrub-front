import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as branchesApi from '../api/branches'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

export function useBranches(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.branches.list(cleaned),
    queryFn: ({ signal }) => branchesApi.listBranches(cleaned, signal),
    placeholderData: keepPreviousData,
    ...options,
  })
}

// Light list used by dropdowns (branch switcher, user form, filters).
// Branches rarely change, so it is cached longer.
export function useBranchOptions(options = {}) {
  return useQuery({
    queryKey: queryKeys.branches.options,
    queryFn: ({ signal }) => branchesApi.listBranches({ page_size: 100 }, signal),
    select: (data) => data.results,
    staleTime: 5 * 60 * 1000,
    ...options,
  })
}

// A branch name is embedded inside user objects, so users are refreshed too.
const invalidateBranchRelated = (queryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.branches.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
  ])

export function useCreateBranch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: branchesApi.createBranch,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.branches.all }),
  })
}

export function useUpdateBranch() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => branchesApi.updateBranch(id, data),
    onSuccess: () => invalidateBranchRelated(queryClient),
  })
}
