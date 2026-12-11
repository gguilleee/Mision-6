// El "almacén": aquí se guardan las reservas y el stock mientras el servidor está encendido.
//
// ¿Por qué en globalThis y no en una variable normal?
// En producción, Next.js empaqueta por separado las páginas y la API. Si usáramos una variable
// normal, la API y las páginas tendrían CADA UNA SU PROPIA COPIA: la API guardaba la reserva y
// la página /reservas no la veía. globalThis es un objeto que comparten todos en el servidor,
// así que todos leen y escriben en el mismo sitio.
//
// Ojo: es memoria, se borra al reiniciar el servidor. Una tienda real usaría una base de datos.
import type { Reserva } from './reservas';

type Almacen = {
  stock: Map<string, number>; // slug del modelo → unidades que quedan
  reservas: Reserva[];
  siguienteId: number;
};

// Le decimos a TypeScript que globalThis puede tener nuestra propiedad
const global = globalThis as typeof globalThis & { almacenCantaro?: Almacen };

/** Devuelve el almacén. La primera vez lo crea vacío. */
export function almacen(): Almacen {
  if (!global.almacenCantaro) {
    global.almacenCantaro = { stock: new Map(), reservas: [], siguienteId: 1 };
  }
  return global.almacenCantaro;
}
