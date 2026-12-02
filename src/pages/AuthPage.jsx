import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthStore'
import Seo from '../components/Seo'
import { getGreetingName } from '../utils/getGreetingName'

const emptyForm = { name: '', email: '', password: '', confirm: '' }

export default function AuthPage({ mode }) {
  const isRegister = mode === 'registro'
  const isProfile = mode === 'perfil'
  const { user, authError, login, register, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (isRegister && form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.')
    if (isRegister && form.password !== form.confirm) return setError('Las contraseñas no coinciden.')
    setSubmitting(true)
    try {
      if (isRegister) await register(form)
      else await login(form)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (authError) {
      setError(authError.message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    try {
      await logout()
    } catch (logoutError) {
      setError(`No se pudo cerrar la sesión. ${logoutError.message}`)
    }
  }

  if (user) {
    const firstName = getGreetingName(user.displayName)

    return (
      <section className="auth-section wrap">
        <Seo title="Mi cuenta" description="Tu cuenta de cliente de Ferretería El 10." />
        <div className="auth-card">
          <p className="eyebrow">FERRETERÍA EL10 · MI CUENTA</p>
          <h1>Hola, {firstName}<span>.</span></h1>
          <p className="auth-lead">Ya iniciaste sesión con {user.email}.</p>
          {error && <p className="auth-error" role="alert">{error}</p>}
          {authError && <p className="auth-error" role="alert">{authError}</p>}
          <div className="auth-actions">
            <Link className="button button-dark" to="/">Ver catálogo <span>↗</span></Link>
            {!isProfile && <Link className="auth-secondary" to="/perfil">Mi perfil</Link>}
            <Link className="auth-secondary" to="/admin">Administrar productos</Link>
            <button className="auth-secondary" type="button" onClick={handleLogout}>Cerrar sesión</button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="auth-section wrap">
      <Seo
        title={isRegister ? 'Crear cuenta' : 'Ingresar'}
        description={isRegister ? 'Creá tu cuenta en Ferretería El 10.' : 'Ingresá a tu cuenta de Ferretería El 10.'}
      />
      <div className="auth-card">
        <nav className="auth-tabs" aria-label="Acceso a tu cuenta">
          <NavLink to="/ingresar">Ingresar</NavLink>
          <NavLink to="/registro">Crear cuenta</NavLink>
        </nav>
        <p className="eyebrow">FERRETERÍA EL10 · {isRegister ? 'NUEVO CLIENTE' : 'BIENVENIDO DE NUEVO'}</p>
        <h1>{isRegister ? 'Sumate al equipo' : 'Iniciá sesión'}<span>.</span></h1>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>Nombre<input name="name" type="text" autoComplete="name" required value={form.name} onChange={handleChange} /></label>
          )}
          <label>Email<input name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} /></label>
          <label>Contraseña<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required value={form.password} onChange={handleChange} /></label>
          {isRegister && (
            <label>Repetir contraseña<input name="confirm" type="password" autoComplete="new-password" required value={form.confirm} onChange={handleChange} /></label>
          )}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit" disabled={submitting}>
            {submitting ? 'Conectando…' : isRegister ? 'Crear cuenta' : 'Ingresar'} <span>↗</span>
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? '¿Ya tenés cuenta? ' : '¿Todavía no tenés cuenta? '}
          <Link to={isRegister ? '/ingresar' : '/registro'}>{isRegister ? 'Ingresá' : 'Registrate'}</Link>
        </p>
        <p className="auth-note">Acceso seguro mediante Firebase Authentication.</p>
      </div>
    </section>
  )
}
