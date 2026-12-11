// GET /api/modelos/escritorio → 200 con el modelo · 404 si no existe
import { getModelo } from '@/lib/modelos';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const modelo = await getModelo(slug);
  if (!modelo) return Response.json({ error: `No existe ningún modelo llamado "${slug}".` }, { status: 404 });
  return Response.json(modelo);
}
