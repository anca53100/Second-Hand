# Second Hand: documentación técnica

Detalle de cómo funciona la aplicación por dentro. La presentación del proyecto está en el [README](../README.md).

- [Arquitectura](#arquitectura)
- [Cuentas y sesión](#cuentas-y-sesión)
- [Artículos](#artículos)
- [Solicitudes](#solicitudes)
- [Administración](#administración)
- [API](#api)
- [Qué se guarda en MongoDB](#qué-se-guarda-en-mongodb)
- [Configuración](#configuración)
- [Datos de ejemplo](#datos-de-ejemplo)
- [Publicar en Vercel](#publicar-en-vercel)
- [Pruebas y revisión](#pruebas-y-revisión)
- [Pendientes y límites](#pendientes-y-límites)

## Arquitectura

```
React (Vite)  →  /api  →  rutas  →  controladores  →  servicios  →  modelos de Mongoose  →  MongoDB
```

- **Rutas** (`backend/src/routes/`): dicen qué dirección existe y quién puede usarla.
- **Controladores**: leen la petición, llaman al servicio y responden.
- **Servicios**: tienen las validaciones y las reglas de negocio.
- **Modelos**: definen los campos, los índices y las relaciones.
- **Serializadores** (`backend/src/utils/serializers.js`): arman cada respuesta campo por campo. Así la contraseña o el contacto no salen por accidente.

Los errores responden siempre con un JSON: `message` trae un texto que la interfaz puede mostrar y `errors`, cuando hay, el mensaje de cada campo.

En el frontend, cada página usa un hook que carga los datos por medio de `services/`. `services/api.js` agrega el token a cada petición y cierra la sesión si la API responde que ya no sirve. Las fechas se calculan en hora de Bogotá.

## Cuentas y sesión

- El registro pide nombre, correo, teléfono de 10 dígitos, localidad y una contraseña de 8 caracteres o más.
- Las contraseñas se guardan cifradas con bcrypt. El cifrado ocurre en el modelo, antes de guardar.
- Al entrar, la API entrega un JWT que dura un día (`JWT_EXPIRES_IN`). El navegador lo guarda en `localStorage`.
- En cada petición se vuelve a leer la cuenta. Si está inactiva, o si la contraseña cambió después de crear el token, la sesión no vale.
- Explorar y el detalle de un artículo piden sesión en el sitio, aunque la API los entrega sin ella.

**Recuperar la contraseña.** La API envía un enlace por correo que vence en 60 minutos y sirve una sola vez. En la base solo se guarda el hash del código. Hay que esperar 60 segundos para pedir otro enlace. La cuenta principal (`admin@secondhand.com`) no se recupera por este medio.

**Dar de baja la cuenta.** Pide la contraseña y deja la cuenta inactiva: no se puede volver a entrar y sus artículos dejan de mostrarse. No borra los datos. Solo un administrador puede reactivarla.

## Artículos

Cada artículo tiene título, categoría, estado de uso (Como nuevo, Usado o Desgastado), descripción, una de las 20 localidades de Bogotá y de 1 a 5 fotos.

| Estado | Cuándo pasa | Sale en Explorar | Recibe solicitudes |
| --- | --- | --- | --- |
| Disponible | Al publicarlo, o cuando una aceptación se deshace o se cancela. | Sí | Sí, de varias personas a la vez |
| En proceso | El dueño acepta una solicitud. | No | No |
| Entregado | El dueño marca la entrega. | No | No, y ya no se edita |
| Inactivo | El dueño lo oculta. | No | No |

Recibir una solicitud no cambia el artículo. Los que están En proceso o Entregados se pueden abrir con su enlace. Los inactivos, y los de cuentas inactivas, solo los ven su dueño y los administradores. Nada se borra de la base.

**Búsqueda.** El modelo guarda una copia del título y la descripción sin tildes ni mayúsculas; por eso «calculo» encuentra «Cálculo».

**Fotos.** El navegador reduce cada foto a 1000 px por lado y la convierte en JPG antes de enviarla. La API solo acepta JPG o PNG, de hasta 5 MB cada una. Se guardan dentro del artículo, en base64. Las listas entregan solo la portada y el detalle las trae todas.

## Solicitudes

Una solicitud es de donación o de intercambio. En un intercambio se ofrece un artículo propio que esté disponible. El mensaje lleva 10 caracteres o más, y no se puede tener dos solicitudes pendientes por el mismo artículo.

| Quién | Cambio | Qué pasa con el artículo |
| --- | --- | --- |
| Dueño | Pendiente → Aceptada | Disponible → En proceso |
| Dueño | Pendiente → Rechazada | No cambia |
| Dueño | Aceptada → Pendiente (deshacer) | En proceso → Disponible |
| Dueño | Rechazada → Pendiente (deshacer) | No cambia |
| Dueño | Aceptada → Cancelada | En proceso → Disponible |
| Dueño | Aceptada → Entregada | En proceso → Entregado; las demás pendientes pasan a Rechazada |
| Quien pidió | Pendiente o Aceptada → Cancelada | Vuelve a Disponible si estaba aceptada |

- Entregada y Cancelada son finales. `cancelledBy` dice quién canceló.
- Al aceptar, primero se reserva el artículo con una sola operación condicionada a que siga Disponible. Así no se aceptan dos solicitudes a la vez.
- El correo, el teléfono y el Instagram del dueño solo van en la respuesta cuando la solicitud está Aceptada o Entregada.
- El dueño puede quitar de su lista las rechazadas y canceladas. Quien las envió las sigue viendo.
- En el sitio, aceptar, marcar la entrega y cancelarla piden confirmación.
- En un intercambio, el artículo ofrecido no cambia de estado: su dueño lo oculta por su cuenta.

## Administración

Las cuentas con rol de administrador ven un panel con las cuentas activas, los artículos publicados, las solicitudes de los últimos siete días y las categorías activas. También pueden:

- Inactivar o reactivar cuentas, y dar o quitar permisos de administrador.
- Crear, renombrar, activar e inactivar categorías. Una categoría inactiva no se puede elegir al publicar.

Nadie puede cambiar su propio estado o rol desde el panel, y la cuenta principal no se puede inactivar ni perder sus permisos. La API repite estas comprobaciones; no dependen de la interfaz.

## API

Con la API encendida, la documentación interactiva está en http://localhost:3000/api/docs y el archivo de OpenAPI en `/api/docs.json`. En el sitio publicado está en [/api/docs](https://second-hand-zeta-two.vercel.app/api/docs/). Son 28 operaciones en 21 rutas.

Las que piden sesión llevan el encabezado `Authorization: Bearer <token>`.

| Método | Ruta | Qué hace | Acceso |
| --- | --- | --- | --- |
| GET | `/health` | Estado de la API y de la base | Público |
| POST | `/auth/register` | Crea una cuenta | Público |
| POST | `/auth/login` | Inicia sesión y entrega el token | Público |
| POST | `/auth/forgot-password` | Envía el enlace de recuperación | Público |
| POST | `/auth/reset-password` | Guarda la contraseña nueva | Público |
| GET | `/users/me` | Perfil propio | Sesión |
| PUT | `/users/me` | Edita el perfil | Sesión |
| PATCH | `/users/me/status` | Da de baja la cuenta propia | Sesión |
| GET | `/users` | Lista las cuentas; `?email=` busca una | Admin |
| PATCH | `/users/:id/status` | Activa o inactiva una cuenta | Admin |
| PATCH | `/users/:id/role` | Da o quita permisos de administrador | Admin |
| GET | `/items` | Lista, filtra, ordena y pagina | Público |
| GET | `/items/mine` | Artículos propios | Sesión |
| GET | `/items/:id` | Detalle de un artículo | Público |
| POST | `/items` | Publica un artículo | Sesión |
| PUT | `/items/:id` | Edita un artículo propio | Sesión |
| PATCH | `/items/:id/status` | Muestra u oculta un artículo propio | Sesión |
| GET | `/requests` | Solicitudes enviadas | Sesión |
| POST | `/requests` | Pide un artículo | Sesión |
| GET | `/requests/received` | Solicitudes recibidas | Sesión |
| GET | `/requests/:id` | Detalle de una solicitud enviada | Sesión |
| PATCH | `/requests/:id` | Cambia su estado | Sesión |
| DELETE | `/requests/:id` | Quita de la lista una recibida, rechazada o cancelada | Sesión |
| GET | `/categories` | Lista las categorías | Público |
| POST | `/categories` | Crea una categoría | Admin |
| PUT | `/categories/:id` | Cambia su nombre | Admin |
| PATCH | `/categories/:id/status` | La activa o inactiva | Admin |
| GET | `/admin/stats` | Cifras del panel | Admin |

`GET /items` acepta `q`, `category`, `condition`, `location`, `sort` (`recent`, `oldest` o `title`), `limit` (hasta 100) y `page`. El total va en el encabezado `X-Total-Count`.

## Qué se guarda en MongoDB

| Colección | Qué tiene |
| --- | --- |
| `users` | Datos de la cuenta, contraseña cifrada, foto de perfil (hasta 1 MB), rol, estado y el hash del enlace de recuperación. |
| `categories` | Nombre, estado y una copia normalizada del nombre, única, para evitar repetidas como «Libros» y «LIBROS». |
| `items` | Datos del artículo, sus fotos, estado, dueño y el texto de búsqueda. |
| `requests` | Artículo, quién pide, dueño, tipo, artículo ofrecido, mensaje, estado y quién canceló. |

## Configuración

La API lee `backend/.env`. Se crea copiando `backend/.env.example`, que no trae valores reales. Git ignora los archivos `.env`; no los subas.

| Variable | Obligatoria | Si falta | Para qué |
| --- | --- | --- | --- |
| `MONGODB_URI` | Sí | La API no arranca | Dirección de la base |
| `JWT_SECRET` | Sí | La API no arranca | Firma de las sesiones |
| `MONGODB_DB` | No | `secondhand` | Nombre de la base |
| `JWT_EXPIRES_IN` | No | `1d` | Duración de la sesión |
| `PORT` | No | `3000` | Puerto de la API |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Sitios que pueden llamar a la API, separados por coma |
| `APP_URL` | No | El dominio de Vercel o `CORS_ORIGIN` | Dirección del sitio en los correos |
| `SMTP_HOST`, `SMTP_PORT` | No | Sin correo; `465` | Servidor de correo |
| `SMTP_USER`, `SMTP_PASS` | No | Sin correo | Cuenta que envía |
| `MAIL_FROM` | No | `Second Hand <SMTP_USER>` | Remitente |
| `DNS_SERVERS` | No | El DNS del equipo | Solo si aparece `querySrv ECONNREFUSED` |
| `SEED_ADMIN_PASSWORD` | No | `Admin12345` | Contraseña del administrador que se crea |
| `SEED_USER_PASSWORD` | No | `Usuario12345` | Contraseña de las cuentas de ejemplo |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

El frontend no necesita configuración. `VITE_API_URL`, en `frontend/.env`, sirve si la API está en otra dirección. Todo lo que empieza por `VITE_` queda visible en el navegador: no pongas secretos ahí.

### MongoDB Atlas

1. Crea un clúster gratuito en [cloud.mongodb.com](https://cloud.mongodb.com).
2. En **Database Access**, crea un usuario con contraseña.
3. En **Network Access**, agrega tu IP.
4. En **Connect > Drivers**, copia la cadena, reemplaza la contraseña y ponla en `MONGODB_URI`.

### Correo con Gmail

1. Activa la verificación en dos pasos de la cuenta que va a enviar.
2. Crea una contraseña de aplicación en [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
3. Pon la cuenta en `SMTP_USER` y esa contraseña en `SMTP_PASS`, y reinicia la API.

Sin correo configurado, el enlace se imprime en la terminal de la API. En Vercel, en cambio, la petición responde con un error 503.

## Datos de ejemplo

`npm --prefix backend run seed` borra la base y carga 15 cuentas, 5 categorías, 23 artículos y 6 solicitudes. Los artículos usan ilustraciones propias, guardadas en `frontend/public/images/items/`.

`npm --prefix backend run reset` borra la base y deja el administrador y cuatro categorías: Libros, Útiles escolares, Ropa y Muebles. Lo mismo se crea solo cuando la API arranca en tu equipo con una base vacía.

**Los dos comandos borran todo.** Antes de usarlos, revisa a qué base apunta `MONGODB_URI`.

## Publicar en Vercel

El sitio y la API van en un solo proyecto. `vercel.json` instala las dos carpetas, compila el frontend y manda `/api/*` a `api/index.js`, que carga la misma aplicación de Express.

1. Importa el repositorio en Vercel, con la raíz como carpeta del proyecto.
2. Agrega las variables `MONGODB_URI`, `MONGODB_DB` y `JWT_SECRET`. Para el correo, también `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS`. `CORS_ORIGIN` y `VITE_API_URL` no hacen falta.
3. En Atlas, permite el acceso desde cualquier IP (`0.0.0.0/0`), porque Vercel no tiene una fija. La base queda protegida por su usuario y su contraseña, así que usa una larga.
4. Publica.

En Vercel no se crean los datos iniciales. Si la base es nueva, arranca la API una vez en tu equipo con esa `MONGODB_URI` y con una `SEED_ADMIN_PASSWORD` segura.

Vercel acepta hasta 4,5 MB por petición; por eso las fotos se reducen antes de enviarlas.

## Pruebas y revisión

```bash
npm --prefix backend test
```

Son 16 pruebas en `backend/pruebas/api.test.js`. Levantan la API contra un MongoDB temporal y cargan los datos de ejemplo antes de cada una; nunca usan la base de `backend/.env`. Cubren cuentas y recuperación, búsqueda y publicación, el recorrido de una solicitud, los permisos del panel y que Swagger describa todas las rutas.

`backend/pruebas/api.http` trae peticiones para probar la API a mano con la extensión REST Client de Visual Studio Code.

`.github/workflows/revision.yml` corre las pruebas de la API y compila el frontend en cada push a `main` y en cada pull request, con permisos solo de lectura.

## Pendientes y límites

- **Avisos:** no hay notificaciones ni chat. El texto de una solicitud pendiente todavía dice «Recibirás una notificación cuando haya novedad»; hoy hay que entrar a revisar.
- **Pruebas del frontend:** no hay. La revisión automática solo comprueba que compile.
- **Fotos en la base:** guardarlas en base64 es simple, pero hace crecer la base. Con más uso convendría un servicio de archivos.
- **Explorar:** el sitio descarga todos los artículos disponibles y los filtra en el navegador, de 9 en 9. La API ya pagina; falta usarla desde ahí.
- **Recuperar la contraseña:** la API dice cuando un correo no está registrado. Es más claro para quien se equivoca, pero permite averiguar qué correos tienen cuenta.
- **Intentos de acceso:** no hay un límite de intentos al iniciar sesión.
- **Dependencias:** Vite 5 y React Router 6 tienen avisos de seguridad que solo se corrigen pasando a versiones mayores.
