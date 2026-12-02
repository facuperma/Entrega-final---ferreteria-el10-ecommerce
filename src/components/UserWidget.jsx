import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthStore'
import { getGreetingName } from '../utils/getGreetingName'

export default function UserWidget() {
  const { user, logout } = useAuth()
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    try {
      await logout()
    } catch (error) {
      setLogoutError(`No se pudo cerrar la sesión. ${error.message}`)
    }
  }

  if (user) {
    const firstName = getGreetingName(user.displayName)

    return (
      <div className="user-widget">
        <NavLink to="/perfil" className="user-greeting">Hola, <strong>{firstName}</strong></NavLink>
        <NavLink to="/admin">Administrar</NavLink>
        <button type="button" onClick={handleLogout}>Salir</button>
        {logoutError && <span className="logout-error" role="alert">{logoutError}</span>}
      </div>
    )
  }

  return (
    <div className="user-widget">
      <NavLink to="/ingresar">Ingresar</NavLink>
      <NavLink className="user-register" to="/registro">Registrarse</NavLink>
    </div>
  )
}
