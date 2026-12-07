import { useCallback, useEffect, useMemo, useState } from 'react'
import { categoriasRepository } from '../data/categoriasRepository'
import { PRODUCTOS_CHANGED_EVENT } from '../data/productosRepository'

export function useCategorias({ tiendaId } = {}) {
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [actualizandoId, setActualizandoId] = useState('')
  const [eliminandoId, setEliminandoId] = useState('')
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    setError('')
    setCargando(true)
    try {
      const data = await categoriasRepository.listAll({ tiendaId })
      setCategorias(Array.isArray(data) ? data : [])
    } catch (e) {
      setCategorias([])
      setError(e?.message || 'No se pudieron cargar las categorías')
    } finally {
      setCargando(false)
    }
  }, [tiendaId])

  useEffect(() => {
    refresh()

    // Una carga masiva puede crear categorías nuevas.
    const onChanged = () => refresh()
    globalThis.addEventListener?.(PRODUCTOS_CHANGED_EVENT, onChanged)
    return () => globalThis.removeEventListener?.(PRODUCTOS_CHANGED_EVENT, onChanged)
  }, [refresh])

  const createCategoria = useCallback(async (nombre) => {
    setError('')
    setGuardando(true)
    try {
      const created = await categoriasRepository.create({ nombre, tiendaId })
      setCategorias((prev) => {
        const next = [...(prev || [])]
        // evitar duplicados por nombre
        if (!next.some((c) => String(c?.nombre || '').toLowerCase() === String(created?.nombre || '').toLowerCase())) {
          next.push(created)
        }
        next.sort((a, b) => String(a?.nombre || '').localeCompare(String(b?.nombre || ''), 'es'))
        return next
      })
      return created
    } catch (e) {
      setError(e?.message || 'No se pudo crear la categoría')
      throw e
    } finally {
      setGuardando(false)
    }
  }, [tiendaId])

  const updateCategoria = useCallback(async (id, nombre) => {
    const cleanId = String(id || '').trim()
    if (!cleanId) throw new Error('El id de la categoría es requerido')

    const clean = String(nombre || '').trim()
    if (!clean) throw new Error('El nombre de la categoría es requerido')

    setError('')
    setActualizandoId(cleanId)
    try {
      const updated = await categoriasRepository.update({ id: cleanId, nombre: clean })
      setCategorias((prev) => {
        const next = (prev || []).map((c) => (String(c?.id || '') === cleanId ? updated : c))
        next.sort((a, b) => String(a?.nombre || '').localeCompare(String(b?.nombre || ''), 'es'))
        return next
      })
      return updated
    } catch (e) {
      setError(e?.message || 'No se pudo actualizar la categoría')
      throw e
    } finally {
      setActualizandoId('')
    }
  }, [])

  const removeCategoria = useCallback(async (id) => {
    const cleanId = String(id || '').trim()
    if (!cleanId) throw new Error('El id de la categoría es requerido')

    setError('')
    setEliminandoId(cleanId)
    try {
      await categoriasRepository.remove({ id: cleanId })
      setCategorias((prev) => (prev || []).filter((c) => String(c?.id || '') !== cleanId))
      return { id: cleanId }
    } catch (e) {
      setError(e?.message || 'No se pudo eliminar la categoría')
      throw e
    } finally {
      setEliminandoId('')
    }
  }, [])

  const nombres = useMemo(() => {
    return (categorias || []).map((c) => c?.nombre).filter(Boolean)
  }, [categorias])

  return {
    categorias,
    nombres,
    cargando,
    guardando,
    actualizandoId,
    eliminandoId,
    error,
    refresh,
    createCategoria,
    updateCategoria,
    removeCategoria,
  }
}
