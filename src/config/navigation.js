import { FiBarChart2, FiMapPin, FiUser, FiUsers } from 'react-icons/fi'

export const navigation = [
  { to: '/', label: 'Sotuvlar', icon: FiBarChart2, end: true },
  { to: '/workers', label: 'Xodimlar', icon: FiUsers },
  { to: '/branches', label: 'Filiallar', icon: FiMapPin },
  { to: '/profile', label: 'Profil', icon: FiUser },
]
