import { useEffect, useMemo, useState } from 'react'
import { Col, Container, Pagination, Row, Spinner } from 'react-bootstrap'
import styled from 'styled-components'
import { FaMagnifyingGlass, FaXmark } from 'react-icons/fa6'
import { useParams } from 'react-router-dom'
import Item from './Item'
import Seo from './Seo'
import { getProducts } from '../services/products'

const categoryNames = {
  herramientas: 'Herramientas',
  pintureria: 'Pinturería',
  electricidad: 'Electricidad',
  plomeria: 'Plomería',
}
const PAGE_SIZE = 6

const SearchToolbar = styled.form`
  display: flex;
  align-items: center;
  gap: 12px;
  width: min(100%, 430px);
  min-height: 48px;
  margin: 0 0 28px;
  padding: 0 14px;
  border: 1px solid #e2bd9b;
  background: #fffdf9;
  color: #a1491f;

  &:focus-within {
    outline: 3px solid rgba(230, 107, 31, .25);
    border-color: #d65317;
  }

  input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    color: #30271f;
    background: transparent;
    font: inherit;
    font-size: 14px;
  }

  button {
    display: grid;
    place-items: center;
    padding: 5px;
    border: 0;
    color: #8d4a27;
    background: transparent;
  }
`

export default function ItemListContainer() {
  const { categoryId } = useParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => {
    let isCurrent = true
    getProducts()
      .then((data) => { if (isCurrent) setProducts(data) })
      .catch((loadError) => { if (isCurrent) setError(`No pudimos cargar los productos. ${loadError.message}`) })
      .finally(() => { if (isCurrent) setLoading(false) })
    return () => { isCurrent = false }
  }, [])

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLocaleLowerCase('es')
    return products.filter((product) => {
      const matchesCategory = !categoryId || product.category === categoryId
      const matchesSearch = !normalizedQuery
        || `${product.name} ${product.categoryLabel} ${product.description}`.toLocaleLowerCase('es').includes(normalizedQuery)
      return matchesCategory && matchesSearch
    })
  }, [products, categoryId, searchTerm])

  const pageCount = Math.ceil(filteredProducts.length / PAGE_SIZE)
  const pageProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const title = categoryId ? categoryNames[categoryId] || 'Catálogo' : 'Todo para meterle mano'

  return (
    <Container fluid="xxl" className="catalog-section wrap">
      <Seo
        title={categoryId ? `${title} para tu proyecto` : 'Herramientas, pinturas y materiales'}
        description={`Encontrá productos de ${title.toLocaleLowerCase('es')} en Ferretería El 10. Calidad y asesoramiento para tus proyectos.`}
      />
      <div className="catalog-intro">
        <p className="eyebrow">FERRETERÍAEL10 · LA PASIÓN TAMBIÉN SE CONSTRUYE</p>
        <h1>{title}<span>.</span></h1>
        <p className="catalog-description">Herramientas, pinturas y materiales para tus proyectos. Con la garra y la pasión de Diego Armando Maradona, cada arreglo puede convertirse en una jugada maestra.</p>
        <div className="catalog-meta">
          <span>{loading ? 'Cargando productos…' : `${filteredProducts.length} productos disponibles`}</span>
          <span className="meta-rule" />
          <span>Asesoramiento de barrio · Calidad argentina</span>
        </div>
      </div>

      <SearchToolbar role="search" onSubmit={(event) => event.preventDefault()}>
        <FaMagnifyingGlass aria-hidden="true" />
        <input
          type="search"
          aria-label="Buscar productos"
          placeholder="Buscar herramientas, pinturas…"
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value)
            setPage(1)
          }}
        />
        {searchTerm && (
          <button type="button" aria-label="Limpiar búsqueda" onClick={() => setSearchTerm('')}>
            <FaXmark aria-hidden="true" />
          </button>
        )}
      </SearchToolbar>

      {loading ? (
        <div className="status-message" role="status">
          <Spinner animation="border" size="sm" aria-hidden="true" /> Preparando las herramientas…
        </div>
      ) : error ? (
        <div className="status-message error-message" role="alert">{error}</div>
      ) : pageProducts.length ? (
        <>
          <Row className="catalog-products">
            {pageProducts.map((product) => (
              <Col key={product.id} xs={6} lg={4}>
                <Item product={product} />
              </Col>
            ))}
          </Row>
          {pageCount > 1 && (
            <Pagination className="catalog-pagination" aria-label="Páginas de productos">
              <Pagination.Prev disabled={page === 1} onClick={() => setPage((current) => current - 1)} />
              {Array.from({ length: pageCount }, (_, index) => (
                <Pagination.Item
                  key={index + 1}
                  active={page === index + 1}
                  onClick={() => setPage(index + 1)}
                  aria-label={`Página ${index + 1}`}
                >
                  {index + 1}
                </Pagination.Item>
              ))}
              <Pagination.Next disabled={page === pageCount} onClick={() => setPage((current) => current + 1)} />
            </Pagination>
          )}
        </>
      ) : (
        <div className="status-message">
          {searchTerm ? 'No encontramos productos con esa búsqueda.' : 'Todavía no hay productos en esta categoría.'}
        </div>
      )}
    </Container>
  )
}
