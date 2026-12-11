import { describe, it, expect, beforeEach } from 'vitest';
import { validarReserva, crearReserva, vaciarReservas, MAX_UNIDADES } from '@/lib/reservas';
import { getModelo } from '@/lib/modelos';

const valida = { modelo: 'mini', nombre: 'Guille', email: 'guille@ejemplo.com', unidades: 1 };

describe('validarReserva', () => {
  it('acepta una reserva correcta y limpia los datos', () => {
    const r = validarReserva({ ...valida, nombre: '  Guille  ', email: ' GUILLE@Ejemplo.com ' });
    expect(r).toEqual({ ok: true, datos: { ...valida, email: 'guille@ejemplo.com' } });
  });

  it('acepta los límites exactos de unidades: 1 y el máximo', () => {
    expect(validarReserva({ ...valida, unidades: 1 }).ok).toBe(true);
    expect(validarReserva({ ...valida, unidades: MAX_UNIDADES }).ok).toBe(true);
  });

  it.each([0, MAX_UNIDADES + 1, -3])('rechaza %i unidades (fuera de rango)', (unidades) => {
    const r = validarReserva({ ...valida, unidades });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores.unidades).toMatch(/entre 1 y/);
  });

  it('rechaza unidades decimales o que no son número', () => {
    for (const unidades of [1.5, 'dos', null, undefined]) {
      const r = validarReserva({ ...valida, unidades });
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.errores.unidades).toMatch(/entero/);
    }
  });

  it('convierte las unidades que llegan como texto desde un input', () => {
    const r = validarReserva({ ...valida, unidades: '3' });
    expect(r.ok && r.datos.unidades).toBe(3);
  });

  it('rechaza un nombre que solo tiene espacios', () => {
    const r = validarReserva({ ...valida, nombre: '     ' });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errores).toHaveProperty('nombre');
  });

  it('rechaza correos mal escritos', () => {
    for (const email of ['guille', 'guille@', 'guille@ejemplo', 'gui lle@ejemplo.com']) {
      expect(validarReserva({ ...valida, email }).ok).toBe(false);
    }
  });

  it('no explota si recibe algo que no es un objeto, e informa de todos los campos', () => {
    for (const entrada of [null, undefined, 'hola', 42]) {
      const r = validarReserva(entrada);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(Object.keys(r.errores).sort()).toEqual(['email', 'modelo', 'nombre', 'unidades']);
    }
  });
});

describe('crearReserva', () => {
  beforeEach(() => vaciarReservas());

  it('crea la reserva y descuenta el stock', async () => {
    const antes = (await getModelo('escritorio'))!.stock;
    const r = await crearReserva({ ...valida, modelo: 'escritorio', unidades: 2 });
    expect(r.ok).toBe(true);
    expect((await getModelo('escritorio'))!.stock).toBe(antes - 2);
  });

  it('no deja reservar dos veces el mismo modelo con el mismo correo', async () => {
    await crearReserva(valida);
    expect(await crearReserva(valida)).toEqual({ ok: false, motivo: 'duplicada' });
  });

  it('rechaza un modelo que no existe', async () => {
    expect(await crearReserva({ ...valida, modelo: 'botijo-de-oro' })).toEqual({
      ok: false,
      motivo: 'modelo-inexistente',
    });
  });

  it('rechaza si no queda stock (la cantimplora está agotada)', async () => {
    expect(await crearReserva({ ...valida, modelo: 'cantimplora' })).toEqual({ ok: false, motivo: 'sin-stock' });
  });
});
