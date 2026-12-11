import Link from 'next/link';

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-6xl px-gutter py-20 sm:px-8">
      <p className="font-display text-6xl font-extrabold text-barro-600 dark:text-barro-300">404</p>
      <h1 className="mt-2 text-4xl font-extrabold">Esta página no existe</h1>
      <Link href="/" className="mt-6 inline-block font-bold underline">
        Volver al inicio
      </Link>
    </div>
  );
}
