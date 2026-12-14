import { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchRoles, selectRolesState } from '@/features/roles/rolesSlice'
import { roleLabels } from '@/utils/formatters'
import { workerRoleStyles } from '@/utils/workers'

const CUSTOM_ROLE_STYLE = 'bg-base-200 text-base-content/70'

// Roles come from the server (`/roles`); the built-in list is only a fallback
// while they load or if the server has no roles table.
export default function useRoles() {
  const dispatch = useDispatch()
  const { items, status } = useSelector(selectRolesState)

  useEffect(() => {
    if (status === 'idle') dispatch(fetchRoles())
  }, [dispatch, status])

  return useMemo(() => {
    const roles =
      items.length > 0
        ? items
        : Object.entries(roleLabels).map(([id, label]) => ({ id, label, system: true }))
    const byId = Object.fromEntries(roles.map((role) => [role.id, role]))

    return {
      roles,
      // Roles a new worker can get (owner is not assignable).
      assignable: roles.filter((role) => role.id !== 'owner'),
      label: (id) => byId[id]?.label || roleLabels[id] || id,
      style: (id) => workerRoleStyles[id] || CUSTOM_ROLE_STYLE,
    }
  }, [items])
}
