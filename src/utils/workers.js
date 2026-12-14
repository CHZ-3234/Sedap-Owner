export const workerRoles = [
  { id: 'manager', label: 'Menejer' },
  { id: 'cashier', label: 'Kassir' },
  { id: 'cooker', label: 'Oshpaz' },
  { id: 'courier', label: 'Kuryer' },
]

export const workerRoleStyles = {
  owner: 'bg-primary/10 text-primary',
  manager: 'bg-info/10 text-info',
  cashier: 'bg-success/10 text-success',
  cooker: 'bg-warning/15 text-warning',
  courier: 'bg-secondary/15 text-secondary-content',
}

export const workerStatusMeta = {
  active: {
    label: 'Faol',
    className: 'bg-success/10 text-success',
    dot: 'bg-success',
  },
  inactive: {
    label: 'Faolsiz',
    className: 'bg-base-200 text-base-content/50',
    dot: 'bg-base-content/30',
  },
}

export function getWorkerRole(role) {
  return workerRoles.find((item) => item.id === role) || null
}
