import { useEffect, useState } from 'react'
import { Alert, Button, Col, Modal, Row, Spinner } from 'react-bootstrap'
import { FaPen, FaPlus, FaTrash } from 'react-icons/fa6'
import formatPrice from '../utils/formatPrice'
import Seo from '../components/Seo'
import { deleteProduct, getProducts, saveProduct } from '../services/products'

const categories = [
  { id: 'herramientas', label: 'Herramientas' },
  { id: 'pintureria', label: 'Pinturería' },
  { id: 'electricidad', label: 'Electricidad' },
  { id: 'plomeria', label: 'Plomería' },
]

const emptyForm = {
  name: '',
  category: 'herramientas',
  price: '',
  description: '',
  material: '',
  use: '',
  emoji: '🔧',
  tone: 'sand',
  badge: '',
}

export default function AdminPage() {
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function refreshProducts() {
    const data = await getProducts()
    setProducts(data)
  }

  useEffect(() => {
    let isCurrent = true
    getProducts()
      .then((data) => { if (isCurrent) setProducts(data) })
      .catch((loadError) => { if (isCurrent) setError(`No se pudo cargar el catálogo. ${loadError.message}`) })
      .finally(() => { if (isCurrent) setLoading(false) })
    return () => { isCurrent = false }
  }, [])

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setNotice('')
  }

  function startEditing(product) {
    setEditingId(product.id)
    setForm({ ...emptyForm, ...product, price: String(product.price) })
    setError('')
    setNotice('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const price = Number(form.price)
    if (!form.name.trim()) {
      setError('El nombre del producto es obligatorio.')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Ingresá un precio válido mayor a cero.')
      return
    }

    setSaving(true)
    setError('')
    setNotice('')
    try {
      const categoryLabel = categories.find((category) => category.id === form.category)?.label
      await saveProduct({
        ...form,
        id: editingId,
        name: form.name.trim(),
        categoryLabel,
        price,
        description: form.description.trim(),
        material: form.material.trim(),
        use: form.use.trim(),
        badge: form.badge.trim(),
      })
      await refreshProducts()
      setNotice(editingId ? 'Producto actualizado correctamente.' : 'Producto agregado correctamente.')
      resetForm()
    } catch (saveError) {
      setError(`No se pudo guardar el producto. ${saveError.message}`)
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return
    setSaving(true)
    setError('')
    try {
      await deleteProduct(pendingDelete.id)
      await refreshProducts()
      setNotice(`Se eliminó “${pendingDelete.name}”.`)
      setPendingDelete(null)
    } catch (deleteError) {
      setError(`No se pudo eliminar el producto. ${deleteError.message}`)
      setPendingDelete(null)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-section wrap">
      <Seo title="Gestión de productos" description="Administrá el catálogo de productos de Ferretería El 10." />
      <p className="eyebrow">FERRETERÍA EL10 · PANEL DE GESTIÓN</p>
      <h1>Administrar catálogo<span>.</span></h1>
      <p className="admin-intro">Los cambios se guardan en Firebase Firestore.</p>

      <Row className="admin-layout">
        <Col lg={5}>
          <form className="admin-form" onSubmit={handleSubmit}>
            <h2>{editingId ? 'Editar producto' : 'Agregar producto'}</h2>
            <label>
              Nombre *
              <input name="name" value={form.name} onChange={handleChange} required maxLength={100} />
            </label>
            <Row>
              <Col sm={7}>
                <label>
                  Categoría *
                  <select name="category" value={form.category} onChange={handleChange} required>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
                  </select>
                </label>
              </Col>
              <Col sm={5}>
                <label>
                  Precio (ARS) *
                  <input name="price" type="number" min="0.01" step="0.01" value={form.price} onChange={handleChange} required />
                </label>
              </Col>
            </Row>
            <label>
              Descripción
              <textarea name="description" rows="3" value={form.description} onChange={handleChange} maxLength={500} />
            </label>
            <label>
              Material / características
              <input name="material" value={form.material} onChange={handleChange} maxLength={120} />
            </label>
            <label>
              Uso recomendado
              <input name="use" value={form.use} onChange={handleChange} maxLength={120} />
            </label>
            <Row>
              <Col sm={4}>
                <label>
                  Ícono
                  <input name="emoji" value={form.emoji} onChange={handleChange} maxLength={8} />
                </label>
              </Col>
              <Col sm={8}>
                <label>
                  Sello opcional
                  <input name="badge" value={form.badge} onChange={handleChange} maxLength={40} />
                </label>
              </Col>
            </Row>
            {error && <Alert variant="danger" role="alert">{error}</Alert>}
            {notice && <Alert variant="success" role="status">{notice}</Alert>}
            <div className="admin-form-actions">
              <Button className="button button-dark" type="submit" disabled={saving}>
                {saving ? <Spinner size="sm" animation="border" aria-label="Guardando" /> : <FaPlus aria-hidden="true" />}
                {editingId ? 'Guardar cambios' : 'Agregar producto'}
              </Button>
              {editingId && <Button variant="outline-secondary" type="button" onClick={resetForm}>Cancelar edición</Button>}
            </div>
          </form>
        </Col>

        <Col lg={7}>
          <div className="admin-product-list">
            <div className="admin-list-heading">
              <h2>Productos del catálogo</h2>
              {!loading && <span>{products.length} productos</span>}
            </div>
            {loading ? (
              <p className="admin-loading" role="status"><Spinner animation="border" size="sm" /> Cargando catálogo…</p>
            ) : error && !products.length ? (
              <Alert variant="danger" role="alert">{error}</Alert>
            ) : products.length ? (
              products.map((product) => (
                <article className="admin-product-row" key={product.id}>
                  <span className={`admin-product-icon art-${product.tone || 'sand'}`} aria-hidden="true">{product.emoji || '🔧'}</span>
                  <div className="admin-product-copy">
                    <span className="product-category">{product.categoryLabel || product.category}</span>
                    <h3>{product.name}</h3>
                    <strong>{formatPrice(product.price)}</strong>
                  </div>
                  <div className="admin-product-actions">
                    <Button variant="outline-secondary" aria-label={`Editar ${product.name}`} onClick={() => startEditing(product)}>
                      <FaPen aria-hidden="true" />
                    </Button>
                    <Button variant="outline-danger" aria-label={`Eliminar ${product.name}`} onClick={() => setPendingDelete(product)}>
                      <FaTrash aria-hidden="true" />
                    </Button>
                  </div>
                </article>
              ))
            ) : (
              <p className="admin-empty">Todavía no hay productos. Agregá el primero desde el formulario.</p>
            )}
          </div>
        </Col>
      </Row>

      <Modal show={Boolean(pendingDelete)} onHide={() => setPendingDelete(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>¿Eliminar este producto?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {pendingDelete && <>Se eliminará <strong>{pendingDelete.name}</strong> del catálogo. Esta acción no se puede deshacer.</>}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setPendingDelete(null)} disabled={saving}>Cancelar</Button>
          <Button variant="danger" onClick={confirmDelete} disabled={saving}>
            {saving ? 'Eliminando…' : 'Eliminar producto'}
          </Button>
        </Modal.Footer>
      </Modal>
    </section>
  )
}
