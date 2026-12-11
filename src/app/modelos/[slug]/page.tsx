// Ruta dinámica: /modelos/mini, /modelos/escritorio… Una sola página para todos los modelos.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getModelo } from '@/lib/modelos';
import FormularioReserva from '@/components/FormularioReserva';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const modelo = await getModelo((await params).slug);
  return { title: modelo ? `Modelo ${modelo.nombre}` : 'Modelo no encontrado' };
}

// El stock cambia con cada reserva: la ficha se pinta en cada petición, no solo en el build.
export const dynamic = 'force-dynamic';

export default async function FichaModelo({ params }: Props) {
  const { slug } = await params;
  const modelo = await getModelo(slug);
  if (!modelo) notFound(); // muestra modelos/[slug]/not-found.tsx con un 404

  return (
    <article className="grid gap-10 xl:grid-cols-[1fr_22rem]">
      <div>
        <p className="text-sm font-bold tracking-[0.18em] text-agua-700 uppercase dark:text-agua-300">{modelo.para}</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">{modelo.nombre}</h1>
        <p className="mt-4 max-w-2xl text-lg text-barro-800 dark:text-barro-200">{modelo.descripcion}</p>

        <dl className="mt-8 grid grid-cols-3 gap-4 border-y border-barro-200 py-6 dark:border-noche-700">
          {[
            ['Precio', `${modelo.precio} €`],
            ['Capacidad', `${String(modelo.capacidadL).replace('.', ',')} L`],
            ['Quedan', modelo.stock === 0 ? 'Agotado' : `${modelo.stock} ud.`],
          ].map(([etiqueta, valor]) => (
            <div key={etiqueta} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-sm text-barro-800 dark:text-barro-200">{etiqueta}</dt>
              <dd className="font-display text-2xl font-extrabold tabular-nums sm:text-3xl">{valor}</dd>
            </div>
          ))}
        </dl>

        <ul className="mt-6 flex flex-col gap-2">
          {modelo.detalles.map((detalle) => (
            <li key={detalle}>✓ {detalle}</li>
          ))}
        </ul>
      </div>

      <section aria-labelledby="reservar" className="rounded-cantaro border-2 border-barro-200 p-6 dark:border-noche-700">
        <h2 id="reservar" className="text-2xl font-extrabold">
          Reservar
        </h2>
        <div className="mt-4">
          {modelo.stock === 0 ? (
            <p className="text-barro-800 dark:text-barro-200">
              Esta hornada está agotada. Vuelve en unas semanas.
            </p>
          ) : (
            <FormularioReserva modelo={modelo.slug} nombreModelo={modelo.nombre} />
          )}
        </div>
      </section>
    </article>
  );
}
