import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as usersApi from '../api/users'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

export function useUsers(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.users.list(cleaned),
    queryFn: ({ signal }) => usersApi.listUsers(cleaned, signal),
    placeholderData: keepPreviousData, // no flicker while paging / filtering
    ...options,
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: usersApi.createUser,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => usersApi.updateUser(id, data),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.users.detail(user.id), user)
      return queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
  })
}

export function useToggleUserActive() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, deactivate }) =>
      deactivate ? usersApi.deactivateUser(id) : usersApi.activateUser(id),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.users.detail(user.id), user)
      return queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
  })
}
