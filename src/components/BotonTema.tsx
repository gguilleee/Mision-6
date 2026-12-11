'use client';
// Client Component: necesita estado, un evento onClick y acceso a document/localStorage,
// que solo existen en el navegador.
import { useEffect, useState } from 'react';

export default function BotonTema() {
  // null hasta montar: en el servidor no se sabe el tema, así evitamos un desajuste de hidratación.
  const [oscuro, setOscuro] = useState<boolean | null>(null);

  useEffect(() => {
    setOscuro(document.documentElement.classList.contains('dark'));
  }, []);

  function alternar() {
    const nuevo = !oscuro;
    setOscuro(nuevo);
    document.documentElement.classList.toggle('dark', nuevo);
    try {
      localStorage.setItem('tema', nuevo ? 'oscuro' : 'claro');
    } catch {
      // Sin almacenamiento: el tema cambia igual, solo que no se recuerda.
    }
  }

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={oscuro ?? undefined}
      className="grid size-11 cursor-pointer place-items-center rounded-full border-2 border-barro-200 text-lg font-bold transition hover:bg-barro-100 focus-visible:ring-3 focus-visible:ring-agua-500 focus-visible:outline-hidden dark:border-noche-700 dark:hover:bg-noche-700"
    >
      <span aria-hidden="true">{oscuro ? '☀' : '☾'}</span>
      <span className="sr-only">{oscuro ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}</span>
    </button>
  );
}
