import Link from 'next/link';
import type { Modelo } from '@/lib/modelos';

export default function TarjetaModelo({ modelo }: { modelo: Modelo }) {
  const agotado = modelo.stock === 0;
  return (
    <Link
      href={`/modelos/${modelo.slug}`}
      className="group flex flex-col rounded-cantaro border-2 border-barro-200 bg-cal p-6 transition hover:border-barro-600 focus-visible:ring-3 focus-visible:ring-agua-500 focus-visible:outline-hidden dark:border-noche-700 dark:bg-noche-800 dark:hover:border-barro-300"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-2xl font-extrabold group-hover:underline">{modelo.nombre}</h3>
        {agotado ? (
          <span className="rounded-full bg-barro-100 px-3 py-1 text-xs font-bold text-barro-800 dark:bg-noche-700 dark:text-barro-200">
            Agotado
          </span>
        ) : (
          modelo.destacado && (
            <span className="rounded-full bg-agua-700 px-3 py-1 text-xs font-bold text-cal dark:bg-agua-300 dark:text-noche-900">
              El más pedido
            </span>
          )
        )}
      </div>
      <p className="mt-1 text-barro-800 dark:text-barro-200">{modelo.para}</p>
      <p className="mt-6 font-display text-4xl font-extrabold tabular-nums">
        {modelo.precio} €{' '}
        <span className="font-sans text-base font-normal text-barro-800 dark:text-barro-200">
          · {String(modelo.capacidadL).replace('.', ',')} L
        </span>
      </p>
      <p className="mt-auto pt-6 font-bold text-barro-700 dark:text-barro-300">Ver ficha →</p>
    </Link>
  );
}
