// Skeletons de carga: imitan la forma de cada pantalla mientras llegan los datos.

export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={`skeleton ${className.includes('rounded') ? '' : 'rounded-lg'} ${className}`} />
}

const times = (n) => Array.from({ length: n }, (_, i) => i)

// Envoltorio accesible: los lectores de pantalla anuncian "Cargando".
function Loading({ className = '', children }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">Cargando…</span>
      {children}
    </div>
  )
}

/** Catálogo público */
export function CatalogoSkeleton() {
  return (
    <Loading className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        <div className="mt-5 flex gap-2 overflow-hidden">
          {['w-16', 'w-24', 'w-20', 'w-24'].map((w, i) => (
            <Skeleton key={i} className={`h-9 shrink-0 rounded-full ${w}`} />
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {times(8).map((i) => (
            <div key={i}>
              <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
              <Skeleton className="mt-3 h-4 w-3/4" />
              <Skeleton className="mt-2 h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </Loading>
  )
}

/** Lista de productos del panel */
export function ProductListSkeleton({ rows = 6, grid = false }) {
  if (grid) {
    return (
      <Loading className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {times(rows).map((i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <Skeleton className="aspect-square w-full rounded-none" />
            <div className="space-y-2 p-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        ))}
      </Loading>
    )
  }
  return (
    <Loading className="divide-y divide-neutral-100 overflow-hidden rounded-3xl border border-neutral-200 bg-white">
      {times(rows).map((i) => (
        <div key={i} className="flex items-center gap-3 px-3.5 py-3">
          <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-6 w-10 rounded-full" />
        </div>
      ))}
    </Loading>
  )
}

/** Cuerpo de "Productos" en el panel */
export function ProductosPanelSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 pb-28 md:px-6 md:py-6">
      <div className="h-[140px] rounded-3xl bg-neutral-900 p-5">
        <div className="skeleton skeleton-dark h-3 w-28 rounded" />
        <div className="mt-8 grid grid-cols-2 gap-6">
          <div className="skeleton skeleton-dark h-8 w-24 rounded-lg" />
          <div className="skeleton skeleton-dark h-8 w-24 rounded-lg" />
        </div>
      </div>
      <Skeleton className="mt-6 h-7 w-32" />
      <Skeleton className="mt-3 h-12 w-full rounded-2xl" />
      <Skeleton className="mt-3 h-11 w-full rounded-2xl" />
      <div className="mt-4">
        <ProductListSkeleton />
      </div>
    </div>
  )
}

/** Panel completo (encabezado + productos) */
export function PanelSkeleton() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="flex h-16 items-center gap-3 border-b border-neutral-200 bg-white px-4 md:px-6">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-44" />
        </div>
        <Skeleton className="h-9 w-24 rounded-xl" />
      </div>
      <ProductosPanelSkeleton />
    </div>
  )
}

/** Tarjetas en lista (catálogos, páginas, cuentas, cobros) */
export function CardListSkeleton({ rows = 3, className = '' }) {
  return (
    <Loading className={`space-y-3 ${className}`}>
      {times(rows).map((i) => (
        <div key={i} className="rounded-2xl border border-neutral-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="h-9 w-20 rounded-xl" />
          </div>
        </div>
      ))}
    </Loading>
  )
}

/** Campos de formulario (datos del perfil) */
export function FieldsSkeleton({ rows = 4 }) {
  return (
    <Loading className="space-y-4">
      {times(rows).map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </Loading>
  )
}

/** Login / registro / pantallas con una tarjeta central */
export function CardPageSkeleton() {
  return (
    <Loading className="min-h-screen bg-white">
      <div className="flex h-[68px] items-center gap-3 border-b border-gray-100 px-5">
        <Skeleton className="h-9 w-9 rounded-xl" />
        <Skeleton className="h-5 w-28" />
      </div>
      <div className="mx-auto mt-10 max-w-[600px] px-4">
        <div className="space-y-5 rounded-3xl border border-gray-100 p-6">
          <Skeleton className="mx-auto h-8 w-48" />
          <Skeleton className="mx-auto h-4 w-36" />
          <FieldsSkeleton rows={2} />
          <Skeleton className="h-14 w-full rounded-2xl" />
        </div>
      </div>
    </Loading>
  )
}

/** Página genérica (landing, precios…) */
export function PageSkeleton() {
  return (
    <Loading className="min-h-screen bg-white">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex h-16 items-center justify-between">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
        <div className="mx-auto mt-12 max-w-xl space-y-4">
          <Skeleton className="mx-auto h-10 w-11/12" />
          <Skeleton className="mx-auto h-10 w-3/4" />
          <Skeleton className="mx-auto h-4 w-2/3" />
          <Skeleton className="mx-auto h-14 w-56 rounded-full" />
        </div>
        <Skeleton className="mt-12 h-56 w-full rounded-3xl" />
      </div>
    </Loading>
  )
}

/** Métricas del superadmin */
export function MetricsSkeleton() {
  return (
    <Loading className="space-y-3 p-4 pb-28">
      <div className="h-[132px] rounded-2xl bg-neutral-900 p-5">
        <div className="skeleton skeleton-dark h-3 w-40 rounded" />
        <div className="skeleton skeleton-dark mt-5 h-10 w-48 rounded-lg" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {times(6).map((i) => (
          <div key={i} className="space-y-2 rounded-2xl border border-neutral-200 bg-white p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-6 w-24" />
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-neutral-200 bg-white p-4">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-4 h-44 w-full" />
      </div>
    </Loading>
  )
}

/** Superadmin mientras se valida el acceso */
export function SuperAdminSkeleton() {
  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="mx-auto min-h-screen max-w-[480px] border-x border-neutral-200">
        <div className="flex items-center gap-3 border-b border-neutral-200 p-4">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {times(4).map((i) => (
            <Skeleton key={i} className="h-[76px] rounded-2xl" />
          ))}
        </div>
        <CardListSkeleton rows={4} className="px-4" />
      </div>
    </div>
  )
}
