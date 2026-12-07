import { useCallback, useEffect, useMemo, useState } from 'react';
import { CATALOG_TEMPLATES } from '../data/catalogSettingsRepository';
import { slugCategoria } from '../lib/slug';
import { useCatalogTemplate } from '../hooks/useCatalogTemplate';
import { useProductos } from '../hooks/useProductos';
import { useTasas } from '../hooks/useTasas';
import { CatalogoSkeleton } from './Skeletons';

import CatalogTemplateSimple from './catalog/CatalogTemplateSimple';
import CatalogTemplateBoutique from './catalog/CatalogTemplateBoutique';
import CatalogTemplateModern from './catalog/CatalogTemplateModern';
import CatalogTemplateHeavy from './catalog/CatalogTemplateHeavy';
import CatalogTemplateUrbanStreet from './catalog/CatalogTemplateUrbanStreet';
import ProductoDetalleModal from './ProductoDetalleModal';
import CartDrawer from './CartDrawer';
import CartFab from './CartFab';
import { CartProvider, useCart } from '../context/CartContext';

// Inner component that consumes CartContext
const CatalogoProductosInner = ({
  ownerId,
  tiendaId,
  brandName,
  telefono = '',
  ready = true,
  categoriaSlug,
  onCategoriaSlugChange,
}) => {
  const [query, setQuery] = useState('');
  // La categoría vive en el link (cataly.shop/tienda/zapatos) cuando quien nos usa lo maneja;
  // si no, se guarda aquí.
  const [categoriaLocal, setCategoriaLocal] = useState('');
  const controlado = typeof onCategoriaSlugChange === 'function';
  // Normalizado: /tienda/Zapatos o /tienda/Ropa%20de%20Niños también funcionan.
  const slugActivo = slugCategoria(controlado ? categoriaSlug : categoriaLocal);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const whatsappNumber = String(telefono || '').replace(/\D/g, '');
  const { productos, cargando, error, recargar } = useProductos({ scope: 'public', ownerId, tiendaId });
  const { catalogTemplate, logoUrl, accentColor, mostrarPrecioBs, cargando: cargandoTema } = useCatalogTemplate({ ownerId, tiendaId, publico: true });
  const { tasaBCV, tasaUSDT } = useTasas();
  const { addItem } = useCart();

  const tasaBCVNum = useMemo(() => parseFloat(tasaBCV) || 0, [tasaBCV]);
  const tasaUSDTNum = useMemo(() => parseFloat(tasaUSDT) || 0, [tasaUSDT]);

  const productosConPrecioSugerido = useMemo(() => {
    const list = Array.isArray(productos) ? productos : [];
    return list.map((p) => {
      const costo = Number(p?.precioUSDT) || 0;
      const profit = Number(p?.profit) || 0;
      let precioSugeridoUsd = 0;
      if (p.isFixedPrice) {
        precioSugeridoUsd = costo;
      } else {
        const base = tasaBCVNum > 0 && tasaUSDTNum > 0 ? (costo * tasaUSDTNum) / tasaBCVNum : costo;
        precioSugeridoUsd = base * (1 + profit / 100);
      }
      return { ...p, precioSugeridoUsd };
    });
  }, [productos, tasaBCVNum, tasaUSDTNum]);

  const categorias = useMemo(() => {
    const list = Array.isArray(productosConPrecioSugerido) ? productosConPrecioSugerido : [];
    const map = new Map();
    for (const p of list) {
      const raw = String(p?.categoria || '').trim();
      if (!raw) continue;
      const key = raw.toLowerCase();
      if (!map.has(key)) map.set(key, raw);
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, 'es'));
  }, [productosConPrecioSugerido]);

  // Nombre de la categoría del link. Si ya no existe (la renombraron o borraron) se ve todo.
  const categoriaActiva = useMemo(
    () => (slugActivo ? categorias.find((c) => slugCategoria(c) === slugActivo) || '' : ''),
    [categorias, slugActivo]
  );

  const setCategoriaActiva = useCallback(
    (nombre) => {
      const slug = slugCategoria(nombre);
      if (slug === slugActivo) return;
      if (controlado) onCategoriaSlugChange(slug);
      else setCategoriaLocal(slug);
    },
    [controlado, onCategoriaSlugChange, slugActivo]
  );

  const productosFiltradosConPrecioSugerido = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cat = slugCategoria(categoriaActiva);
    const supportsCategoryFilter =
      catalogTemplate === CATALOG_TEMPLATES.MODERN ||
      catalogTemplate === CATALOG_TEMPLATES.HEAVY ||
      catalogTemplate === CATALOG_TEMPLATES.SIMPLE ||
      catalogTemplate === CATALOG_TEMPLATES.URBAN_STREET;

    return productosConPrecioSugerido.filter((p) => {
      const nombre = String(p?.nombre || '').toLowerCase();
      if (q && !nombre.includes(q)) return false;
      if (supportsCategoryFilter && cat && slugCategoria(p?.categoria) !== cat) return false;
      return true;
    });
  }, [productosConPrecioSugerido, query, categoriaActiva, catalogTemplate]);

  const mostrando = ready && !cargandoTema && !(cargando && productos.length === 0);

  // Al abrir un link de categoría, la categoría elegida queda a la vista en la fila de categorías.
  useEffect(() => {
    if (!mostrando || !slugActivo) return;
    const chip = globalThis.document?.querySelector?.('[data-categoria-chip][aria-pressed="true"]');
    chip?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }, [mostrando, slugActivo]);

  const handleAddToCart = (producto, cantidad, precioN) => {
    addItem(producto, cantidad, precioN);
    setCartOpen(true);
  };

  const templateProps = {
    productos: productosConPrecioSugerido,
    productosFiltrados: productosFiltradosConPrecioSugerido,
    query,
    setQuery,
    categorias,
    categoriaActiva,
    categoriaActivaSlug: slugActivo,
    setCategoriaActiva,
    cargando,
    error,
    onReload: recargar,
    brandName,
    logoUrl,
    accentColor,
    tiendaId,
    onSelectProducto: (p) => setProductoSeleccionado({ ...p, _tasaBCV: tasaBCVNum }),
  };

  const Template =
    catalogTemplate === CATALOG_TEMPLATES.BOUTIQUE
      ? CatalogTemplateBoutique
      : catalogTemplate === CATALOG_TEMPLATES.MODERN
        ? CatalogTemplateModern
        : catalogTemplate === CATALOG_TEMPLATES.HEAVY
          ? CatalogTemplateHeavy
          : catalogTemplate === CATALOG_TEMPLATES.URBAN_STREET
            ? CatalogTemplateUrbanStreet
            : CatalogTemplateSimple;

  // Primera carga: skeleton hasta tener acceso, tema y productos (así no se ve otro tema un instante).
  if (!mostrando) return <CatalogoSkeleton />;

  return (
    <>
      <Template {...templateProps} />

      <ProductoDetalleModal
        open={!!productoSeleccionado}
        producto={productoSeleccionado}
        onClose={() => setProductoSeleccionado(null)}
        onAddToCart={handleAddToCart}
        accentColor={accentColor}
        mostrarPrecioBs={mostrarPrecioBs}
      />

      {/* Floating cart button — only visible when cart has items */}
      <CartFab
        onClick={() => setCartOpen(true)}
        accentColor={accentColor}
      />

      {/* Cart drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        whatsappNumber={whatsappNumber}
        tasaBCV={tasaBCVNum}
        accentColor={accentColor}
        shopName={brandName}
      />
    </>
  );
};

const CatalogoProductos = (props = {}) => (
  <CartProvider>
    <CatalogoProductosInner {...props} />
  </CartProvider>
);

export default CatalogoProductos;

