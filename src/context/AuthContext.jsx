import { useEffect, useState } from 'react'
import { AuthContext } from './AuthStore'
import { firebaseConfigured, getFirebaseAuth } from '../firebase'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(firebaseConfigured)
  const [authError, setAuthError] = useState('')

  useEffect(() => {
    if (!firebaseConfigured) return undefined
    let isCurrent = true
    let unsubscribe

    getFirebaseAuth()
      .then((auth) => {
        if (!isCurrent || !auth) return
        return import('firebase/auth').then(({ onAuthStateChanged }) => {
          unsubscribe = onAuthStateChanged(
            auth,
            (currentUser) => {
              setUser(currentUser)
              setLoading(false)
              setAuthError('')
            },
            (error) => {
              setAuthError(`No se pudo verificar la sesión. ${error.message}`)
              setLoading(false)
            },
          )
        })
      })
      .catch((error) => {
        if (!isCurrent) return
        setAuthError(`No se pudo iniciar Firebase Authentication. ${error.message}`)
        setLoading(false)
      })

    return () => {
      isCurrent = false
      unsubscribe?.()
    }
  }, [])

  async function register({ name, email, password }) {
    const auth = await getFirebaseAuth()
    if (!auth) throw new Error('La autenticación no está configurada. Revisá las variables VITE_FIREBASE_* del archivo .env.')
    const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth')
    const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
    await updateProfile(credential.user, { displayName: name.trim() })
    setUser(credential.user)
  }

  async function login({ email, password }) {
    const auth = await getFirebaseAuth()
    if (!auth) throw new Error('La autenticación no está configurada. Revisá las variables VITE_FIREBASE_* del archivo .env.')
    const { signInWithEmailAndPassword } = await import('firebase/auth')
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
    setUser(credential.user)
  }

  async function logout() {
    const auth = await getFirebaseAuth()
    if (!auth) throw new Error('La autenticación no está configurada. Revisá las variables VITE_FIREBASE_* del archivo .env.')
    const { signOut } = await import('firebase/auth')
    await signOut(auth)
    setUser(null)
  }

  const value = { user, loading, authError, register, login, logout }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
