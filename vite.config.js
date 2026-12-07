import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Cada pantalla es un archivo aparte. Para no esperar a que arranque la app y recién ahí pedir
// la pantalla, el HTML pide por adelantado el código de la ruta que se está abriendo.
const ROUTE_CHUNKS = [
  ['^/$', 'src/pages/LandingPage.jsx'],
  ['^/(admin|dashboard)', 'src/pages/AdminPage.jsx'],
  ['^/superadmin', 'src/pages/SuperAdminPage.jsx'],
  ['^/login', 'src/pages/LoginPage.jsx'],
  ['^/register', 'src/pages/RegisterPage.jsx'],
  ['^/(precios|pricing)', 'src/pages/PricingPage.jsx'],
  ['^/checkout', 'src/pages/CheckoutPage.jsx'],
  // Cualquier otra ruta de uno o dos tramos es un catálogo (/:handle o /:handle/:categoria).
  ['^/(?!(pago|t)/)[^/]+(/[^/]+)?/?$', 'src/components/CatalogoProductos.jsx'],
]

const preloadRouteChunk = () => ({
  name: 'cattaly-preload-route',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, { bundle }) {
      const chunks = Object.values(bundle || {}).filter((c) => c.type === 'chunk')
      const byFile = new Map(chunks.map((c) => [c.fileName, c]))
      const entry = chunks.find((c) => c.isEntry)

      const collect = (chunk, seen = new Set()) => {
        if (!chunk || chunk === entry || seen.has(chunk.fileName) || entry?.imports.includes(chunk.fileName)) return seen
        seen.add(chunk.fileName)
        chunk.imports.forEach((f) => collect(byFile.get(f), seen))
        return seen
      }

      const routes = ROUTE_CHUNKS.flatMap(([pattern, file]) => {
        const chunk = chunks.find((c) => c.isDynamicEntry && c.facadeModuleId?.endsWith(`/${file}`))
        return chunk ? [[pattern, [...collect(chunk)]]] : []
      })

      const code =
        `(function(){var r=${JSON.stringify(routes)},p=location.pathname;` +
        `for(var i=0;i<r.length;i++)if(new RegExp(r[i][0]).test(p)){r[i][1].forEach(function(f){` +
        `var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href='/'+f;document.head.appendChild(l)});break}})()`
      // La hoja de estilos va después del skeleton inicial: así el skeleton se pinta apenas llega el
      // HTML. El JavaScript igual espera a los estilos, de modo que nunca se ve la app sin estilo.
      const styles = []
      const body = html.replace(/\s*<link rel="stylesheet"[^>]*href="\/assets\/[^>]*>/g, (tag) => {
        styles.push(tag.trim())
        return ''
      })
      const preloadStyles = styles.map((tag) => tag.replace('rel="stylesheet"', 'rel="preload" as="style"')).join('')
      const withStyles = body
        .replace('</title>', () => `</title>\n    ${preloadStyles}`)
        .replace('</body>', () => `  ${styles.join('')}\n  </body>`)

      return { html: withStyles, tags: [{ tag: 'script', children: code, injectTo: 'head' }] }
    },
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadRouteChunk()],
  build: {
    rollupOptions: {
      output: {
        // Librerías en archivos propios: no cambian entre publicaciones y quedan en caché.
        manualChunks(id) {
          if (!id.includes('/node_modules/')) return undefined
          if (/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id)) return 'react'
          if (/\/node_modules\/@supabase\//.test(id)) return 'supabase'
          if (/\/node_modules\/lucide-react\//.test(id)) return 'iconos'
          return undefined
        },
      },
    },
  },
  server: {
    proxy: {
      '/api/bcv': {
        target: 'https://bcv-api-seven.vercel.app',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  preview: {
    proxy: {
      '/api/bcv': {
        target: 'https://bcv-api-seven.vercel.app',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
