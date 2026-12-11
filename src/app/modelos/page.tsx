import type { Metadata } from 'next';
import { getModelos } from '@/lib/modelos';
import TarjetaModelo from '@/components/TarjetaModelo';

export const metadata: Metadata = { title: 'Modelos' };

// El stock cambia con cada reserva: se pinta en cada petición para no enseñar datos viejos.
export const dynamic = 'force-dynamic';

export default async function Modelos() {
  const modelos = await getModelos();
  return (
    <>
      <h1 className="text-4xl font-extrabold sm:text-5xl">Todos los modelos</h1>
      <p className="mt-3 max-w-2xl text-lg text-barro-800 dark:text-barro-200">
        Torneados a mano y cocidos en horno de leña. Ninguno sale igual que otro.
      </p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {modelos.map((modelo) => (
          <TarjetaModelo key={modelo.slug} modelo={modelo} />
        ))}
      </div>
    </>
  );
}
