import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import './index.css'
import App from './App.jsx'

// Tras publicar una versión nueva, una pestaña vieja puede pedir un archivo que ya no existe:
// recargamos una sola vez para tomar la versión actual.
window.addEventListener('vite:preloadError', (event) => {
  const key = 'cattaly:recarga'
  try {
    if (Date.now() - Number(sessionStorage.getItem(key) || 0) < 20000) return
    sessionStorage.setItem(key, String(Date.now()))
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)
