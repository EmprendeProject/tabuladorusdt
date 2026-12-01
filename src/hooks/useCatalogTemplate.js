import { useEffect, useState } from 'react'
import {
  catalogSettingsRepository,
  DEFAULT_CATALOG_TEMPLATE,
} from '../data/catalogSettingsRepository'

export const useCatalogTemplate = ({ enableSave = false, ownerId, tiendaId, publico = false } = {}) => {
  const [catalogTemplate, setCatalogTemplate] = useState(DEFAULT_CATALOG_TEMPLATE)
  const [logoUrl, setLogoUrl] = useState(null)
  const [accentColor, setAccentColor] = useState(null)
  const [mostrarPrecioBs, setMostrarPrecioBs] = useState(true)
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let mounted = true

    // En el panel esperamos a saber qué catálogo está activo (evita consultas de más).
    if (enableSave && !tiendaId) return undefined

    setCargando(true)

    catalogSettingsRepository
      .fetchTemplate({ ownerId, tiendaId, publico })
      .then((data) => {
        if (!mounted) return
        setCatalogTemplate(data.template)
        setLogoUrl(data.logoUrl)
        setAccentColor(data.accentColor)
        setMostrarPrecioBs(data.mostrarPrecioBs ?? true)
      })
      .catch((e) => {
        if (!mounted) return
        setError(e?.message || 'No se pudo cargar la plantilla del catálogo')
        setCatalogTemplate(DEFAULT_CATALOG_TEMPLATE)
      })
      .finally(() => {
        if (!mounted) return
        setCargando(false)
      })

    const unsubscribe = tiendaId
      ? catalogSettingsRepository.subscribeTemplate({
        tiendaId,
        publico,
        onChange: (next) => {
          setCatalogTemplate(next.template)
          setLogoUrl(next.logoUrl)
          setAccentColor(next.accentColor)
          setMostrarPrecioBs(next.mostrarPrecioBs ?? true)
        },
      })
      : null

    return () => {
      mounted = false
      unsubscribe?.()
    }
  }, [enableSave, ownerId, publico, tiendaId])

  const guardar = async (nextTemplate) => {
    if (!enableSave) return

    setError('')
    setGuardando(true)

    try {
      const saved = await catalogSettingsRepository.saveTemplate(nextTemplate, { ownerId, tiendaId })
      setCatalogTemplate(saved)
    } catch (e) {
      setError(e?.message || 'No se pudo guardar la plantilla del catálogo')
    } finally {
      setGuardando(false)
    }
  }

  const guardarLogo = async (nextLogoUrl) => {
    if (!enableSave) return

    setError('')
    setGuardando(true)

    try {
      const saved = await catalogSettingsRepository.saveLogoUrl(nextLogoUrl, { ownerId, tiendaId })
      setLogoUrl(saved)
    } catch (e) {
      setError(e?.message || 'No se pudo guardar el logo')
    } finally {
      setGuardando(false)
    }
  }

  const guardarColor = async (nextColor) => {
    if (!enableSave) return

    setError('')
    setGuardando(true)

    try {
      const saved = await catalogSettingsRepository.saveAccentColor(nextColor, { ownerId, tiendaId })
      setAccentColor(saved)
    } catch (e) {
      setError(e?.message || 'No se pudo guardar el color')
    } finally {
      setGuardando(false)
    }
  }

  const guardarMostrarPrecioBs = async (value) => {
    // Actualizar estado local inmediatamente para respuesta instantánea
    setMostrarPrecioBs(value)
    if (!enableSave) return

    try {
      await catalogSettingsRepository.saveMostrarPrecioBs(value, { ownerId, tiendaId })
    } catch (e) {
      // Revertir si falla
      setMostrarPrecioBs(!value)
      setError(e?.message || 'No se pudo guardar la preferencia')
    }
  }

  return {
    catalogTemplate,
    setCatalogTemplate: enableSave ? guardar : setCatalogTemplate,
    logoUrl,
    setLogoUrl: enableSave ? guardarLogo : setLogoUrl,
    accentColor,
    setAccentColor: enableSave ? guardarColor : setAccentColor,
    mostrarPrecioBs,
    setMostrarPrecioBs: guardarMostrarPrecioBs,
    cargando,
    guardando,
    error,
  }
}
