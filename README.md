# Cántaro · Boss Final con Next.js

> «Servidor y cliente, unidos por fin.»

Misión 6 de **Web Development I, the Client** (U-tad, 2026–2027).

Tienda de **Cántaro**, el botijo de diseño inventado de la Misión 5, convertida en una aplicación
**Next.js 16 con App Router**. Junta lo aprendido en las misiones anteriores: datos remotos (M2), React
(M3), formularios con validación y estados (M4) y Tailwind v4 con el mismo sistema de diseño (M5).

- **Portada** con el tiempo real de La Rambla (Córdoba), pedido en el servidor a Open-Meteo, y cuánto
  enfriaría un botijo con ese tiempo.
- **Catálogo** (`/modelos`) y **ficha de cada modelo** (`/modelos/[slug]`) con precio, capacidad y stock.
- **Formulario de reserva** en cada ficha, que llama a la **API propia** (`/api/reservas`) y actualiza el
  stock al momento.
- **Lista de reservas** (`/reservas`).
- **Modo oscuro** con botón, igual que en la M5.

## Cómo probarlo

Requisitos: Node.js 20.9 o superior.

```bash
npm install
npm run dev       # http://localhost:3000
npm test          # 37 tests con Vitest y React Testing Library
npm run build     # versión de producción
npm start         # sirve la versión de producción
```

Cosas que probar:

- `/modelos/escritorio`: reserva con el formulario vacío (errores en cada campo) y después con datos
  correctos (confirmación y el stock baja). Repite la misma reserva para ver el error 409.
- `/modelos/botijo-de-oro`: página de «Ese modelo no existe» con código **404**.
- `/modelos/cantimplora`: modelo agotado, sin formulario.
- La API directamente: `/api/modelos`, `/api/modelos?max=50`, `/api/modelos?max=barato` (400),
  `/api/modelos/patio` y `/api/reservas`.

Las reservas se guardan **en memoria**: se vacían al reiniciar el servidor (ver la Autopsia).

## Estructura de rutas

```
src/
├── app/
│   ├── layout.tsx                  # Layout raíz: <html>, cabecera, pie y script del tema
│   ├── page.tsx                    # /            portada (Server Component)
│   ├── not-found.tsx               # 404 general
│   ├── error.tsx                   # Error de cualquier página ('use client')
│   ├── globals.css                 # Tailwind v4 + @theme de la M5
│   ├── modelos/
│   │   ├── layout.tsx              # Layout ANIDADO: menú lateral del catálogo
│   │   ├── page.tsx                # /modelos
│   │   └── [slug]/
│   │       ├── page.tsx            # /modelos/mini, /modelos/escritorio… (ruta dinámica)
│   │       └── not-found.tsx       # 404 propio de un modelo que no existe
│   ├── reservas/page.tsx           # /reservas
│   └── api/                        # Route Handlers (la mini-API)
│       ├── modelos/route.ts        # GET /api/modelos[?max=]
│       ├── modelos/[slug]/route.ts # GET /api/modelos/:slug
│       └── reservas/route.ts       # GET y POST /api/reservas
├── components/
│   ├── Cabecera.tsx, TarjetaModelo.tsx, ClimaHoy.tsx   # Server Components
│   └── BotonTema.tsx, FormularioReserva.tsx            # Client Components ('use client')
└── lib/
    ├── modelos.ts      # Catálogo y stock
    ├── reservas.ts     # Validación (compartida cliente/servidor) y creación de reservas
    ├── almacen.ts      # Estado compartido en memoria (globalThis)
    └── clima.ts        # Fetch a Open-Meteo y cálculo del agua del botijo
tests/                  # Vitest + React Testing Library
```

## Cómo cumple cada criterio

### App Router
- **Layouts anidados**: `app/layout.tsx` envuelve toda la web (cabecera y pie) y `app/modelos/layout.tsx`
  añade el menú lateral solo dentro del catálogo. Al pasar de `/modelos` a `/modelos/patio`, el menú no
  se vuelve a montar.
- **Ruta dinámica** `app/modelos/[slug]/page.tsx`: una sola página para todos los modelos. Lee el `slug`
  con `await params` (en Next 15 y 16, `params` es una promesa) y genera su `<title>` con
  `generateMetadata`.

### Server vs Client
Todo es Server Component salvo lo que necesita el navegador:

