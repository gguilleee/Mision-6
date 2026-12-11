import type { Metadata } from 'next';
import Cabecera from '@/components/Cabecera';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Cántaro · El botijo que vuelve', template: '%s · Cántaro' },
  description: 'Tienda de Cántaro: botijos de barro de La Rambla rediseñados para el escritorio.',
  icons: { icon: '/favicon.svg' },
};

// Aplica el tema antes de pintar para que no haya un parpadeo claro → oscuro.
const scriptTema = `try{var g=localStorage.getItem('tema');var o=g?g==='oscuro':matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',o)}catch(e){}`;

/** Layout raíz: envuelve todas las páginas con la cabecera y el pie. */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:ital,wght@0,400;0,700;1,400&family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&display=swap"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <Cabecera />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-barro-200 py-8 dark:border-noche-700">
          <div className="mx-auto max-w-6xl px-gutter text-sm text-barro-800 sm:px-8 dark:text-barro-200">
            Cántaro · Producto inventado para la Misión 6 de Web Development I · U-tad. No está a la venta.
          </div>
        </footer>
      </body>
    </html>
  );
}
