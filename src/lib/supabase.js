import { createClient } from '@supabase/supabase-js'
import { authLock } from './authLock'

// Obtener las variables de entorno
// En producción, estas deben estar en un archivo .env
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Cliente con sesión (panel, superadmin, pagos…)
export const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { lock: authLock } })

// Cliente para páginas públicas (catálogos, landings): no usa sesión, así el visitante no espera
// a que se lea o renueve un token. Solo ve lo que las policies permiten a cualquier visitante.
export const supabasePublic = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'cattaly-public' },
})

// Usuario de la sesión guardada, sin ir al servidor (auth.getUser() hace una petición cada vez).
// La seguridad real la aplican las policies (RLS) en cada consulta.
export const getSessionUser = async () => {
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data?.session?.user || null
}
