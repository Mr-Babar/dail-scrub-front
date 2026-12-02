import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'

// Permission checks for the UI. Cosmetic only: the backend checks every request.
const EMPTY = Object.freeze([])
const selectPermissionList = (state) => selectUser(state)?.permissions ?? EMPTY

const toList = (codes) => (Array.isArray(codes) ? codes : [codes])

// Set of the current user's permission codes (same Set until the list changes).
export function usePermissions() {
  const list = useSelector(selectPermissionList)
  return useMemo(() => new Set(list), [list])
}

// true when the user has ALL the given codes. `undefined`/empty = no requirement.
export function usePermission(codes) {
  const permissions = usePermissions()
  if (!codes || (Array.isArray(codes) && codes.length === 0)) return true
  return toList(codes).every((code) => permissions.has(code))
}

// true when the user has AT LEAST ONE of the given codes.
export function useHasAnyPermission(codes) {
  const permissions = usePermissions()
  return toList(codes).some((code) => permissions.has(code))
}

export const hasAllPermissions = (permissionSet, codes) =>
  !codes || toList(codes).every((code) => permissionSet.has(code))
