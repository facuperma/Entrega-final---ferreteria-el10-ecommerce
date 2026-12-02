import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthStore'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="wrap status-message" role="status">Verificando tu sesión…</div>
  if (!user) return <Navigate to="/ingresar" replace state={{ from: location }} />
  return children
}
