'use client';
// error.tsx tiene que ser Client Component: recibe la función reset para reintentar
// sin recargar toda la página. Recoge cualquier error que lancen las páginas.

export default function ErrorPagina({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-6xl px-gutter py-20 sm:px-8">
      <h1 className="text-4xl font-extrabold">Algo se ha roto</h1>
      <p className="mt-3 text-lg text-barro-800 dark:text-barro-200">
        No hemos podido cargar esta página. {error.digest && <span>(Código: {error.digest})</span>}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-barro-600 px-6 font-bold text-cal hover:bg-barro-700 dark:bg-barro-400 dark:text-noche-900"
      >
        Reintentar
      </button>
    </div>
  );
}
