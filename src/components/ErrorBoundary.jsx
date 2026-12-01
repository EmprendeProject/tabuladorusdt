import { Component } from 'react'

// Si una pantalla no se puede cargar (p. ej. se cortó la señal), mostramos un reintento
// en lugar de dejar la página en blanco.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('Error en la pantalla:', error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 p-6 text-center">
        <p className="text-base font-semibold text-neutral-900">No se pudo cargar esta pantalla</p>
        <p className="mt-1 text-sm text-neutral-500">Revisa tu conexión e intenta de nuevo.</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 h-11 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white"
        >
          Reintentar
        </button>
      </div>
    )
  }
}
