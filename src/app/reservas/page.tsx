// Lista de reservas. Server Component: lee el almacén en el servidor en cada petición.
import type { Metadata } from 'next';
import Link from 'next/link';
import { listarReservas } from '@/lib/reservas';
import { getModelos } from '@/lib/modelos';

export const metadata: Metadata = { title: 'Reservas' };
export const dynamic = 'force-dynamic';

export default async function Reservas() {
  const [reservas, modelos] = await Promise.all([listarReservas(), getModelos()]);
  const nombreDe = (slug: string) => modelos.find((m) => m.slug === slug)?.nombre ?? slug;

  return (
    <div className="mx-auto max-w-6xl px-gutter py-12 sm:px-8">
      <h1 className="text-4xl font-extrabold sm:text-5xl">Reservas</h1>
      {reservas.length === 0 ? (
        <p className="mt-6 text-lg text-barro-800 dark:text-barro-200">
          Todavía no hay ninguna reserva.{' '}
          <Link href="/modelos" className="font-bold underline">
            Elige un modelo
          </Link>{' '}
          y sé el primero.
        </p>
      ) : (
        <ul className="mt-8 flex flex-col gap-3">
          {reservas.map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-1 rounded-2xl border-2 border-barro-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-noche-700"
            >
              <span className="font-bold">
                {r.unidades} × {nombreDe(r.modelo)}
              </span>
              <span className="text-barro-800 dark:text-barro-200">
                {r.nombre} · {new Date(r.creadaEn).toLocaleDateString('es-ES')}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
