import { Link, useNavigate } from 'react-router-dom'
import { Check, Star, ArrowRight, Zap, Globe, ShieldCheck, Rocket, RefreshCw, Palette } from 'lucide-react'
import logoNegro from '../assets/cataly logo negro.png' // Assuming there is a dark logo, otherwise use text or filter
import banner from '../assets/banner-webs.webp'

// Using the requested blue #1840f5
const ACCENT_BLUE = '#1840f5'

export default function LandingPage() {
  const navigate = useNavigate()

  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '584144503048'
  const whatsappMessage = import.meta.env.VITE_WHATSAPP_MESSAGE || 'hola! tengo una duda sobre cattaly!'
  const whatsappUrl = import.meta.env.VITE_WHATSAPP_URL || ''

  let whatsappHref = ''
  if (whatsappUrl) {
    whatsappHref = whatsappUrl
  } else if (whatsappNumber) {
    const digits = whatsappNumber.replace(/\D/g, '')
    whatsappHref = `https://wa.me/${digits}?text=${encodeURIComponent(whatsappMessage)}`
  } else {
    whatsappHref = `https://wa.me/584144503048?text=${encodeURIComponent(whatsappMessage)}`
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 font-[Manrope] selection:bg-[#1840f5] selection:text-white">
      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#1840f5]/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#1840f5]/10 rounded-full blur-[100px]" />
      </div>

      {/* Navbar Minimalista */}
      <nav className="fixed top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
             <h2 className="text-2xl font-black tracking-tighter">Cattaly</h2>
          </Link>
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => navigate('/login')}
              className="text-gray-700 hover:text-[#1840f5] text-sm font-bold transition-colors"
            >
              Iniciar sesión
            </button>
            <button
              onClick={() => navigate('/register')}
              className="bg-[#1840f5] hover:bg-[#1430b8] text-white text-sm font-bold px-4 py-2 sm:px-5 rounded-full transition-all shadow-lg shadow-[#1840f5]/20 hover:shadow-[#1840f5]/40 active:scale-95"
            >
              Comenzar Gratis
            </button>
          </div>
        </div>
      </nav>

      <main className="relative pt-24 pb-20 px-6">
        {/* Hero Section */}
        <section className="max-w-4xl mx-auto text-center mb-24">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1840f5]/10 border border-[#1840f5]/20 text-xs font-bold text-[#1840f5] mb-6 animate-fade-in-up">
            <Star size={12} className="fill-current" />
            <span>App #1 para Emprendedores Venezolanos</span>
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black tracking-tight leading-[1.1] mb-8 text-gray-900">
            Multiplica tus ventas <span className="relative inline-block">
              <span className="relative z-10">con un catalogo web</span>
              <span className="absolute bottom-2 left-0 w-full h-3 bg-[#1840f5]/30 -z-0 -rotate-1"></span>
            </span>
          </h1>

          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto mb-6 leading-relaxed">
            Crea un catálogo profesional en segundos, automatiza tus precios en dólares y el Bolívares. Un catalogo todo en uno.
          </p>

          <div className="w-full max-w-xl mx-auto mb-8 overflow-hidden rounded-2xl border border-gray-200 shadow-2xl bg-gray-50">
            <div className="relative w-full" style={{ paddingBottom: '100%' }}>
              <iframe
                src="https://fast.wistia.net/embed/iframe/5zv6twn0tw?seo=false&videoFoam=true"
                title="Wistia Video Player"
                allow="autoplay; fullscreen"
                allowTransparency="true"
                frameBorder="0"
                scrolling="no"
                className="absolute top-0 left-0 w-full h-full"
                name="wistia_embed"
              ></iframe>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto h-16 px-12 rounded-2xl bg-[#1840f5] text-white text-xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-[#1840f5]/30 hover:shadow-[#1840f5]/50 hover:-translate-y-1 transition-all active:translate-y-0"
            >
              Crear mi catálogo gratis
              <ArrowRight size={24} />
            </button>
            <button
              onClick={() => navigate('/precios')}
              className="w-full sm:w-auto h-16 px-12 rounded-2xl bg-white border-2 border-gray-200 text-gray-700 hover:text-gray-900 text-xl font-bold flex items-center justify-center shadow-lg hover:shadow-xl hover:bg-gray-50 hover:-translate-y-1 transition-all active:translate-y-0"
            >
              Ver precios
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
             {/* Social Proof / Trust Badges (Placeholders) */}
             <div className="text-xs font-medium text-gray-500 uppercase tracking-widest">Confían en nosotros</div>
             <div className="flex -space-x-3">
                {[1,2,3,4].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center text-[10px] text-gray-600 font-bold">
                        {/* Placeholder generic avatar */}
                        U{i}
                    </div>
                ))}
             </div>
             <div className="text-sm font-semibold text-gray-700">+500 Emprendedores</div>
          </div>

          {/* Hero App Preview Banner */}
          <div className="w-full max-w-6xl mx-auto mt-16 relative z-10 select-none pointer-events-none animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <img src={banner} width="1260" height="624" alt="Vista previa de Cataly" className="w-full h-auto drop-shadow-2xl rounded-xl border border-gray-200/60" />
          </div>
        </section>


        {/* Benefits Grid */}
        <section className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-32">
            <BenefitCard
                icon={<Rocket size={24} />}
                title="Crea tu tienda en segundos"
                description="Aplicacion facil e intuitiva, Crea tu tienda en segundos y empieza a vender de inmediato."
            />
            <BenefitCard
                icon={<RefreshCw size={24} />}
                title="Tasas USDT Y BCV"
                description="El catalogo de Cattaly se actualiza automaticamente con las tasas del BCV y USDT"
            />
            <BenefitCard
                icon={<Palette size={24} />}
                title="Estilo unico"
                description="Elige entre una variedad de estilos para crear un catálogo único que se adapta a tu negocio."
            />
        </section>

        {/* Feature Highlight */}
        <section className="max-w-6xl mx-auto mb-32">
            <div className="bg-gray-50 rounded-3xl border border-gray-100 p-8 md:p-12 lg:p-16 overflow-hidden relative">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="z-10">
                        <h2 className="text-3xl md:text-4xl font-bold mb-6 text-gray-900">
                          El problema de vender por WhatsApp... <span className="bg-[#1840f5] text-white px-1">solucionado.</span>
                        </h2>
                        <ul className="space-y-4">
                            <FeatureItem text="Olvídate de enviar 50 fotos por chat." />
                            <FeatureItem text="Precios siempre actualizados a la tasa del día." />
                            <FeatureItem text="Pedidos claros, sin 'cuánto cuesta este'." />
                            <FeatureItem text="Tus clientes compran solos, tú solo despachas." />
                        </ul>
                        <div className="mt-8">
                             <button
                                onClick={() => navigate('/register')}
                                className="text-[#1840f5] font-bold hover:opacity-70 transition-opacity inline-flex items-center gap-1 decoration-[#1840f5] underline decoration-4 underline-offset-4"
                             >
                                Pruébalo ahora mismo <ArrowRight size={16} />
                             </button>
                        </div>
                    </div>
                    
                    {/* Visual representation of the app */}
                    <div className="relative">
                         <div className="absolute inset-0 bg-[#1840f5]/30 blur-[80px] rounded-full" />
                         <div className="relative bg-white border border-gray-100 rounded-2xl p-4 shadow-2xl rotate-3 hover:rotate-0 transition-transform duration-500">
                             {/* Mock UI */}
                             <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
                                 <div className="w-20 h-4 bg-gray-100 rounded" />
                                 <div className="w-8 h-8 bg-[#1840f5] rounded-full flex items-center justify-center text-white text-xs font-bold">IV</div>
                             </div>
                             <div className="space-y-3">
                                <div className="h-16 bg-gray-50 rounded-lg flex items-center p-2 gap-3">
                                    <div className="w-12 h-12 bg-gray-200 rounded" />
                                    <div className="flex-1 space-y-2">
                                        <div className="w-3/4 h-3 bg-gray-200 rounded" />
                                        <div className="w-1/2 h-2 bg-gray-100 rounded" />
                                    </div>
                                </div>
                                 <div className="h-16 bg-gray-50 rounded-lg flex items-center p-2 gap-3">
                                    <div className="w-12 h-12 bg-gray-200 rounded" />
                                    <div className="flex-1 space-y-2">
                                        <div className="w-3/4 h-3 bg-gray-200 rounded" />
                                        <div className="w-1/2 h-2 bg-gray-100 rounded" />
                                    </div>
                                </div>
                             </div>
                             <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                                <span className="text-xs text-gray-400">Total estimado</span>
                                <span className="font-bold text-black">$45.00</span>
                             </div>
                         </div>
                    </div>
                </div>
            </div>
        </section>

        {/* CTA Final */}
        <section className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6 text-gray-900">¿Listo para vender más?</h2>
            <p className="text-gray-600 mb-8">Únete a cientos de emprendedores que ya están digitalizando su negocio con Cataly.</p>
            <button
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto h-14 px-12 rounded-2xl bg-black text-white text-lg font-bold shadow-lg hover:bg-gray-800 transform hover:-translate-y-1 transition-all active:translate-y-0"
            >
              Comenzar prueba gratis
            </button>
             <p className="mt-4 text-xs text-gray-400">No se requiere tarjeta de crédito • Cancelas cuando quieras</p>
        </section>

      </main>

      {/* Footer Minimal */}
      <footer className="py-8 border-t border-gray-100 text-center text-sm text-gray-400">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p>© {new Date().getFullYear()} Cataly. Todos los derechos reservados.</p>
            <div className="flex gap-4">
                <Link to="/precios" className="hover:text-black transition-colors font-medium">Precios</Link>
                <Link to="/privacidad" className="hover:text-black transition-colors">Privacidad</Link>
                <Link to="/terminos" className="hover:text-black transition-colors">Términos</Link>
            </div>
        </div>
      </footer>

      {/* Botón flotante de WhatsApp */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-[#25D366] text-white font-bold text-base shadow-lg shadow-emerald-500/10 hover:shadow-xl hover:shadow-emerald-500/20 hover:scale-105 active:scale-95 transition-all duration-300 ease-in-out cursor-pointer hover:bg-[#20ba5a]"
        aria-label="Contactar por WhatsApp"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        <span>¿Alguna pregunta?</span>
      </a>
    </div>
  )
}

function BenefitCard({ icon, title, description }) {
    return (
        <div className="bg-gray-50 hover:bg-gray-100 border border-gray-100 rounded-2xl p-8 transition-colors group">
            <div className="w-12 h-12 rounded-xl bg-[#1840f5] text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg shadow-[#1840f5]/20">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900">{title}</h3>
            <p className="text-gray-600 leading-relaxed text-sm">
                {description}
            </p>
        </div>
    )
}

function FeatureItem({ text }) {
    return (
        <li className="flex items-start gap-3">
             <div className="mt-1 w-5 h-5 rounded-full bg-[#1840f5]/20 flex items-center justify-center shrink-0">
                <Check size={12} className="text-[#1840f5]" strokeWidth={3} />
             </div>
             <span className="text-gray-700">{text}</span>
        </li>
    )
}
