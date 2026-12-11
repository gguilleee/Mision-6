// Tests de los Route Handlers: se llama a las funciones GET/POST con un Request real
// y se comprueba el código de estado y el cuerpo, como lo vería un cliente HTTP.
import { describe, it, expect, beforeEach } from 'vitest';
import { GET as getReservas, POST as postReserva } from '@/app/api/reservas/route';
import { GET as getModelos } from '@/app/api/modelos/route';
import { GET as getModelo } from '@/app/api/modelos/[slug]/route';
import { vaciarReservas } from '@/lib/reservas';

const post = (cuerpo: unknown) =>
  postReserva(
    new Request('http://localhost/api/reservas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
    }),
  );

const valida = { modelo: 'mini', nombre: 'Guille', email: 'guille@ejemplo.com', unidades: 1 };

describe('POST /api/reservas', () => {
  beforeEach(() => vaciarReservas());

  it('201 y devuelve la reserva creada con su id', async () => {
    const res = await post(valida);
    expect(res.status).toBe(201);
    expect(await res.json()).toMatchObject({ ...valida, id: 1 });
  });

  it('400 si el cuerpo no es JSON', async () => {
    const res = await post('{esto no es json');
    expect(res.status).toBe(400);
    expect((await res.json()).error).toMatch(/JSON/);
  });

  it('400 con el error de cada campo si los datos son incorrectos', async () => {
    const res = await post({ ...valida, email: 'mal', unidades: 9 });
    expect(res.status).toBe(400);
    const { errores } = await res.json();
    expect(Object.keys(errores).sort()).toEqual(['email', 'unidades']);
  });

  it('404 si el modelo no existe', async () => {
    expect((await post({ ...valida, modelo: 'no-existe' })).status).toBe(404);
  });

  it('409 si se repite la reserva', async () => {
    await post(valida);
    expect((await post(valida)).status).toBe(409);
  });

  it('la reserva creada aparece después en GET /api/reservas', async () => {
    await post(valida);
    const lista = await (await getReservas()).json();
    expect(lista).toHaveLength(1);
    expect(lista[0].email).toBe('guille@ejemplo.com');
  });
});

describe('GET /api/modelos', () => {
  it('200 con todos los modelos', async () => {
    const res = await getModelos(new Request('http://localhost/api/modelos'));
    expect(res.status).toBe(200);
    expect((await res.json()).length).toBeGreaterThanOrEqual(4);
  });

  it('filtra por precio máximo', async () => {
    const res = await getModelos(new Request('http://localhost/api/modelos?max=50'));
    const modelos: { precio: number }[] = await res.json();
    expect(modelos.length).toBeGreaterThan(0);
    expect(modelos.every((m) => m.precio <= 50)).toBe(true);
  });

  it('400 si el filtro no es un número positivo', async () => {
    for (const max of ['barato', '-5', '0']) {
      expect((await getModelos(new Request(`http://localhost/api/modelos?max=${max}`))).status).toBe(400);
    }
  });
});

describe('GET /api/modelos/[slug]', () => {
  const pedir = (slug: string) =>
    getModelo(new Request(`http://localhost/api/modelos/${slug}`), { params: Promise.resolve({ slug }) });

  it('200 con el modelo pedido', async () => {
    const res = await pedir('patio');
    expect(res.status).toBe(200);
    expect((await res.json()).nombre).toBe('Patio');
  });

  it('404 con un mensaje si no existe', async () => {
    const res = await pedir('botijo-de-oro');
    expect(res.status).toBe(404);
    expect((await res.json()).error).toMatch(/botijo-de-oro/);
  });
});