| Componente | Tipo | Por qué |
|---|---|---|
| Páginas, `Cabecera`, `TarjetaModelo` | Servidor | Solo pintan datos: no envían JavaScript propio al navegador |
| `ClimaHoy` | Servidor (async) | Hace el `fetch` a Open-Meteo en el servidor |
| `BotonTema` | Cliente | Usa estado, `onClick`, `document` y `localStorage` |
| `FormularioReserva` | Cliente | Estado de lo que escribes, `onSubmit`, `fetch` desde el navegador y `router.refresh()` |
| `error.tsx` | Cliente | Next lo exige: recibe la función `reset` para reintentar |

La frontera está en el sitio justo. La ficha del modelo es de servidor y solo el formulario, dentro de
ella, es de cliente. En la cabecera pasa lo mismo: solo el botón de tema es de cliente.

### Route Handlers
| Método y ruta | Respuestas |
|---|---|
| `GET /api/modelos` | 200 con la lista · 400 si `?max=` no es un número positivo |
| `GET /api/modelos/[slug]` | 200 con el modelo · 404 si no existe |
| `GET /api/reservas` | 200 con las reservas |
| `POST /api/reservas` | **201** creada · **400** JSON inválido o datos incorrectos (con el error de cada campo) · **404** modelo inexistente · **409** reserva repetida o sin stock |
| Otros métodos (`PUT`, `DELETE`…) | 405, lo responde Next automáticamente |

La consume la propia app: `FormularioReserva` hace `fetch('/api/reservas', { method: 'POST' })`.

### Data fetching y errores
- **Fetch en el servidor**: `ClimaHoy` llama a Open-Meteo con `fetch(url, { next: { revalidate: 1800 } })`.
  La respuesta se reutiliza durante 30 minutos. Va dentro de `<Suspense>`, así la portada se pinta sin
  esperar al tiempo, y si la API falla (código de error o formato raro) muestra un aviso en vez de romper
  la página.
- **notFound**: la ficha llama a `notFound()` si el modelo no existe, y se ve
  `modelos/[slug]/not-found.tsx` con código 404. Las rutas que no existen usan `app/not-found.tsx`.
- **error.tsx**: recoge cualquier error inesperado de una página y ofrece «Reintentar».
- **Datos propios**: las páginas leen el catálogo con `await getModelos()` directamente en el servidor,
  sin pasar por la API (ver la Autopsia).

### Proyecto redondo
Continúa el producto y el sistema de diseño de la M5 (`@theme`, modo oscuro, contraste revisado). Reutiliza
la misma validación en el cliente y en el servidor. El dato del tiempo es real, y el cálculo del agua sigue la idea de un botijo:
cuanto más seco está el aire, más agua se evapora y más enfría.

### Tests (red de tests y puntos extra de la U7)
37 tests en 4 archivos, todos en verde con `npm test`:

- `reservas.test.ts`: validación con **casos límite** (1 y 5 unidades sí; 0, 6 y −3 no; decimales,
  texto y `null`; nombre solo con espacios; correos mal formados; entradas que no son objetos) y creación
  (descuenta stock, reserva duplicada, modelo inexistente, modelo agotado).
- `clima.test.ts`: el cálculo (aire seco enfría más de 10 °C, con 100 % de humedad no enfría, nunca da el
  agua más caliente que el aire, datos fuera de rango dan `null`) y el fetch con `fetch` simulado (respuesta
  correcta, error 503 y formato inesperado).
- `api.test.ts`: los **Route Handlers** llamados con un `Request` real, comprobando código de estado y
  cuerpo (201, 400 por JSON y por campos, 404, 409 y filtros).
- `FormularioReserva.test.tsx` (React Testing Library): **comportamiento**, como lo usaría una persona.
  Con el formulario vacío salen los errores y no se llama a la API. Con datos correctos se envía el JSON
  esperado y aparece la confirmación. Con un 409 se ve el mensaje del servidor, y sin conexión se avisa.

Para comprobar que los tests vigilan de verdad, se metieron dos fallos a propósito: permitir 6 unidades y
quitar `router.refresh()`. En los dos casos falló el test correspondiente.

## Uso de IA

Esta misión la hizo **un agente de código de IA**, como permite el enunciado. Yo lo dirigí y supervisé.

### Instrucciones que le di
- Le pasé una captura con el enunciado y la rúbrica de la Misión 6 y le pedí: *"Realiza esto como siempre
  siguiendo las instrucciones que te ponga"*. «Como siempre» es el mismo proceso de las misiones anteriores:
  - proyecto por fases y commits por fases;
  - README con cómo probarlo, cómo cumple cada criterio, uso de IA y autopsia;
  - comprobar que todo funciona antes de entregar.
