// El catálogo de la tienda: los modelos de Cántaro.
//
// Los datos fijos (nombre, precio…) están en la lista MODELOS.
// El stock cambia con cada reserva, así que lo que queda se guarda en el almacén (almacen.ts).
//
// Las funciones son async (devuelven promesas) para usarlas igual que una base de datos real:
//   const modelos = await getModelos();

import { almacen } from './almacen';

export type Modelo = {
  slug: string;
  nombre: string;
  precio: number;
  capacidadL: number;
  para: string;
  descripcion: string;
  detalles: string[];
  stock: number;
  destacado?: boolean;
};

const MODELOS: Modelo[] = [
  {
    slug: 'mini',
    nombre: 'Mini',
    precio: 39,
    capacidadL: 0.9,
    para: 'La mesilla de noche',
    descripcion: 'El más pequeño de la familia: un vaso de agua fresca al alcance de la mano sin levantarte de la cama.',
    detalles: ['Tapón de corcho natural', 'Cabe en una estantería de 20 cm'],
    stock: 12,
  },
  {
    slug: 'escritorio',
    nombre: 'Escritorio',
    precio: 59,
    capacidadL: 1.8,
    para: 'Tu mesa de trabajo o estudio',
    descripcion: 'Pensado para jornadas largas: litro y pico de agua fresca y un pitorro que no gotea sobre los apuntes.',
    detalles: ['Base de corcho que no deja cerco', 'Pitorro antigoteo', 'Asa para servirte sin levantarte'],
    stock: 8,
    destacado: true,
  },
  {
    slug: 'patio',
    nombre: 'Patio',
    precio: 89,
    capacidadL: 4,
    para: 'Comidas largas al aire libre',
    descripcion: 'El botijo de toda la vida, con grifo de latón para servir sin inclinarlo y un soporte que lo mantiene a la sombra.',
    detalles: ['Grifo de latón', 'Soporte de hierro forjado'],
    stock: 3,
  },
  {
    slug: 'cantimplora',
    nombre: 'Cantimplora',
    precio: 45,
    capacidadL: 0.6,
    para: 'Excursiones y rutas',
    descripcion: 'Barro más fino y una funda de lona con correa. Enfría mientras caminas, porque el aire en movimiento evapora más.',
    detalles: ['Funda de lona encerada', 'Correa regulable'],
    stock: 0,
  },
];

/**
 * Stock que queda de un modelo.
 * Si ya se ha reservado alguno, está guardado en el almacén; si no, es el stock inicial de la lista.
 */
function stockActual(modelo: Modelo): number {
  const guardado = almacen().stock.get(modelo.slug);
  if (guardado === undefined) return modelo.stock;
  return guardado;
}

/** Todos los modelos, con su stock actual. */
export async function getModelos(): Promise<Modelo[]> {
  return MODELOS.map((modelo) => ({ ...modelo, stock: stockActual(modelo) }));
}

/** Un modelo por su slug ("mini", "patio"…). Si no existe, devuelve undefined. */
export async function getModelo(slug: string): Promise<Modelo | undefined> {
  const modelo = MODELOS.find((m) => m.slug === slug);
  if (!modelo) return undefined;
  return { ...modelo, stock: stockActual(modelo) };
}

/**
 * Resta unidades del stock de un modelo (lo usa crearReserva).
 * Devuelve false, sin restar nada, si el modelo no existe o no quedan bastantes.
 */
export function descontarStock(slug: string, unidades: number): boolean {
  const modelo = MODELOS.find((m) => m.slug === slug);
  if (!modelo) return false;

  const quedan = stockActual(modelo);
  if (quedan < unidades) return false;

  almacen().stock.set(slug, quedan - unidades);
  return true;
}
