// Server Component: solo pinta enlaces. Lo único interactivo (el botón de tema) es un Client Component aparte.
import Link from 'next/link';
import BotonTema from './BotonTema';

const ENLACES = [
  { href: '/modelos', texto: 'Modelos' },
  { href: '/reservas', texto: 'Reservas' },
];

export default function Cabecera() {
  return (
    <header className="sticky top-0 z-20 border-b border-barro-200/70 bg-cal/85 backdrop-blur dark:border-noche-700 dark:bg-noche-900/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-gutter sm:px-8">
        <Link href="/" className="font-display text-2xl font-extrabold tracking-tight">
          Cántaro<span className="text-agua-500">.</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-6">
          <nav aria-label="Principal">
            <ul className="flex items-center gap-4 sm:gap-6">
              {ENLACES.map(({ href, texto }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="font-bold text-barro-800 underline-offset-4 hover:underline dark:text-barro-200"
                  >
                    {texto}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <BotonTema />
        </div>
      </div>
    </header>
  );
}
