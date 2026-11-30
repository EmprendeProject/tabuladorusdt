-- ============================================================
-- MIGRACIÓN: segundo precio opcional por producto (Precio 1 / Precio 2)
-- ============================================================
-- Ejecuta esto en Supabase → SQL Editor → New query → Run
--
-- - NULL = el producto tiene un solo precio (como hasta ahora).
-- - Es un monto final en USD (no pasa por la calculadora de tasas).
-- - Es SEGURO: no modifica ni borra datos existentes. Se puede correr más de una vez.
-- ============================================================

alter table public.productos
  add column if not exists precio_2 numeric(10, 2) null;

alter table public.productos drop constraint if exists productos_precio_2_positivo;
alter table public.productos
  add constraint productos_precio_2_positivo check (precio_2 is null or precio_2 > 0);

-- Que la API reconozca la columna nueva de inmediato.
notify pgrst, 'reload schema';
