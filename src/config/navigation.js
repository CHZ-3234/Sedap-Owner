import { FiGrid, FiMapPin, FiUser, FiUsers } from 'react-icons/fi'

export const navigation = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/workers', label: 'Xodimlar', icon: FiUsers },
  { to: '/branches', label: 'Filiallar', icon: FiMapPin },
  { to: '/profile', label: 'Profil', icon: FiUser },
]
