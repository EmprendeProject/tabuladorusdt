// Candado de sesión para Supabase Auth.
//
// Supabase coordina las pestañas con navigator.locks. Si una pestaña congelada (iOS suspende
// las que están en segundo plano) se queda con el candado, las demás no pueden leer la sesión
// y la app no carga. Este candado espera un máximo corto y luego sigue adelante: lo único que
// se protege es renovar el token, y Supabase tolera dos renovaciones casi simultáneas.

const MAX_WAIT_MS = 1500
const BYPASS_MS = 60 * 1000

let bypassUntil = 0
let chain = Promise.resolve()
let active = 0

const lockBusyError = () => {
  const error = new Error('Candado de sesión ocupado')
  error.isAcquireTimeout = true // así lo reconoce Supabase
  return error
}

// Dentro de la pestaña, las operaciones van de una en una.
const inProcess = (fn) => {
  active += 1
  const run = chain.then(fn, fn).finally(() => {
    active -= 1
  })
  chain = run.catch(() => {})
  return run
}

const acrossTabs = (name, fn) => {
  const locks = globalThis.navigator?.locks
  if (!locks?.request) return fn()
  // Ya comprobamos hace poco que está trabado: no volvemos a esperar.
  if (Date.now() < bypassUntil) return locks.request(name, { ifAvailable: true }, () => fn())

  return new Promise((resolve, reject) => {
    let state = 'waiting' // waiting | running | skipped
    const abort = new AbortController()

    const timer = setTimeout(() => {
      if (state !== 'waiting') return
      state = 'skipped'
      bypassUntil = Date.now() + BYPASS_MS
      abort.abort()
      Promise.resolve().then(fn).then(resolve, reject)
    }, MAX_WAIT_MS)

    locks
      .request(name, { signal: abort.signal }, () => {
        if (state !== 'waiting') return undefined
        state = 'running'
        clearTimeout(timer)
        return fn()
      })
      .then(
        (value) => {
          if (state === 'running') resolve(value)
        },
        (error) => {
          if (state === 'skipped') return
          clearTimeout(timer)
          reject(error)
        },
      )
  })
}

export const authLock = async (name, acquireTimeout, fn) => {
  // acquireTimeout 0 = "solo si está libre" (renovación automática en segundo plano).
  if (acquireTimeout === 0) {
    if (active > 0) throw lockBusyError()
    const locks = globalThis.navigator?.locks
    return inProcess(() => {
      if (!locks?.request || Date.now() < bypassUntil) return fn()
      return locks.request(name, { ifAvailable: true }, (lock) => {
        if (!lock) throw lockBusyError()
        return fn()
      })
    })
  }
  return inProcess(() => acrossTabs(name, fn))
}
