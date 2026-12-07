import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import ToastStack from './components/ToastStack';
import { useToasts } from './hooks/useToasts';
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'

import ErrorBoundary from './components/ErrorBoundary'
import { CardPageSkeleton, CatalogoSkeleton, PageSkeleton, PanelSkeleton, SuperAdminSkeleton } from './components/Skeletons'
import FloatingWhatsAppButton from './components/FloatingWhatsAppButton'
import FloatingLocationButton from './components/FloatingLocationButton'
import NotFoundPage from './pages/NotFoundPage'
import { tiendasRepository } from './data/tiendasRepository'
import { perfilesRepository } from './data/perfilesRepository'
import { suscripcionesRepository } from './data/suscripcionesRepository'
import { paginasRepository } from './data/paginasRepository'

const loadCatalogo = () => import('./components/CatalogoProductos')
const CatalogoProductos = lazy(loadCatalogo)
const PaginaPublica = lazy(() => import('./pages/PaginaPublica'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const LandingPage = lazy(() => import('./pages/LandingPage'))
const SuperAdminPage = lazy(() => import('./pages/SuperAdminPage'))
const EmailVerificationSent = lazy(() => import('./pages/EmailVerificationSent'))
const EmailVerifiedPage = lazy(() => import('./pages/EmailVerifiedPage'))
const PricingPage = lazy(() => import('./pages/PricingPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const PaymentPendingPage = lazy(() => import('./pages/PaymentPendingPage'))
const PaymentThanksPage = lazy(() => import('./pages/PaymentThanksPage'))
const SalesPage = lazy(() => import('./pages/SalesPage'))
const SalesPage2 = lazy(() => import('./pages/SalesPage2'))
const SalesPage3 = lazy(() => import('./pages/SalesPage3'))

const LegacyCatalogRedirect = () => {
  const { handle } = useParams()
  return <Navigate to={`/${handle}`} replace />
}

// Resuelve cataly.app/:handle → catálogo o página Premium (comparten el mismo espacio de links).
const PublicSlugRoute = () => {
  const { handle } = useParams()
  // Guardamos el handle resuelto: si no coincide con el actual, estamos cargando.
  const [state, setState] = useState({ handle: null, error: '', tienda: null, pagina: null })

  useEffect(() => {
    let mounted = true

    // Lo más probable es un catálogo: su código se baja mientras llega la respuesta.
    loadCatalogo().catch(() => {})

    ;(async () => {
      try {
        const t = await tiendasRepository.getByHandle(handle)
        if (t) {
          if (mounted) setState({ handle, error: '', tienda: t, pagina: null })
          return
        }
        const p = await paginasRepository.getPublicBySlug(handle)
        if (mounted) setState({ handle, error: '', tienda: null, pagina: p })
      } catch (e) {
        if (mounted) setState({ handle, error: e?.message || 'No se pudo cargar la página.', tienda: null, pagina: null })
      }
    })()

    return () => {
      mounted = false
    }
  }, [handle])

  if (state.handle !== handle) return <CatalogoSkeleton />
  if (state.error) {
    return <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 text-gray-600">{state.error}</div>
  }
  if (state.pagina) return <PaginaPublica pagina={state.pagina} />
  return <CatalogoTiendaPublica key={state.tienda?.id || 'none'} tienda={state.tienda} />
}

const CatalogoTiendaPublica = ({ tienda }) => {
  // cataly.shop/tienda/zapatos abre el catálogo ya filtrado; tocar una categoría cambia el link
  // para poder copiarlo y compartirlo, y el botón Atrás vuelve a la categoría anterior.
  const { handle, categoria = '' } = useParams()
  const navigate = useNavigate()
  const cambiarCategoria = useCallback(
    (slug) => navigate(slug ? `/${handle}/${encodeURIComponent(slug)}` : `/${handle}`),
    [handle, navigate]
  )
  const [telefonoWhatsApp, setTelefonoWhatsApp] = useState('')
  const [mapsUrlNegocio, setMapsUrlNegocio] = useState('')

  const [catalogAllowed, setCatalogAllowed] = useState(true)
  const [catalogChecking, setCatalogChecking] = useState(Boolean(tienda?.ownerId))

  useEffect(() => {
    let mounted = true

    if (!tienda?.ownerId) {
      Promise.resolve().then(() => {
        if (!mounted) return
        setCatalogAllowed(true)
        setCatalogChecking(false)
      })
      return () => {
        mounted = false
      }
    }

    ;(async () => {
      setCatalogChecking(true)
      try {
        const allowed = await suscripcionesRepository.getCatalogAccessForTienda({ tiendaId: tienda.id, ownerId: tienda.ownerId })
        if (!mounted) return
        // Si la función aún no existe (null), no bloqueamos el catálogo.
        setCatalogAllowed(typeof allowed === 'boolean' ? allowed : true)
      } catch {
        if (!mounted) return
        setCatalogAllowed(true)
      } finally {
        if (mounted) setCatalogChecking(false)
      }
    })()

    return () => {
      mounted = false
    }
  }, [tienda?.id, tienda?.ownerId])

  useEffect(() => {
    let mounted = true
    if (!tienda?.ownerId) {
      // Evitar setState síncrono directo en el cuerpo del effect (regla lint).
      Promise.resolve().then(() => {
        if (!mounted) return
        setTelefonoWhatsApp('')
        // setDireccionNegocio('')
        setMapsUrlNegocio('')
      })
      return () => {
        mounted = false
      }
    }

    ;(async () => {
      try {
        const contacto = await perfilesRepository.getPublicContactByUserId(tienda.ownerId)
        if (!mounted) return
        setTelefonoWhatsApp(contacto?.telefono || '')
        // setDireccionNegocio(contacto?.direccion || '')
        setMapsUrlNegocio(contacto?.mapsUrl || '')
      } catch {
        if (!mounted) return
        setTelefonoWhatsApp('')
        // setDireccionNegocio('')
        setMapsUrlNegocio('')
      }
    })()

    return () => {
      mounted = false
    }
  }, [tienda?.ownerId])

  if (!tienda) {
    return (
      <NotFoundPage
        title="¡Hey! No se encontró esta ruta"
        description={
          <>
            Esta página no existe o el enlace no es válido. Regístrate en{' '}
            <span className="text-primary font-bold">Cataly</span> para crear o reactivar tu catálogo.
          </>
        }
        primaryCtaLabel="Ir al inicio"
        primaryCtaTo="/"
      />
    )
  }

  if (!catalogChecking && !catalogAllowed) {
    return (
      <NotFoundPage
        title="¡Hey! No se encontró esta ruta"
        description={
          <>
            Tu suscripción ha expirado o el enlace no es válido. Regístrate en{' '}
            <span className="text-primary font-bold">Cataly</span> para reactivar tu catálogo.
          </>
        }
        primaryCtaLabel="Ir al inicio"
        primaryCtaTo="/"
      />
    )
  }

  // Productos y apariencia se piden a la vez que se verifica el acceso; hasta tener la
  // respuesta (`ready`) solo se ve el skeleton, nunca el contenido de una cuenta vencida.
  return (
    <div className="min-h-screen bg-gray-50">
      {catalogChecking ? null : (
        <div className="border-b bg-white">
          <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-gray-800">{tienda.nombreNegocio || 'Catálogo'}</span>
            <Link to="/admin" className="text-sm text-gray-600 hover:text-gray-900">Mi catálogo</Link>
          </div>
        </div>
      )}

      <Suspense fallback={<CatalogoSkeleton />}>
        <CatalogoProductos
          ownerId={tienda.ownerId}
          tiendaId={tienda.id || undefined}
          brandName={tienda?.nombreNegocio || ''}
          telefono={telefonoWhatsApp}
          ready={!catalogChecking}
          categoriaSlug={categoria}
          onCategoriaSlugChange={cambiarCategoria}
        />
      </Suspense>

      {catalogChecking ? null : (
        <>
          <FloatingLocationButton url={mapsUrlNegocio} />

          <FloatingWhatsAppButton
            number={telefonoWhatsApp}
            message={
              tienda?.nombreNegocio
                ? `Hola, vengo del catálogo de ${tienda.nombreNegocio}. Me gustaría consultar por un producto.`
                : 'Hola, vengo del catálogo. Me gustaría consultar por un producto.'
            }
          />
        </>
      )}
    </div>
  )
}

// Cada pantalla se descarga solo cuando se visita, con un skeleton acorde mientras llega.
const withSkeleton = (element, fallback = <PageSkeleton />) => <Suspense fallback={fallback}>{element}</Suspense>

function App() {
  const { toasts, dismissToast } = useToasts();
  return (
    <>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <BrowserRouter>
        <ErrorBoundary>
        <Routes>
          <Route path="/" element={withSkeleton(<LandingPage />)} />
          <Route path="/landing" element={withSkeleton(<SalesPage />)} />
          <Route path="/landing2" element={withSkeleton(<SalesPage2 />)} />
          <Route path="/landing3" element={withSkeleton(<SalesPage3 />)} />
          <Route path="/precios" element={withSkeleton(<PricingPage />)} />
          <Route path="/checkout" element={withSkeleton(<CheckoutPage />)} />
          <Route path="/pago/gracias" element={withSkeleton(<PaymentThanksPage />)} />
          <Route path="/pago/pendiente" element={withSkeleton(<PaymentPendingPage />)} />
          <Route path="/catalogo" element={<Navigate to="/" replace />} />
          <Route path="/t/:handle" element={<LegacyCatalogRedirect />} />
          <Route path="/superadmin" element={withSkeleton(<SuperAdminPage />, <SuperAdminSkeleton />)} />
          {/* Una sola ruta con la categoría opcional: cambiar de categoría no vuelve a cargar el catálogo. */}
          <Route path="/:handle/:categoria?" element={withSkeleton(<PublicSlugRoute />, <CatalogoSkeleton />)} />
          <Route path="/login" element={withSkeleton(<LoginPage />, <CardPageSkeleton />)} />
          <Route path="/register" element={withSkeleton(<RegisterPage />, <CardPageSkeleton />)} />
          <Route path="/verifica-email" element={withSkeleton(<EmailVerificationSent />, <CardPageSkeleton />)} />
        <Route path="/email-verified" element={withSkeleton(<EmailVerifiedPage />, <CardPageSkeleton />)} />
        <Route path="/pricing" element={withSkeleton(<PricingPage />)} />
          <Route path="/admin" element={withSkeleton(<AdminPage />, <PanelSkeleton />)} />
          <Route path="/admin/catalogos" element={withSkeleton(<AdminPage section="catalogos" />, <PanelSkeleton />)} />
          <Route path="/admin/paginas" element={withSkeleton(<AdminPage section="paginas" />, <PanelSkeleton />)} />
          <Route path="/dashboard" element={<Navigate to="/admin" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </ErrorBoundary>
      </BrowserRouter>
    </>
  )
}

export default App
