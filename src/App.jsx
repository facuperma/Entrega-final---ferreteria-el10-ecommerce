import { lazy, Suspense } from 'react'
import { Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import ItemListContainer from './components/ItemListContainer'
import AuthPage from './pages/AuthPage'
import CartPage from './pages/CartPage'
import NotFound from './pages/NotFound'
import ProductDetail from './pages/ProductDetail'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

const AdminPage = lazy(() => import('./pages/AdminPage'))

function CategoryItemList() {
  const { categoryId } = useParams()
  return <ItemListContainer key={categoryId} />
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<ItemListContainer />} />
        <Route path="/categoria/:categoryId" element={<CategoryItemList />} />
        <Route path="/producto/:id" element={<ProductDetail />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route path="/ingresar" element={<AuthPage key="ingresar" mode="ingresar" />} />
        <Route path="/registro" element={<AuthPage key="registro" mode="registro" />} />
        <Route path="/perfil" element={<ProtectedRoute><AuthPage mode="perfil" /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute><Suspense fallback={<div className="wrap status-message" role="status">Abriendo el panel…</div>}><AdminPage /></Suspense></ProtectedRoute>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
