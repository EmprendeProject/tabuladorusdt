import { useEffect, useMemo, useState } from 'react'
import { Menu, Search } from 'lucide-react'
import Pagination from '../Pagination'
import PrecioProducto from './PrecioProducto'
import { formatearPrecio, precioDe, tienePrecio2 } from '../../lib/precios'

const Tab = ({ active, onClick, children, activeColor }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={Boolean(active)}
      data-categoria-chip=""
      className={
        active
          ? 'flex flex-col items-center justify-center border-b-[2px] text-[#181611] pb-3 pt-4 min-w-fit'
          : 'flex flex-col items-center justify-center border-b-[2px] border-transparent text-[#8a7c60] pb-3 pt-4 min-w-fit'
      }
      style={{
        borderBottomColor: active ? (activeColor || '#f2a60d') : 'transparent',
      }}
    >
      <p className="text-[10px] font-bold leading-normal tracking-[0.1em] uppercase">{children}</p>
    </button>
  )
}

const CatalogTemplateSimple = ({
  productosFiltrados,
  query,
  setQuery,
  categorias,
  categoriaActiva,
  setCategoriaActiva,
  cargando,
  error,
  onSelectProducto,
  brandName,
  logoUrl,
  accentColor,
}) => {
  const nombreTienda = String(brandName || 'Elégance').trim() || 'Elégance'
  const cats = Array.isArray(categorias) ? categorias : []
  const activeCat = String(categoriaActiva || '')

  const [busquedaVisible, setBusquedaVisible] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  // Reset a página 1 cuando cambian los filtros
  useEffect(() => {
    setCurrentPage(1)
  }, [query, categoriaActiva])

  useEffect(() => {
    if (!busquedaVisible) return
    const t = globalThis?.setTimeout?.(() => {
      const el = globalThis?.document?.getElementById?.('catalog-elegance-search')
      el?.focus?.()
    }, 0)
    return () => {
      globalThis?.clearTimeout?.(t)
    }
  }, [busquedaVisible])

  const latestSixItems = useMemo(() => {
    // `productosFiltrados` ya viene ordenado por `created_at desc` desde la query.
    const list = Array.isArray(productosFiltrados) ? productosFiltrados : []
    return list.slice(0, 6)
  }, [productosFiltrados])

  const allItems = useMemo(() => {
    const list = Array.isArray(productosFiltrados) ? productosFiltrados : []
    return list
  }, [productosFiltrados])

  // Calcular productos paginados para la sección "Productos"
  const totalItems = allItems.length
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const productosPaginados = allItems.slice(startIndex, endIndex)

  return (
    <div className="bg-[#f8f7f5] text-[#181611] min-h-screen">
      <div className="relative flex h-auto min-h-screen w-full flex-col bg-[#f8f7f5] overflow-x-hidden max-w-md mx-auto">
        <header className="sticky top-0 z-50 flex items-center bg-[#f8f7f5]/95 backdrop-blur-sm p-4 pb-2 justify-between border-b border-[#f2a60d]/10">
          <div className="flex size-12 shrink-0 items-center justify-start">
            <button
              type="button"
              className="size-12 flex items-center justify-start"
              style={{ color: accentColor || '#f2a60d' }}
              title="Menú"
              aria-label="Menú"
              onClick={() => {}}
            >
              <Menu size={22} />
            </button>
          </div>

          <div className="flex flex-col items-center flex-1">
            {logoUrl ? (
              <img src={logoUrl} alt={nombreTienda} className="h-10 object-contain" />
            ) : (
              <>
                <h1 className="text-[#181611] text-xl font-bold leading-tight tracking-[0.2em] uppercase text-center" style={{ fontFamily: 'ui-serif, Georgia, Times New Roman, serif' }}>
                  {nombreTienda}
                </h1>
                <div className="h-[1px] w-8 mt-1" style={{ backgroundColor: accentColor || '#f2a60d' }} />
              </>
            )}
          </div>

          <div className="flex w-12 items-center justify-end">
            <button
              type="button"
              className="flex items-center justify-center rounded h-12 w-12 bg-transparent text-[#181611]"
              title={busquedaVisible ? 'Cerrar búsqueda' : 'Buscar'}
              aria-label={busquedaVisible ? 'Cerrar búsqueda' : 'Buscar'}
              onClick={() => setBusquedaVisible((v) => !v)}
            >
              <Search size={22} />
            </button>
          </div>
        </header>

        {busquedaVisible ? (
          <div className="px-4 pb-3">
            <div className="flex items-center gap-2">
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a7c60]" />
                <input
                  id="catalog-elegance-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setBusquedaVisible(false)
                  }}
                  placeholder="Buscar producto…"
                  className="w-full bg-white border border-[#f2a60d]/20 rounded px-9 py-2 text-sm outline-none focus:ring-2 focus:ring-[#f2a60d]/30"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setBusquedaVisible(false)
                }}
                className="shrink-0 text-[10px] text-[#f2a60d] font-bold uppercase tracking-[0.3em]"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : null}

        <nav className="bg-[#f8f7f5]">
          {cats.length > 0 ? (
            <p className="px-4 pt-2.5 -mb-1.5 text-[11px] text-[#8a7c60]">
              Desliza y ve todas las categorías👇🏻
            </p>
          ) : null}
          <div
            className="flex border-b px-4 gap-8 overflow-x-auto"
            style={{
              scrollbarWidth: 'none',
              borderBottomColor: accentColor ? `${accentColor}1A` : 'rgba(242, 166, 13, 0.1)'
            }}
          >
            <Tab active={!activeCat} activeColor={accentColor} onClick={() => setCategoriaActiva?.('')}>All Collections</Tab>
            {cats.map((c) => (
              <Tab key={c} active={activeCat === c} activeColor={accentColor} onClick={() => setCategoriaActiva?.(c)}>
                {c}
              </Tab>
            ))}
          </div>
        </nav>

        <main className="flex-1">
          {error ? (
            <div className="mx-4 mt-4 bg-red-50 border border-red-200 text-red-700 rounded p-3 text-sm">
              {error}
            </div>
          ) : null}

          <div className="pt-8 px-4 flex justify-between items-end">
            <div>
              <h2 className="text-[#181611] text-2xl font-light leading-tight tracking-tight" style={{ fontFamily: 'ui-serif, Georgia, Times New Roman, serif' }}>
                Destacado
              </h2>
            </div>
            <button
              type="button"
              className="text-xs uppercase tracking-widest border-b pb-1"
              style={{
                color: accentColor || '#f2a60d',
                borderBottomColor: accentColor || '#f2a60d'
              }}
              onClick={() => {
                const el = globalThis?.document?.getElementById?.('elegance-latest')
                el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
              }}
            >
              View All
            </button>
          </div>

          <div className="flex overflow-x-auto [-ms-scrollbar-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="flex items-stretch p-4 gap-4">
              {latestSixItems.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProducto?.(p)}
                  className="flex h-full flex-1 flex-col gap-4 rounded min-w-72 text-left group"
                  aria-label={`Ver ${p.nombre || 'producto'}`}
                >
                  <div className="w-full bg-center bg-no-repeat aspect-[4/5] bg-cover rounded shadow-sm transition-transform duration-500 group-hover:scale-[1.01] bg-[#eee] overflow-hidden relative">
                    {p.imagenUrl ? (
                      <img
                        src={p.imagenUrl}
                        alt={p.nombre || 'Imagen del producto'}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : null}
                    {p.destacado && (
                      <div
                        className="absolute top-2 right-2 text-white p-1.5 rounded shadow-lg"
                        style={{ backgroundColor: accentColor || '#f2a60d' }}
                      >
                        <span className="text-sm block">⭐</span>
                      </div>
                    )}
                  </div>
                  <div className="px-1">
                    <p className="text-[#181611] text-lg font-light leading-normal" style={{ fontFamily: 'ui-serif, Georgia, Times New Roman, serif' }}>
                      {p.nombre || 'Sin nombre'}
                    </p>
                    <PrecioProducto
                      producto={p}
                      className="text-sm font-medium tracking-widest mt-1"
                      style={{ color: accentColor || '#f2a60d' }}
                    />
                  </div>
                </button>
              ))}

              {latestSixItems.length === 0 && !cargando ? (
                <div className="px-4 py-8 text-sm text-[#8a7c60]">No hay productos para mostrar.</div>
              ) : null}
            </div>
          </div>

          <div
            className="mx-4 my-6 h-[0.5px]"
            style={{ backgroundColor: accentColor ? `${accentColor}33` : 'rgba(242, 166, 13, 0.2)' }}
          />

          <h3
            id="elegance-latest"
            className="text-[#181611] text-lg font-bold leading-tight tracking-[0.1em] px-4 pb-4 uppercase"
          >
            Productos
          </h3>

          <div className="px-4 pb-10" aria-busy={cargando ? 'true' : 'false'}>
            <div className="grid grid-cols-2 gap-8">
              {productosPaginados.map((p) => {
                const cat = String(p?.categoria || '').trim()
                const dosPrecios = tienePrecio2(p)
                const price = `$${formatearPrecio(precioDe(p))}`
                const meta = cat ? `${cat.toUpperCase()} / ${price}` : price

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onSelectProducto?.(p)}
                    className="flex flex-col gap-3 text-left group"
                    aria-label={`Ver ${p.nombre || 'producto'}`}
                  >
                    <div className="bg-cover bg-center flex flex-col rounded aspect-[3/4] transition-opacity duration-300 group-hover:opacity-90 bg-[#eee] overflow-hidden relative">
                      {p.imagenUrl ? (
                        <img
                          src={p.imagenUrl}
                          alt={p.nombre || 'Imagen del producto'}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                      ) : null}
                      {p.destacado && (
                        <div className="absolute top-2 right-2 bg-[#f2a60d] text-white p-1.5 rounded shadow-lg">
                          <span className="text-sm block">⭐</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <p
                        className="text-[#181611] text-xl font-light leading-tight"
                        style={{ fontFamily: 'ui-serif, Georgia, Times New Roman, serif' }}
                      >
                        {p.nombre || 'Sin nombre'}
                      </p>
                      <p
                        className="text-[#8a7c60] text-xs font-light mt-1 tracking-wider uppercase"
                        style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}
                      >
                        {dosPrecios ? (
                          <>
                            {cat || null}
                            <PrecioProducto producto={p} className={cat ? 'mt-1' : ''} />
                          </>
                        ) : (
                          meta
                        )}
                      </p>
                    </div>
                  </button>
                )
              })}

              {allItems.length === 0 && !cargando ? (
                <div className="col-span-2 py-6 text-center text-sm text-[#8a7c60]">No hay productos para mostrar.</div>
              ) : null}
            </div>

            {/* Paginación */}
            {totalItems > 0 && (
              <Pagination
                currentPage={currentPage}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
              />
            )}
          </div>

          <section className="p-8 mt-2 bg-[#f2a60d]/5 text-center">
            <p
              className="text-[#f2a60d] text-[10px] uppercase tracking-[0.4em] mb-4"
              style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}
            >
              2026
            </p>
            <h4
              className="text-xl font-light italic leading-relaxed"
              style={{ fontFamily: 'ui-serif, Georgia, Times New Roman, serif' }}
            >
              {nombreTienda}
            </h4>
          </section>
        </main>
      </div>
    </div>
  )
}

export default CatalogTemplateSimple
