// Todo lo de las reservas: comprobar los datos y guardarlas.
// validarReserva la usan DOS sitios: el formulario (en el navegador) y la API (en el servidor).
import { descontarStock, getModelo } from './modelos';
import { almacen } from './almacen';

export const MAX_UNIDADES = 5;

// Tipos: describen la forma de los datos
export type DatosReserva = { modelo: string; nombre: string; email: string; unidades: number };
export type Reserva = DatosReserva & { id: number; creadaEn: string };
export type ErroresReserva = { modelo?: string; nombre?: string; email?: string; unidades?: string };

// Expresión regular sencilla para un correo: algo@algo.algo
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Comprueba los datos de una reserva.
 * Recibe "unknown" porque puede llegar cualquier cosa (alguien puede llamar a la API a mano).
 * Devuelve:
 *   { ok: true,  datos }    → los datos limpios (sin espacios, correo en minúsculas…)
 *   { ok: false, errores }  → un mensaje por cada campo que está mal
 */
export function validarReserva(entrada: unknown) {
  // Si no nos llega un objeto, trabajamos con uno vacío (así no explota)
  const datos: Record<string, unknown> = typeof entrada === 'object' && entrada !== null ? { ...entrada } : {};
  const errores: ErroresReserva = {};

  // Leemos cada campo. Si no es texto, lo tratamos como vacío.
  const modelo = typeof datos.modelo === 'string' ? datos.modelo.trim() : '';
  const nombre = typeof datos.nombre === 'string' ? datos.nombre.trim() : '';
  const email = typeof datos.email === 'string' ? datos.email.trim().toLowerCase() : '';

  // Las unidades pueden llegar como texto desde un input ("3"): las pasamos a número
  const unidades = typeof datos.unidades === 'string' ? Number(datos.unidades) : datos.unidades;

  if (modelo === '') {
    errores.modelo = 'Falta el modelo.';
  }
  if (nombre.length < 2) {
    errores.nombre = 'Escribe tu nombre (al menos 2 letras).';
  } else if (nombre.length > 60) {
    errores.nombre = 'El nombre es demasiado largo (máximo 60).';
  }
  if (!FORMATO_EMAIL.test(email)) {
    errores.email = 'Escribe un correo válido.';
  }
  if (typeof unidades !== 'number' || !Number.isInteger(unidades)) {
    errores.unidades = 'Las unidades tienen que ser un número entero.';
  } else if (unidades < 1 || unidades > MAX_UNIDADES) {
    errores.unidades = `Puedes reservar entre 1 y ${MAX_UNIDADES} unidades.`;
  }

  // Si hay algún error, devolvemos los errores
  if (Object.keys(errores).length > 0) {
    return { ok: false as const, errores };
  }
  // Si no, devolvemos los datos ya limpios
  return { ok: true as const, datos: { modelo, nombre, email, unidades: unidades as number } };
}

/**
 * Guarda una reserva. Antes comprueba 3 cosas y, si alguna falla, dice cuál:
 *   'modelo-inexistente' · 'duplicada' (mismo correo y modelo) · 'sin-stock'
 */
export async function crearReserva(datos: DatosReserva) {
  const a = almacen();

  const modelo = await getModelo(datos.modelo);
  if (!modelo) {
    return { ok: false as const, motivo: 'modelo-inexistente' as const };
  }

  const yaExiste = a.reservas.some((r) => r.modelo === datos.modelo && r.email === datos.email);
  if (yaExiste) {
    return { ok: false as const, motivo: 'duplicada' as const };
  }

  const habiaStock = descontarStock(datos.modelo, datos.unidades);
  if (!habiaStock) {
    return { ok: false as const, motivo: 'sin-stock' as const };
  }

  const reserva: Reserva = { ...datos, id: a.siguienteId, creadaEn: new Date().toISOString() };
  a.siguienteId = a.siguienteId + 1;
  a.reservas = [reserva, ...a.reservas]; // la más nueva, la primera
  return { ok: true as const, reserva };
}

/** Devuelve todas las reservas. */
export async function listarReservas(): Promise<Reserva[]> {
  return almacen().reservas;
}

/** Solo para los tests: deja las reservas y el stock como al principio. */
export function vaciarReservas() {
  const a = almacen();
  a.reservas = [];
  a.siguienteId = 1;
  a.stock.clear();
}
