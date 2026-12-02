import { getApp, getApps, initializeApp } from 'firebase/app'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseConfigured = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId,
)
const firebaseOptions = Object.fromEntries(
  Object.entries(config).filter(([, value]) => Boolean(value)),
)
const app = firebaseConfigured
  ? (getApps().length ? getApp() : initializeApp(firebaseOptions))
  : null

export async function getFirebaseAuth() {
  if (!app) return null
  const { getAuth } = await import('firebase/auth')
  return getAuth(app)
}

export async function getFirestoreDb() {
  if (!app) return null
  const { getFirestore } = await import('firebase/firestore')
  return getFirestore(app)
}
