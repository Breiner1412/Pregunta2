import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { Suspense } from 'react'
import { Cabecera, CabeceraCargando } from '@/components/Cabecera'
import './globals.css'

// Fuentes servidas desde node_modules (paquetes de Fontsource, licencia OFL)
// en lugar de next/font/google: así el build no necesita salir a internet.
const spaceGrotesk = localFont({
  src: '../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
  variable: '--font-space-grotesk',
  display: 'swap',
})

const bungee = localFont({
  src: '../node_modules/@fontsource/bungee/files/bungee-latin-400-normal.woff2',
  weight: '400',
  variable: '--font-bungee',
  display: 'swap',
})

const jetbrainsMono = localFont({
  src: '../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
  weight: '100 800',
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: { default: 'Anime Trivia', template: '%s · Anime Trivia' },
  description: 'Trivias de anime, manga, cultura general y más, con preguntas potenciadas por IA.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0a0a14',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es"
      className={`${spaceGrotesk.variable} ${bungee.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-paper"
        >
          Saltar al contenido
        </a>
        <Suspense fallback={<CabeceraCargando />}>
          <Cabecera />
        </Suspense>
        <main id="contenido" className="flex flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  )
}
