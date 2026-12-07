import { getSessionUser, supabase } from '../lib/supabase'

const mapRows = (rows) => (rows || []).filter(Boolean)

const toFriendlyCategoriasError = (error) => {
  const msg = String(error?.message || '')
  const code = String(error?.code || '')

  // Nombre duplicado (índice único case-insensitive por tienda/usuario).
  if (code === '23505' || msg.toLowerCase().includes('duplicate key')) {
    return new Error('Ya existe una categoría con ese nombre.')
  }

  // Errores típicos cuando RLS/GRANTs no permiten insertar/editar/leer.
  const looksLikeRls = msg.toLowerCase().includes('row-level security')
  const looksLikePermission = msg.toLowerCase().includes('permission denied') || code === '42501'

  // Si el repo intenta usar owner_id pero la tabla aún no fue migrada.
  const looksLikeMissingColumn = code === '42703' || msg.toLowerCase().includes('column')

  if (looksLikeMissingColumn || looksLikeRls || looksLikePermission) {
    return new Error(
      'No se pudo guardar la categoría por permisos/políticas (RLS) en Supabase. ' +
        'Solución: migra la tabla `categorias` a multiusuario (owner_id + policies) ejecutando el bloque CATEGORIAS del archivo `SUPABASE_MULTIUSER_AUTH.sql`.'
    )
  }

  return error
}

export const categoriasRepository = {
  // `tiendaId` filtra por catálogo. Sin él, trae todas las del usuario.
  async listAll({ tiendaId } = {}) {
    let q = supabase.from('categorias').select('id,nombre,created_at')
    if (tiendaId) q = q.eq('tienda_id', tiendaId)
    const { data, error } = await q.order('nombre', { ascending: true })

    if (error) throw toFriendlyCategoriasError(error)
    return mapRows(data)
  },

  async create({ nombre, tiendaId }) {
    const clean = String(nombre || '').trim()
    if (!clean) throw new Error('El nombre de la categoría es requerido')

    const userId = (await getSessionUser())?.id
    if (!userId) throw new Error('No hay sesión activa. Inicia sesión para crear categorías.')

    // En esquema multiusuario, `owner_id` es requerido por RLS.
    // Si tu tabla antigua no tiene owner_id, esto disparará un error claro.
    const { data, error } = await supabase
      .from('categorias')
      .insert([{ owner_id: userId, nombre: clean, ...(tiendaId ? { tienda_id: tiendaId } : {}) }])
      .select('id,nombre,created_at')
      .maybeSingle()

    if (error) throw toFriendlyCategoriasError(error)
    return data
  },

  async update({ id, nombre }) {
    const cleanId = String(id || '').trim()
    if (!cleanId) throw new Error('El id de la categoría es requerido')

    const clean = String(nombre || '').trim()
    if (!clean) throw new Error('El nombre de la categoría es requerido')

    const { data, error } = await supabase
      .from('categorias')
      .update({ nombre: clean })
      .eq('id', cleanId)
      .select('id,nombre,created_at')
      .maybeSingle()

    if (error) throw toFriendlyCategoriasError(error)
    if (!data) throw new Error('No se encontró la categoría o no tienes permisos para editarla.')
    return data
  },

  async remove({ id }) {
    const cleanId = String(id || '').trim()
    if (!cleanId) throw new Error('El id de la categoría es requerido')

    const { error } = await supabase
      .from('categorias')
      .delete()
      .eq('id', cleanId)

    if (error) throw toFriendlyCategoriasError(error)
    return { id: cleanId }
  },
}
