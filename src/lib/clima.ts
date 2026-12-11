// El tiempo de hoy en La Rambla (Córdoba) y cuánto enfriaría un botijo con él.

/** Lo máximo que enfría un botijo, en grados, con el aire totalmente seco. */
const ENFRIAMIENTO_MAXIMO = 15;

/**
 * Calcula a qué temperatura estaría el agua dentro del botijo.
 *
 * Idea: el botijo enfría porque el agua se evapora. Con aire seco se evapora mucho
 * y enfría mucho; con aire húmedo casi no se evapora y casi no enfría.
 *   - humedad 0 %   → enfría los 15 grados
 *   - humedad 50 %  → enfría la mitad (7,5 grados)
 *   - humedad 100 % → no enfría nada
 *
 * Devuelve null si los datos no tienen sentido.
 */
export function temperaturaAgua(temperatura: number, humedad: number): number | null {
  // Comprobamos que son números y que están en un rango razonable
  if (!Number.isFinite(temperatura) || !Number.isFinite(humedad)) return null;
  if (humedad < 0 || humedad > 100) return null;
  if (temperatura < -20 || temperatura > 50) return null;

  const enfriamiento = ENFRIAMIENTO_MAXIMO * (1 - humedad / 100);
  const agua = temperatura - enfriamiento;

  // Redondeamos a medio grado (24,3 → 24,5) porque es una estimación
  return Math.round(agua * 2) / 2;
}

export type Clima = { temperatura: number; humedad: number; agua: number | null };

/**
 * Pide el tiempo actual a Open-Meteo (una API pública y gratuita).
 * Se ejecuta en el SERVIDOR. Si algo va mal, lanza un error.
 */
export async function obtenerClimaLaRambla(): Promise<Clima> {
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=37.61&longitude=-4.74&current=temperature_2m,relative_humidity_2m';

  // revalidate: 1800 → Next guarda la respuesta 30 minutos y no vuelve a llamar a la API en ese tiempo
  const respuesta = await fetch(url, { next: { revalidate: 1800 } });

  // fetch no falla con un 404 o un 500: hay que mirar respuesta.ok
  if (!respuesta.ok) throw new Error(`Open-Meteo respondió ${respuesta.status}`);

  const json = await respuesta.json();
  const temperatura = json?.current?.temperature_2m;
  const humedad = json?.current?.relative_humidity_2m;

  // Si la API cambia de formato, preferimos un error claro a pintar datos raros
  if (typeof temperatura !== 'number' || typeof humedad !== 'number') {
    throw new Error('Open-Meteo devolvió un formato inesperado');
  }

  return { temperatura, humedad, agua: temperaturaAgua(temperatura, humedad) };
}
