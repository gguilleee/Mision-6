// Portada. Server Component: lee el catálogo en el servidor y no envía JavaScript propio al navegador.
import Link from 'next/link';
import { Suspense } from 'react';
import { getModelos } from '@/lib/modelos';
import TarjetaModelo from '@/components/TarjetaModelo';
import ClimaHoy from '@/components/ClimaHoy';

// El stock cambia con cada reserva: se pinta en cada petición para no enseñar datos viejos.
export const dynamic = 'force-dynamic';

export default async function Inicio() {
  const destacados = (await getModelos()).filter((m) => m.stock > 0).slice(0, 3);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-16 px-gutter py-12 sm:px-8 lg:py-20">
      <section className="max-w-3xl">
        <p className="text-sm font-bold tracking-[0.18em] text-agua-700 uppercase dark:text-agua-300">
          Barro de La Rambla · 0 vatios
        </p>
        <h1 className="mt-4 text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          El botijo de tu abuela, <span className="text-barro-600 dark:text-barro-300">rediseñado</span> para tu
          escritorio.
        </h1>
        <p className="mt-6 text-lg text-barro-800 sm:text-xl dark:text-barro-200">
          Agua hasta 12 °C más fresca sin enchufe, sin hielo y sin plástico. Elige tu modelo y resérvalo antes de que
          salga la primera hornada.
        </p>
        <Link
          href="/modelos"
          className="mt-8 inline-flex min-h-11 items-center rounded-full bg-barro-600 px-6 font-bold text-cal hover:bg-barro-700 dark:bg-barro-400 dark:text-noche-900 dark:hover:bg-barro-300"
        >
          Ver los modelos
        </Link>
      </section>

      <section aria-label="El tiempo hoy">
        <Suspense
          fallback={
            <p role="status" className="rounded-cantaro bg-barro-100 p-6 dark:bg-noche-800">
              Consultando el tiempo en La Rambla…
            </p>
          }
        >
          <ClimaHoy />
        </Suspense>
      </section>

      <section aria-labelledby="destacados">
        <h2 id="destacados" className="text-3xl font-extrabold sm:text-4xl">
          Disponibles ahora
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {destacados.map((modelo) => (
            <TarjetaModelo key={modelo.slug} modelo={modelo} />
          ))}
        </div>
      </section>
    </div>
  );
}
