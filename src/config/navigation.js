import { FiBarChart2, FiCalendar, FiUserCheck, FiClipboard, FiCoffee, FiDollarSign, FiGrid, FiMapPin, FiUser, FiUsers } from 'react-icons/fi'

export const navigation = [
  { to: '/', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/orders', label: 'Buyurtmalar', icon: FiClipboard },
  { to: '/analytics', label: 'Analitika', icon: FiBarChart2 },
  { to: '/foods', label: 'Taomlar', icon: FiCoffee },
  { to: '/calendar', label: 'Taqvim', icon: FiCalendar },
  { to: '/workers', label: 'Xodimlar', icon: FiUsers },
  { to: '/attendance', label: 'Davomat', icon: FiUserCheck },
  { to: '/payroll', label: 'Oylik', icon: FiDollarSign },
  { to: '/branches', label: 'Filiallar', icon: FiMapPin },
  { to: '/profile', label: 'Profil', icon: FiUser },
]
