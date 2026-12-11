// @vitest-environment jsdom
// Tests de comportamiento: se usa el formulario como lo usaría una persona
// (escribir, pulsar) y se comprueba lo que ve, no cómo está hecho por dentro.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormularioReserva from '@/components/FormularioReserva';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

function rellenar(usuario: ReturnType<typeof userEvent.setup>, { nombre = 'Guille', email = 'guille@ejemplo.com' } = {}) {
  return (async () => {
    if (nombre) await usuario.type(screen.getByLabelText('Nombre'), nombre);
    if (email) await usuario.type(screen.getByLabelText('Correo'), email);
  })();
}

describe('FormularioReserva', () => {
  beforeEach(() => refresh.mockClear());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('muestra los errores y no llama a la API si faltan datos', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const usuario = userEvent.setup();
    render(<FormularioReserva modelo="mini" nombreModelo="Mini" />);

    await usuario.click(screen.getByRole('button', { name: 'Reservar' }));

    expect(screen.getByText(/Escribe tu nombre/)).toBeInTheDocument();
    expect(screen.getByText(/correo válido/)).toBeInTheDocument();
    expect(screen.getByLabelText('Correo')).toHaveAttribute('aria-invalid', 'true');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('envía la reserva a /api/reservas y muestra la confirmación', async () => {
    const fetch = vi.fn(async () =>
      Response.json({ id: 1, modelo: 'mini', nombre: 'Guille', email: 'guille@ejemplo.com', unidades: 2 }, { status: 201 }),
    );
    vi.stubGlobal('fetch', fetch);
    const usuario = userEvent.setup();
    render(<FormularioReserva modelo="mini" nombreModelo="Mini" />);

    await rellenar(usuario);
    await usuario.clear(screen.getByLabelText(/Unidades/));
    await usuario.type(screen.getByLabelText(/Unidades/), '2');
    await usuario.click(screen.getByRole('button', { name: 'Reservar' }));

    expect(await screen.findByRole('status')).toHaveTextContent('2 × Mini a nombre de Guille');
    const [url, opciones] = fetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/reservas');
    expect(JSON.parse(opciones.body as string)).toEqual({
      modelo: 'mini',
      nombre: 'Guille',
      email: 'guille@ejemplo.com',
      unidades: 2,
    });
    expect(refresh).toHaveBeenCalledOnce();
  });

  it('muestra el mensaje del servidor si responde con un error (409)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'Ya tienes una reserva de este modelo con ese correo.' }, { status: 409 })));
    const usuario = userEvent.setup();
    render(<FormularioReserva modelo="mini" nombreModelo="Mini" />);

    await rellenar(usuario);
    await usuario.click(screen.getByRole('button', { name: 'Reservar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Ya tienes una reserva');
    expect(screen.getByRole('button', { name: 'Reservar' })).toBeEnabled();
    expect(refresh).not.toHaveBeenCalled();
  });

  it('avisa si no hay conexión con el servidor', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    const usuario = userEvent.setup();
    render(<FormularioReserva modelo="mini" nombreModelo="Mini" />);

    await rellenar(usuario);
    await usuario.click(screen.getByRole('button', { name: 'Reservar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo conectar');
  });
});
