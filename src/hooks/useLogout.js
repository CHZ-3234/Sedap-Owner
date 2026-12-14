import { useCallback } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { logout } from '@/features/auth/authSlice'

export default function useLogout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()

  return useCallback(async () => {
    // json-server has no logout endpoint: clear the session on the client only.
    dispatch(logout())
    toast.success('Tizimdan chiqdingiz')
    navigate('/login', { replace: true })
  }, [dispatch, navigate])
}