- A mitad del trabajo le pedí: *"haz que el código y las funciones se entiendan porque las tendré que
  explicar en una defensa oral si me pregunta, busca la simpleza del código pero para que yo lo pueda
  entender cuando lo estudie"*. Por eso se reescribieron varias partes de forma más sencilla:
  - el formulario usa un `useState` por campo en vez de un objeto con un tipo unión;
  - la API responde con `if` en lugar de una tabla de respuestas;
  - el cálculo del agua usa una regla simple en vez de una fórmula física complicada;
  - y cada función lleva un comentario que explica qué hace.

### Dónde se equivocó y cómo se detectó
Todos estos errores los cometió el agente y los encontró él mismo en las comprobaciones que hizo antes de
entregar (compilar, pedir las rutas con `curl` mirando el código de estado y probar en un navegador
automático):

1. **Reservas que no aparecían en `/reservas` y stock que no bajaba.** Guardaba las reservas en una
   variable de módulo. En producción, Next empaqueta por separado las páginas y los Route Handlers, así que
   la API escribía en una copia y la página leía otra vacía. *Detección*: hacer un `POST` a `/api/reservas`
   (201) y luego pedir `/reservas` y la ficha, que seguían sin la reserva. *Arreglo*: estado compartido en
   `globalThis` (`lib/almacen.ts`).
2. **Un modelo inexistente devolvía 200 en vez de 404.** Había un `loading.tsx` en `/modelos`, y con él la
   página empieza a enviarse antes de llegar al `notFound()`, así que el código de estado ya era 200.
   *Detección*: pedir `/modelos/botijo-de-oro` con `curl` y mirar el código. *Arreglo*: quitar ese
   `loading.tsx`, innecesario porque los datos son instantáneos.
3. **Catálogo y portada con stock desactualizado.** El build los generaba como páginas estáticas, así que
   un modelo agotado seguía saliendo como disponible. *Detección*: la tabla de rutas del build marcaba
   `/modelos` como estática (○). *Arreglo*: `dynamic = 'force-dynamic'` en las páginas que muestran stock.
4. **`generateStaticParams` y `force-dynamic` a la vez en la ficha**, que se contradicen.
   *Detección*: revisando el código. *Arreglo*: quitar `generateStaticParams`.
5. **Una cabecera `Location` que apuntaba a `/api/reservas/:id`**, una ruta que no existe.
   *Detección*: revisando el código. *Arreglo*: quitarla.
6. **Un comentario copiado de la M5** que decía que las fuentes se cargaban en `index.html` (en Next no hay
   `index.html`). *Arreglo*: corregirlo para que apunte a `app/layout.tsx`.

### Mi supervisión
Darle el enunciado y las instrucciones de proceso, revisar el código y estas correcciones para poder
explicarlas en la defensa, y subir el proyecto a GitHub en commits por fases.

## Autopsia

1. **Las páginas leen los datos directamente, no a través de su propia API.** Un Server Component podría
   hacer `fetch('/api/modelos')`, pero eso es una petición HTTP del servidor a sí mismo: más lento y sin
   ninguna ventaja. Por eso las páginas llaman a `getModelos()`, y la API queda para quien está fuera del
   servidor, que es el formulario en el navegador.

2. **Almacén en memoria en lugar de una base de datos.** Una base de datos real obligaría a configurar un
   servicio externo y credenciales solo para una práctica. El coste es que las reservas se pierden al
   reiniciar el servidor, y en un despliegue serverless (como Vercel) cada instancia tendría su propia
   memoria. Está aislado en `lib/almacen.ts`, así que cambiarlo por una base de datos solo tocaría ese
   archivo.

3. **La misma validación en el cliente y en el servidor.** `validarReserva` es una función pura que usan el
   formulario (para avisar sin esperar a la red) y el Route Handler (porque nunca hay que fiarse de lo que
   llega del navegador). Se descartó validar solo en el cliente, porque cualquiera puede hacer un `POST` a la
   API sin pasar por el formulario. También se descartó validar solo en el servidor, porque cada error
   costaría una petición.

## Créditos

Producto y textos inventados con fines educativos. Datos del tiempo de [Open-Meteo](https://open-meteo.com).
Tipografías Bricolage Grotesque y Atkinson Hyperlegible de Google Fonts.
