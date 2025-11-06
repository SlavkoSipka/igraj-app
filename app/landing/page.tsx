'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { supabase } from '@/lib/supabaseClient'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ROUTES } from '@/lib/constants'

export default function LandingPage() {
  const router = useRouter()

  // Ako je korisnik već prijavljen → vodi ga na Home
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.push(ROUTES.HOME)
    })
  }, [router])

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-br from-slate-50 via-white to-green-50 text-slate-900">
      
      {/* Dekorativne blob pozadine */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute w-[500px] h-[500px] bg-green-400/20 rounded-full blur-3xl top-0 -left-20 animate-pulse"></div>
        <div className="absolute w-[400px] h-[400px] bg-blue-400/20 rounded-full blur-3xl bottom-20 -right-20 animate-pulse delay-1000"></div>
      </div>

      {/* Hero sekcija */}
      <section className="container mx-auto px-4 pt-20 pb-16 md:pt-32 md:pb-24">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-4xl mx-auto text-center space-y-8"
        >
          <motion.div variants={fadeInUp} className="inline-block mb-4">
            <span className="px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-medium">
              🏀 Pronađi svoju ekipu
            </span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="text-5xl md:text-7xl font-extrabold leading-tight"
          >
            Sport je bolji sa{' '}
            <span className="bg-gradient-to-r from-green-600 to-emerald-500 bg-clip-text text-transparent">
              pravom ekipom
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed"
          >
            Igraj povezuje sportiste u tvom gradu. Bez komplikacija, bez čekanja — samo otvori mapu, nađi događaj i igraj.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
          >
            <Link
              href={ROUTES.AUTH}
              className="group relative px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-500 text-white rounded-xl font-semibold text-lg shadow-lg shadow-green-500/30 hover:shadow-xl hover:shadow-green-500/40 transition-all duration-300 hover:scale-105"
            >
              Započni besplatno
              <span className="ml-2 inline-block group-hover:translate-x-1 transition-transform">→</span>
            </Link>
            <Link
              href={ROUTES.FEED}
              className="px-8 py-4 bg-white border-2 border-slate-200 text-slate-700 rounded-xl font-semibold text-lg hover:border-green-500 hover:text-green-600 transition-all duration-300"
            >
              Pregledaj događaje
            </Link>
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="pt-8 flex items-center justify-center gap-8 text-sm text-slate-500"
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">✓</span>
              <span>Besplatno</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">✓</span>
              <span>Bez aplikacije</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">✓</span>
              <span>Instant pristup</span>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Kako funkcioniše */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="max-w-5xl mx-auto"
        >
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Jednostavno kao 1-2-3
            </h2>
            <p className="text-lg text-slate-600">
              Tri brza koraka do tvoje sledeće igre
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: '🗺️',
                title: 'Otvori mapu',
                desc: 'Vidi sve sportske događaje u tvom gradu u realnom vremenu na interaktivnoj mapi.'
              },
              {
                step: '02',
                icon: '🎯',
                title: 'Izaberi događaj',
                desc: 'Pronađi događaj koji ti odgovara — sport, vreme, lokacija. Sve informacije na jednom mestu.'
              },
              {
                step: '03',
                icon: '⚡',
                title: 'Pridruži se',
                desc: 'Jednim klikom se pridruži ekipi. Ili kreiraj svoj događaj i čekaj da ti se ostali pridruže.'
              }
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="relative group"
              >
                <div className="h-full bg-white rounded-2xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-100">
                  <div className="text-6xl mb-4">{item.icon}</div>
                  <div className="text-sm font-bold text-green-600 mb-2">{item.step}</div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
                {/* Connecting line */}
                {i < 2 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-green-500 to-transparent"></div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-16 md:py-24 bg-gradient-to-b from-transparent to-green-50/50">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="max-w-6xl mx-auto"
        >
          <motion.div variants={fadeInUp} className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Sve što ti treba
            </h2>
            <p className="text-lg text-slate-600">
              Dizajnirano za moderne sportiste
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: '📍',
                title: 'Mapa u realnom vremenu',
                desc: 'Vidi sve događaje oko tebe. Filtriranje po sportu, vremenu i distanci.'
              },
              {
                icon: '➕',
                title: 'Kreiraj događaje',
                desc: 'Organizuj svoju igru za nekoliko sekundi. Postavi lokaciju, vreme i sport.'
              },
              {
                icon: '👥',
                title: 'Pridruži se ekipi',
                desc: 'Upoznaj nove ljude koji dele tvoju strast prema sportu.'
              },
              {
                icon: '🔔',
                title: 'Instant notifikacije',
                desc: 'Budi obavešten kada neko se pridruži tvom događaju.'
              },
              {
                icon: '🏆',
                title: 'Tvoj profil',
                desc: 'Prikaži svoje omiljene sportove i povežite se sa zajednicom.'
              },
              {
                icon: '🌙',
                title: 'Dark mode',
                desc: 'Moderan dizajn koji se prilagođava tvojim preferencama.'
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 border border-slate-100 hover:border-green-200"
              >
                <div className="text-4xl mb-3">{feature.icon}</div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Sports */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={staggerContainer}
          className="max-w-4xl mx-auto text-center"
        >
          <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mb-12">
            Svi sportovi na jednom mestu
          </motion.h2>
          
          <motion.div
            variants={fadeInUp}
            className="flex flex-wrap justify-center gap-4 mb-8"
          >
            {['🏀 Basket', '⚽ Fudbal', '🎾 Tenis', '🏐 Odbojka', '🏓 Stoni tenis', 
              '🏸 Badminton', '🏃 Trčanje', '🚴 Biciklizam', '🏋️ Teretana', '⛳ Golf'].map((sport, i) => (
              <span
                key={i}
                className="px-5 py-3 bg-white rounded-full shadow-sm border border-slate-200 hover:border-green-500 hover:shadow-md transition-all duration-200 text-sm font-medium"
              >
                {sport}
              </span>
            ))}
          </motion.div>

          <motion.p variants={fadeInUp} className="text-slate-600 text-lg">
            I još mnogo drugih...
          </motion.p>
        </motion.div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="max-w-4xl mx-auto bg-gradient-to-br from-green-600 to-emerald-600 rounded-3xl p-12 md:p-16 text-center shadow-2xl shadow-green-500/20"
        >
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Spreman za igru?
          </h2>
          <p className="text-lg md:text-xl text-green-50 mb-8 max-w-2xl mx-auto">
            Pridruži se zajednici sportista koji ne čekaju savršen momenat — oni ga kreiraju.
          </p>
          <Link
            href={ROUTES.AUTH}
            className="inline-block px-10 py-5 bg-white text-green-600 rounded-xl font-bold text-lg shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            Počni odmah — besplatno
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-12 border-t border-slate-200">
        <div className="max-w-6xl mx-auto text-center text-slate-500 text-sm">
          <p className="font-medium mb-2">
            © {new Date().getFullYear()} <span className="text-green-600 font-bold">Igraj</span> — Platforma za sportiste
          </p>
          <p>Napravljeno sa ❤️ za sve koji vole sport</p>
        </div>
      </footer>
    </main>
  )
}
