// GET /api/modelos  ·  GET /api/modelos?max=60  (filtra por precio máximo)
import { getModelos } from '@/lib/modelos';

export async function GET(request: Request) {
  const max = new URL(request.url).searchParams.get('max');
  const modelos = await getModelos();

  if (max === null) return Response.json(modelos);

  const precioMaximo = Number(max);
  if (!Number.isFinite(precioMaximo) || precioMaximo <= 0) {
    return Response.json({ error: 'El parámetro "max" tiene que ser un número positivo.' }, { status: 400 });
  }
  return Response.json(modelos.filter((m) => m.precio <= precioMaximo));
}
