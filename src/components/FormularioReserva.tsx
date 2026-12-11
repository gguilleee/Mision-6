'use client';
// CLIENT COMPONENT ('use client'): se ejecuta en el navegador porque necesita
//   - estado (lo que escribe el usuario, si se está enviando, los errores)
//   - eventos (onChange, onSubmit)
//   - llamar a la API con fetch desde el navegador
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { MAX_UNIDADES, validarReserva, type ErroresReserva, type Reserva } from '@/lib/reservas';

// Clases de Tailwind que comparten los tres campos
const estiloCampo =
  'min-h-11 w-full rounded-xl border-2 border-barro-200 bg-cal px-4 text-barro-900 focus-visible:border-barro-600 focus-visible:outline-hidden aria-invalid:border-red-700 dark:border-noche-700 dark:bg-noche-900 dark:text-barro-100 dark:aria-invalid:border-red-400';
const estiloError = 'text-sm font-bold text-red-700 dark:text-red-300';

type Props = { modelo: string; nombreModelo: string };

export default function FormularioReserva({ modelo, nombreModelo }: Props) {
  const router = useRouter();

  // ESTADO
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [unidades, setUnidades] = useState('1');
  const [errores, setErrores] = useState<ErroresReserva>({}); // errores de cada campo
  const [enviando, setEnviando] = useState(false); // true mientras espera a la API
  const [mensajeError, setMensajeError] = useState(''); // error general (409, sin conexión…)
  const [reservaHecha, setReservaHecha] = useState<Reserva | null>(null); // la reserva si salió bien

  // Se ejecuta al pulsar "Reservar"
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault(); // que el navegador no recargue la página
    setMensajeError('');

    // 1) Comprobar los datos aquí mismo, con la misma función que usa el servidor
    const validacion = validarReserva({ modelo, nombre, email, unidades });
    if (!validacion.ok) {
      setErrores(validacion.errores); // se pintan debajo de cada campo
      return; // y no llamamos a la API
    }
    setErrores({});

    // 2) Mandar la reserva a nuestra API
    setEnviando(true);
    try {
      const respuesta = await fetch('/api/reservas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validacion.datos),
      });
      const json = await respuesta.json();

      if (respuesta.ok) {
        // 3a) Ha ido bien (201): enseñamos la confirmación
        setReservaHecha(json);
        // y pedimos a Next que vuelva a pintar la página en el servidor → el stock se actualiza
        router.refresh();
      } else {
        // 3b) El servidor ha dicho que no (400, 404, 409): enseñamos su mensaje
        if (json.errores) setErrores(json.errores);
        setMensajeError(json.error);
      }
    } catch {
      // 3c) Ni siquiera hemos llegado al servidor
      setMensajeError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  // Si la reserva ya está hecha, en vez del formulario enseñamos la confirmación
  if (reservaHecha) {
    return (
      <div role="status" className="rounded-cantaro bg-agua-700 p-6 text-cal dark:bg-agua-300 dark:text-noche-900">
        <p className="text-xl font-extrabold">Reserva hecha.</p>
        <p className="mt-2">
          {reservaHecha.unidades} × {nombreModelo} a nombre de {reservaHecha.nombre}. Te escribiremos a{' '}
          {reservaHecha.email} cuando salga la hornada.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      {mensajeError && (
        <p role="alert" className="rounded-xl border-2 border-red-700 bg-red-50 p-4 font-bold text-red-800 dark:border-red-400 dark:bg-noche-800 dark:text-red-300">
          {mensajeError}
        </p>
      )}

      {/* Campo NOMBRE */}
      <div className="flex flex-col gap-1">
        <label htmlFor="nombre" className="font-bold">
          Nombre
        </label>
        <input
          id="nombre"
          type="text"
          autoComplete="name"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          aria-invalid={errores.nombre ? true : undefined}
          aria-describedby={errores.nombre ? 'nombre-error' : undefined}
          className={estiloCampo}
        />
        {errores.nombre && (
          <p id="nombre-error" className={estiloError}>
            {errores.nombre}
          </p>
        )}
      </div>

      {/* Campo CORREO */}
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="font-bold">
          Correo
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={errores.email ? true : undefined}
          aria-describedby={errores.email ? 'email-error' : undefined}
          className={estiloCampo}
        />
        {errores.email && (
          <p id="email-error" className={estiloError}>
            {errores.email}
          </p>
        )}
      </div>

      {/* Campo UNIDADES */}
      <div className="flex flex-col gap-1">
        <label htmlFor="unidades" className="font-bold">
          Unidades (máximo {MAX_UNIDADES})
        </label>
        <input
          id="unidades"
          type="number"
          min={1}
          max={MAX_UNIDADES}
          value={unidades}
          onChange={(e) => setUnidades(e.target.value)}
          aria-invalid={errores.unidades ? true : undefined}
          aria-describedby={errores.unidades ? 'unidades-error' : undefined}
          className={`${estiloCampo} sm:w-32`}
        />
        {errores.unidades && (
          <p id="unidades-error" className={estiloError}>
            {errores.unidades}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={enviando}
        className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full bg-barro-600 px-6 font-bold text-cal transition hover:bg-barro-700 focus-visible:ring-3 focus-visible:ring-agua-500 focus-visible:outline-hidden disabled:cursor-wait disabled:opacity-60 sm:self-start dark:bg-barro-400 dark:text-noche-900 dark:hover:bg-barro-300"
      >
        {enviando ? 'Reservando…' : 'Reservar'}
      </button>
    </form>
  );
}
