export const slugifyHandle = (value) => {
  const base = String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

  const slug = base
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')

  return slug || 'tienda'
}

// Tramo del link de una categoría: "Ropa de Niños" → "ropa-de-ninos".
// Si el nombre no tiene letras ni números (p. ej. solo emojis) se usa tal cual.
export const slugCategoria = (nombre) => {
  const raw = String(nombre || '').trim().toLowerCase()
  if (!raw) return ''
  const slug = raw
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || raw
}
