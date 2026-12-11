import { describe, it, expect, vi, afterEach } from 'vitest';
import { temperaturaAgua, obtenerClimaLaRambla } from '@/lib/clima';

describe('temperaturaAgua', () => {
  it('con aire seco y caluroso enfría más de 10 °C', () => {
    const agua = temperaturaAgua(38, 15)!;
    expect(38 - agua).toBeGreaterThan(10);
  });

  it('con humedad del 100 % no enfría nada', () => {
    expect(temperaturaAgua(20, 100)).toBe(20);
  });

  it('cuanto más húmedo, menos enfría', () => {
    expect(temperaturaAgua(30, 20)!).toBeLessThan(temperaturaAgua(30, 70)!);
  });

  it('nunca da el agua más caliente que el aire', () => {
    for (const [t, h] of [[5, 95], [-10, 80], [45, 10]]) {
      expect(temperaturaAgua(t, h)!).toBeLessThanOrEqual(t);
    }
  });

  it('devuelve null con datos fuera de rango o que no son números', () => {
    expect(temperaturaAgua(30, 120)).toBeNull();
    expect(temperaturaAgua(30, -5)).toBeNull();
    expect(temperaturaAgua(70, 30)).toBeNull();
    expect(temperaturaAgua(Number.NaN, 30)).toBeNull();
  });
});

describe('obtenerClimaLaRambla', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('devuelve temperatura, humedad y el cálculo del agua', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ current: { temperature_2m: 36, relative_humidity_2m: 20 } })));
    const clima = await obtenerClimaLaRambla();
    expect(clima).toMatchObject({ temperatura: 36, humedad: 20 });
    expect(clima.agua).toBeLessThan(36);
  });

  it('lanza un error si la API responde con un código de error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('caída', { status: 503 })));
    await expect(obtenerClimaLaRambla()).rejects.toThrow('503');
  });

  it('lanza un error si la respuesta no tiene el formato esperado', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ current: { temperature_2m: 'calor' } })));
    await expect(obtenerClimaLaRambla()).rejects.toThrow(/formato/);
  });
});
