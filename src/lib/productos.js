import { normalizarPrecio2 } from './precios';

// Máximo de fotos por producto (mantener en sync con el CHECK en la base de datos).
export const MAX_PRODUCT_IMAGES = 10;

export const productoFromDb = (row) => {
  if (!row) return null;

  const precioUSDT =
    row.precioUSDT !== undefined
      ? row.precioUSDT
      : row.precio_usdt !== undefined
        ? row.precio_usdt
        : 0;

  return {
    id: row.id,
    ownerId: row.ownerId ?? row.owner_id ?? null,
    tiendaId: row.tiendaId ?? row.tienda_id ?? null,
    nombre: row.nombre ?? '',
    descripcion: row.descripcion ?? '',
    categoria: row.categoria ?? '',
    imagenes: Array.isArray(row.imagenes)
      ? row.imagenes.filter(Boolean)
      : Array.isArray(row.imagenes_urls)
        ? row.imagenes_urls.filter(Boolean)
        : (row.imagenUrl ?? row.imagen_url)
          ? [String(row.imagenUrl ?? row.imagen_url)].filter(Boolean)
          : [],
    // Compatibilidad: mantenemos `imagenUrl` como “cover” para templates existentes.
    imagenUrl: (() => {
      const fromArray = Array.isArray(row.imagenes)
        ? row.imagenes
        : Array.isArray(row.imagenes_urls)
          ? row.imagenes_urls
          : null;
      const first = Array.isArray(fromArray) ? String(fromArray[0] || '').trim() : '';
      return first || String(row.imagenUrl ?? row.imagen_url ?? '').trim();
    })(),
    precioUSDT: typeof precioUSDT === 'string' ? parseFloat(precioUSDT) || 0 : Number(precioUSDT) || 0,
    precio2: normalizarPrecio2(row.precio2 ?? row.precio_2),
    profit: typeof row.profit === 'string' ? parseFloat(row.profit) || 0 : Number(row.profit) || 0,
    isFixedPrice: row.is_fixed_price !== undefined ? Boolean(row.is_fixed_price) : false,
    activo: row.activo !== undefined ? Boolean(row.activo) : true,
    destacado: row.destacado !== undefined ? Boolean(row.destacado) : false,
    createdAt: row.created_at ?? null,
    updatedAt: row.updated_at ?? null,
  };
};

export const productoToInsertDb = (producto) => {
  const imagenes = Array.isArray(producto?.imagenes)
    ? producto.imagenes.filter(Boolean).slice(0, MAX_PRODUCT_IMAGES)
    : (producto?.imagenUrl ? [String(producto.imagenUrl)].filter(Boolean) : []);

  const payload = {
    nombre: producto?.nombre ?? '',
    descripcion: (producto?.descripcion ?? '') || null,
    categoria: (producto?.categoria ?? '') || null,
    imagen_url: (imagenes[0] ?? '') || null,
    imagenes_urls: imagenes.length ? imagenes : null,
    precio_usdt: Number(producto?.precioUSDT) || 0,
    profit: Number(producto?.profit) || 0,
    is_fixed_price: Boolean(producto?.isFixedPrice),
    activo: producto?.activo !== undefined ? Boolean(producto.activo) : true,
    destacado: producto?.destacado !== undefined ? Boolean(producto.destacado) : false,
  };

  // Solo se envía si existe: así crear productos no depende de la migración de precio_2.
  const precio2 = normalizarPrecio2(producto?.precio2);
  if (precio2 !== null) payload.precio_2 = precio2;

  if (producto?.ownerId) payload.owner_id = producto.ownerId;
  if (producto?.tiendaId) payload.tienda_id = producto.tiendaId;
  return payload;
};

export const productoToUpdateDb = (cambios) => {
  const cambiosDb = {};

  if (cambios?.nombre !== undefined) cambiosDb.nombre = cambios.nombre;
  if (cambios?.descripcion !== undefined) cambiosDb.descripcion = cambios.descripcion || null;
  if (cambios?.categoria !== undefined) cambiosDb.categoria = cambios.categoria || null;
  if (cambios?.imagenes !== undefined) {
    const imagenes = Array.isArray(cambios.imagenes) ? cambios.imagenes.filter(Boolean).slice(0, MAX_PRODUCT_IMAGES) : [];
    cambiosDb.imagenes_urls = imagenes.length ? imagenes : null;
    // Mantener cover en sync
    cambiosDb.imagen_url = (imagenes[0] ?? '') || null;
  } else if (cambios?.imagenUrl !== undefined) {
    // Compatibilidad: si solo actualizan `imagenUrl`, lo tratamos como cover.
    cambiosDb.imagen_url = cambios.imagenUrl || null;
    cambiosDb.imagenes_urls = cambios.imagenUrl ? [String(cambios.imagenUrl)] : null;
  }
  if (cambios?.precioUSDT !== undefined) cambiosDb.precio_usdt = Number(cambios.precioUSDT) || 0;
  if (cambios?.precio2 !== undefined) cambiosDb.precio_2 = normalizarPrecio2(cambios.precio2);
  if (cambios?.profit !== undefined) cambiosDb.profit = Number(cambios.profit) || 0;
  if (cambios?.isFixedPrice !== undefined) cambiosDb.is_fixed_price = Boolean(cambios.isFixedPrice);
  if (cambios?.activo !== undefined) cambiosDb.activo = Boolean(cambios.activo);
  if (cambios?.destacado !== undefined) cambiosDb.destacado = Boolean(cambios.destacado);

  return cambiosDb;
};
