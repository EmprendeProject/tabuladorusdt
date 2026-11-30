import { formatearPrecio, preciosDe } from '../../lib/precios'

// Precio(s) de un producto en las plantillas del catálogo.
// - Un solo precio: se ve igual que siempre ($300,00).
// - Dos precios: una línea por precio ("Precio 1 $300,00" / "Precio 2 $250,00").
// `className`/`style` son los del precio en cada plantilla.
export default function PrecioProducto({ producto, className = '', style }) {
  const precios = preciosDe(producto)

  if (precios.length === 1) {
    return (
      <span className={`block ${className}`} style={style}>
        ${formatearPrecio(precios[0].valor)}
      </span>
    )
  }

  return (
    <span className={`block ${className}`} style={style}>
      {precios.map((p) => (
        <span key={p.n} className="block leading-snug">
          <span className="mr-1 text-[0.72em] font-normal opacity-75">{p.label}</span>
          <span className="whitespace-nowrap">${formatearPrecio(p.valor)}</span>
        </span>
      ))}
    </span>
  )
}
