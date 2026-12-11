// Server Component asíncrono: hace el fetch a Open-Meteo en el servidor.
// Si la API falla, no rompe la portada: muestra un aviso en su lugar.
import { obtenerClimaLaRambla } from '@/lib/clima';

export default async function ClimaHoy() {
  try {
    const { temperatura, humedad, agua } = await obtenerClimaLaRambla();
    return (
      <div className="rounded-cantaro bg-agua-700 p-6 text-cal sm:p-8 dark:bg-agua-300 dark:text-noche-900">
        <p className="text-sm font-bold tracking-[0.18em] uppercase">Ahora mismo en La Rambla (Córdoba)</p>
        <p className="mt-3 font-display text-4xl font-extrabold tabular-nums sm:text-5xl">
          {temperatura.toLocaleString('es-ES')} °C · {humedad} % de humedad
        </p>
        <p className="mt-3 text-lg">
          {agua === null
            ? 'Con este tiempo no podemos calcular cuánto enfriaría.'
            : `Un Cántaro tendría ahora el agua a unos ${agua.toLocaleString('es-ES')} °C.`}
        </p>
      </div>
    );
  } catch {
    return (
      <p role="status" className="rounded-cantaro bg-barro-100 p-6 text-barro-800 dark:bg-noche-800 dark:text-barro-200">
        No hemos podido consultar el tiempo de La Rambla ahora mismo. Vuelve a probar en un rato.
      </p>
    );
  }
}
