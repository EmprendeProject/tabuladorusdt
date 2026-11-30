import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { precioDe, tienePrecio2 } from '../lib/precios'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState([]) // [{ key, producto, cantidad, precioN }]

  // Un mismo producto con Precio 1 y con Precio 2 son dos líneas distintas.
  const addItem = useCallback((producto, cantidad = 1, precioN = 1) => {
    const n = precioN === 2 && tienePrecio2(producto) ? 2 : 1
    const key = `${producto.id}:${n}`
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key)
      if (idx !== -1) {
        const next = [...prev]
        next[idx] = { ...next[idx], cantidad: next[idx].cantidad + cantidad }
        return next
      }
      return [...prev, { key, producto, cantidad, precioN: n }]
    })
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key))
  }, [])

  const updateCantidad = useCallback((key, cantidad) => {
    const n = Math.max(1, Number(cantidad) || 1)
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, cantidad: n } : i)),
    )
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const totalItems = useMemo(() => items.reduce((acc, i) => acc + i.cantidad, 0), [items])

  const totalUSD = useMemo(
    () =>
      items.reduce((acc, i) => acc + precioDe(i.producto, i.precioN) * i.cantidad, 0),
    [items],
  )

  const value = useMemo(
    () => ({ items, addItem, removeItem, updateCantidad, clearCart, totalItems, totalUSD }),
    [items, addItem, removeItem, updateCantidad, clearCart, totalItems, totalUSD],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de <CartProvider>')
  return ctx
}
