import { getFirestoreDb } from '../firebase'

const STORAGE_KEY = 'ferreteria-el10-products'
const PRODUCT_COLLECTION = 'products'

async function getLocalProducts() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored !== null) {
    const products = JSON.parse(stored)
    if (!Array.isArray(products)) throw new Error('El catálogo local tiene un formato inválido.')
    return products
  }

  const response = await fetch('/productos.json')
  if (!response.ok) throw new Error('No pudimos cargar el catálogo inicial.')
  return response.json()
}

export async function getProducts() {
  const firestore = await getFirestoreDb()
  if (!firestore) return getLocalProducts()

  const { collection, getDocs } = await import('firebase/firestore')
  const snapshot = await getDocs(collection(firestore, PRODUCT_COLLECTION))
  return snapshot.docs.map((product) => ({ id: product.id, ...product.data() }))
}

export async function saveProduct(product) {
  const firestore = await getFirestoreDb()
  if (firestore) {
    const { addDoc, collection, doc, updateDoc } = await import('firebase/firestore')
    const { id, ...data } = product
    if (id !== undefined && id !== null && id !== '') {
      await updateDoc(doc(firestore, PRODUCT_COLLECTION, String(id)), data)
      return { ...data, id: String(id) }
    }
    const reference = await addDoc(collection(firestore, PRODUCT_COLLECTION), data)
    return { ...data, id: reference.id }
  }

  const products = await getLocalProducts()
  const savedProduct = product.id
    ? { ...product }
    : { ...product, id: products.reduce((max, entry) => Math.max(max, Number(entry.id) || 0), 0) + 1 }
  const updatedProducts = product.id
    ? products.map((entry) => String(entry.id) === String(product.id) ? savedProduct : entry)
    : [...products, savedProduct]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProducts))
  return savedProduct
}

export async function deleteProduct(productId) {
  const firestore = await getFirestoreDb()
  if (firestore) {
    const { deleteDoc, doc } = await import('firebase/firestore')
    await deleteDoc(doc(firestore, PRODUCT_COLLECTION, String(productId)))
    return
  }

  const products = await getLocalProducts()
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(products.filter((product) => String(product.id) !== String(productId))),
  )
}
