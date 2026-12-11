// Layout anidado: todo lo que cuelga de /modelos comparte este menú lateral.
// Se mantiene montado al navegar entre /modelos y /modelos/[slug].
import Link from 'next/link';
import { getModelos } from '@/lib/modelos';

export default async function LayoutModelos({ children }: { children: React.ReactNode }) {
  const modelos = await getModelos();

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-gutter py-12 sm:px-8 lg:grid-cols-[14rem_1fr]">
      <aside>
        <nav aria-label="Modelos" className="lg:sticky lg:top-24">
          <p className="text-sm font-bold tracking-[0.18em] text-agua-700 uppercase dark:text-agua-300">Catálogo</p>
          <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col">
            <li>
              <Link href="/modelos" className="block rounded-full px-3 py-2 font-bold hover:bg-barro-100 dark:hover:bg-noche-800">
                Todos
              </Link>
            </li>
            {modelos.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/modelos/${m.slug}`}
                  className="block rounded-full px-3 py-2 hover:bg-barro-100 dark:hover:bg-noche-800"
                >
                  {m.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <div>{children}</div>
    </div>
  );
}
