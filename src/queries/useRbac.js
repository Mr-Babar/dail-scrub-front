import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as rbacApi from '../api/rbac'
import { cleanParams } from '../utils/params'
import { queryKeys } from './queryKeys'

// The catalog only changes when the backend is deployed, so cache it long.
export function usePermissionCatalog(options = {}) {
  return useQuery({
    queryKey: queryKeys.rbac.catalog,
    queryFn: ({ signal }) => rbacApi.listPermissions(signal),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    ...options,
  })
}

// Catalog as a Map code -> permission, for quick name lookups.
export function usePermissionMap() {
  return usePermissionCatalog({
    select: (catalog) => new Map(catalog.map((permission) => [permission.code, permission])),
  })
}

export function useRoles(params, options = {}) {
  const cleaned = cleanParams(params)
  return useQuery({
    queryKey: queryKeys.rbac.roles.list(cleaned),
    queryFn: ({ signal }) => rbacApi.listRoles(cleaned, signal),
    placeholderData: keepPreviousData, // no flicker while paging / filtering
    ...options,
  })
}

// A role change can change many users' permissions, role chips and row
// abilities, and every "user roles" panel. Refresh all of them.
const invalidateRoleRelated = (queryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.rbac.roles.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.rbac.userRoles.all }),
    queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
  ])

export function useCreateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: rbacApi.createRole,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.rbac.roles.all }),
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => rbacApi.updateRole(id, data),
    onSuccess: () => invalidateRoleRelated(queryClient),
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: rbacApi.deleteRole,
    onSuccess: () => invalidateRoleRelated(queryClient),
  })
}

export function useUserRoles(userId, options = {}) {
  return useQuery({
    queryKey: queryKeys.rbac.userRoles.detail(userId),
    queryFn: ({ signal }) => rbacApi.getUserRoles(userId, signal),
    enabled: Boolean(userId),
    staleTime: 0, // always fresh when the panel opens
    ...options,
  })
}

export function useSetUserRoles() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ userId, roles }) => rbacApi.setUserRoles(userId, roles),
    onSuccess: (data, { userId }) => {
      queryClient.setQueryData(queryKeys.rbac.userRoles.detail(userId), data)
      // Role chips on the users list and user counts on the roles list.
      return Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.rbac.roles.all }),
      ])
    },
  })
}
