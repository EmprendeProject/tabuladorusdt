// Precios de un producto: siempre hay un Precio 1 y, opcionalmente, un Precio 2.

// Precio 2 válido = número mayor que 0. Cualquier otra cosa significa "no tiene".
export const normalizarPrecio2 = (value) => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

export const tienePrecio2 = (producto) => normalizarPrecio2(producto?.precio2) !== null

// En el catálogo público el Precio 1 ya viene calculado en `precioSugeridoUsd`.
export const precioDe = (producto, precioN = 1) => {
  const precio2 = normalizarPrecio2(producto?.precio2)
  if (precioN === 2 && precio2 !== null) return precio2
  return Number(producto?.precioSugeridoUsd ?? producto?.precioUSDT) || 0
}

// [{ n, label, valor }] — un elemento si el producto tiene un solo precio, dos si tiene ambos.
export const preciosDe = (producto) => {
  const lista = [{ n: 1, label: 'Precio 1', valor: precioDe(producto, 1) }]
  if (tienePrecio2(producto)) lista.push({ n: 2, label: 'Precio 2', valor: precioDe(producto, 2) })
  return lista
}

export const formatearPrecio = (value, digits = 2) =>
  (Number(value) || 0).toLocaleString('es-VE', { minimumFractionDigits: digits, maximumFractionDigits: digits })
