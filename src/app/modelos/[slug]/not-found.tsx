import Link from 'next/link';

export default function ModeloNoEncontrado() {
  return (
    <div>
      <h1 className="text-4xl font-extrabold">Ese modelo no existe</h1>
      <p className="mt-3 text-lg text-barro-800 dark:text-barro-200">
        Puede que el enlace esté mal escrito o que el modelo ya no se fabrique.
      </p>
      <Link href="/modelos" className="mt-6 inline-block font-bold underline">
        Ver todos los modelos
      </Link>
    </div>
  );
}
