// API propia de reservas (Route Handler). La usa el formulario de cada ficha.
//
//   GET  /api/reservas → 200 con la lista de reservas
//   POST /api/reservas → crea una reserva y responde:
//        201 creada
//        400 el cuerpo no es JSON, o algún dato está mal
//        404 el modelo no existe
//        409 reserva repetida o sin stock
//
// Si alguien usa otro método (PUT, DELETE…), Next responde 405 solo.
import { crearReserva, listarReservas, validarReserva } from '@/lib/reservas';

export async function GET() {
  const reservas = await listarReservas();
  return Response.json(reservas); // 200 por defecto
}

export async function POST(request: Request) {
  // 1) Leer el cuerpo. Si no es JSON válido → 400
  let cuerpo;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: 'El cuerpo de la petición no es JSON válido.' }, { status: 400 });
  }

  // 2) Comprobar los datos (la misma función que usa el formulario) → 400 si algo está mal
  const validacion = validarReserva(cuerpo);
  if (!validacion.ok) {
    return Response.json({ error: 'Hay datos incorrectos.', errores: validacion.errores }, { status: 400 });
  }

  // 3) Intentar guardar la reserva
  const resultado = await crearReserva(validacion.datos);

  if (!resultado.ok) {
    if (resultado.motivo === 'modelo-inexistente') {
      return Response.json({ error: 'Ese modelo no existe.' }, { status: 404 });
    }
    if (resultado.motivo === 'duplicada') {
      return Response.json({ error: 'Ya tienes una reserva de este modelo con ese correo.' }, { status: 409 });
    }
    return Response.json({ error: 'No quedan unidades suficientes de este modelo.' }, { status: 409 });
  }

  // 4) Todo bien → 201 (Created) con la reserva creada
  return Response.json(resultado.reserva, { status: 201 });
}
