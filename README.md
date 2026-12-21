<p align="center">
  <a href="https://second-hand-zeta-two.vercel.app"><img src="docs/readme/banner.svg" width="100%" alt="Second Hand. Lo que ya no usas, alguien lo está buscando. Donaciones e intercambios entre personas de Bogotá, sin dinero de por medio."></a>
</p>

<p align="center">
  <a href="https://second-hand-zeta-two.vercel.app"><img src="docs/readme/insignias/produccion.svg" height="20" alt="Sitio en vivo, en Vercel"></a>
  <a href="https://react.dev"><img src="docs/readme/insignias/react.svg" height="20" alt="React 18"></a>
  <a href="https://nodejs.org"><img src="docs/readme/insignias/node.svg" height="20" alt="Node.js 20.19 o superior"></a>
  <a href="https://expressjs.com"><img src="docs/readme/insignias/express.svg" height="20" alt="Express 5"></a>
  <a href="https://mongoosejs.com"><img src="docs/readme/insignias/mongodb.svg" height="20" alt="MongoDB con Mongoose 9"></a>
  <a href=".github/workflows/revision.yml"><img src="docs/readme/insignias/revision.svg" height="20" alt="Revisión en GitHub Actions"></a>
  <a href="LICENSE"><img src="docs/readme/insignias/licencia.svg" height="20" alt="Licencia: todos los derechos reservados"></a>
</p>

Second Hand es una aplicación web para donar e intercambiar artículos de segunda mano entre personas de Bogotá, como ropa, libros, tecnología o juegos. Quien tiene algo que ya no usa lo publica con fotos; quien lo necesita lo pide en donación o propone un intercambio, y el dueño decide. No se maneja dinero.

Está hecha con React y Vite en el frontend, y con Node.js, Express y MongoDB en la API. Todo se publica junto en Vercel: [second-hand-zeta-two.vercel.app](https://second-hand-zeta-two.vercel.app).

## Demo

<img src="docs/readme/demo.gif" width="100%" alt="Recorrido por Second Hand. Ana entra con su cuenta, busca «maquina de esc» sin tilde, revisa las dos fotos de una máquina de escribir Remington y la pide en donación con un mensaje. Camilo, el dueño, recibe la solicitud, confirma que la acepta y el artículo pasa a «En proceso». Al final, Ana ve el correo y el teléfono de Camilo para coordinar la entrega.">

<table>
  <tr>
    <td width="50%"><img src="docs/readme/publicar.png" alt="Publicar un artículo: formulario con título, categoría, estado, descripción y localidad, y cuatro fotos de camisetas de fútbol de un máximo de cinco, la primera marcada como portada."></td>
    <td width="50%"><img src="docs/readme/panel.png" alt="Panel de administración, sección Usuarios: buscador, filtros por estado y rol, campo para dar permisos de administrador por correo y una tabla de cuentas con botones para inactivar o reactivar."></td>
  </tr>
  <tr>
    <td align="center">Publicar con fotos</td>
    <td align="center">Panel de administración</td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/readme/movil.png" alt="Tres pantallas en el celular: Explorar con sus filtros, el detalle de un control de Xbox con sus fotos y las solicitudes recibidas con botones para aceptar o rechazar."></td>
  </tr>
  <tr>
    <td colspan="2" align="center">En el celular</td>
  </tr>
</table>

La demo se grabó con la aplicación en funcionamiento y los datos de ejemplo del repositorio. Las cuentas son de prueba; las fotos son de artículos reales.

## Qué hace

<img src="docs/readme/funciones.svg" width="100%" alt="Lo que se puede hacer. Explorar y buscar: encuentra con o sin tildes y filtra por categoría, estado y localidad. Publicar con fotos: de 1 a 5 imágenes JPG o PNG; eliges la portada y se reducen antes de subirlas. Donación o intercambio: pides el artículo sin pagar o propones a cambio uno tuyo que esté disponible. Responder solicitudes: el dueño acepta o rechaza, y puede deshacerlo antes de la entrega. Contacto protegido: el correo y el teléfono del dueño solo aparecen cuando acepta la solicitud. Recuperar la contraseña: un enlace por correo que vence en una hora y sirve una sola vez. Cuenta propia: perfil con foto, contacto y localidad; se puede dar de baja en cualquier momento. Administración: panel con cifras, control de cuentas y permisos, y categorías editables. El recorrido de un artículo: Disponible, En proceso y Entregado.">

No hay chat ni notificaciones: cuando el dueño acepta, las dos personas coordinan la entrega por fuera, con los datos de contacto.

## Tecnologías

<p>
  <img src="https://skillicons.dev/icons?i=react,vite,bootstrap,js,nodejs,express,mongodb,vercel,githubactions" alt="React, Vite, Bootstrap, JavaScript, Node.js, Express, MongoDB, Vercel y GitHub Actions">
</p>

| Capa | Qué usa |
| --- | --- |
| Interfaz | React 18, React Router 6 y Vite 5. Bootstrap 5 como base y estilos propios con variables de CSS. |
| Tipografía | Bricolage Grotesque en los títulos e Instrument Sans en el texto. |
| API | Node.js y Express 5, con rutas, controladores y servicios separados. 28 operaciones documentadas con Swagger. |
| Datos | MongoDB con Mongoose 9. |
| Cuentas | Sesión con JWT, contraseñas cifradas con bcrypt y dos roles: usuario y administrador. |
| Correo | Nodemailer, para recuperar la contraseña. |
| Despliegue | Vercel: la interfaz como sitio estático y la API como una sola función. |
| Pruebas | 16 pruebas de la API sobre un MongoDB temporal, con el ejecutor de pruebas de Node.js. |

## Instalación y uso

Hacen falta [Node.js](https://nodejs.org) 20.19 o superior y una base de MongoDB: puede ser [local](https://www.mongodb.com/try/download/community) o un clúster gratuito de [Atlas](https://cloud.mongodb.com).

```bash
git clone https://github.com/anca53100/Second-Hand.git
cd Second-Hand
npm --prefix backend ci
npm --prefix frontend ci
cp backend/.env.example backend/.env
```

En `backend/.env` se revisan dos valores:

- `MONGODB_URI`: ya trae la dirección de una base local. Para usar Atlas, pon ahí tu cadena de conexión.
- `JWT_SECRET`: cambia el texto de ejemplo por uno largo y aleatorio.

Lo demás puede quedar como está. El correo es opcional: sin configurarlo, el enlace para recuperar la contraseña aparece en la terminal. Cada variable está explicada en [Configuración](docs/TECNICO.md#configuración).

Carga los datos de ejemplo. **Este comando borra todo lo que haya en la base**, así que no lo uses con una que tenga datos reales:

```bash
npm --prefix backend run seed
```

Después, en dos terminales:

```bash
npm --prefix backend run dev    # API en http://localhost:3000/api
```

```bash
npm --prefix frontend run dev   # sitio en http://localhost:5173
```

Abre http://localhost:5173 y entra con una de las cuentas de ejemplo:

| Cuenta | Correo | Contraseña |
| --- | --- | --- |
| Usuaria | `ana@correo.com` | `Usuario12345` |
| Administrador | `admin@secondhand.com` | `Admin12345` |

Son las contraseñas de `backend/.env.example`. Si vas a publicar el proyecto, cámbialas antes de cargar los datos.

| Comando | Qué hace |
| --- | --- |
| `npm --prefix backend run dev` | Inicia la API y la reinicia con cada cambio. |
| `npm --prefix backend start` | Inicia la API sin recarga. |
| `npm --prefix backend test` | Corre las pruebas. La primera vez descarga un MongoDB temporal; no toca tu base. |
| `npm --prefix backend run seed` | Borra la base y carga los datos de ejemplo. |
| `npm --prefix backend run reset` | Borra la base y deja solo el administrador y cuatro categorías. |
| `npm --prefix frontend run dev` | Inicia el sitio en modo de desarrollo. |
| `npm --prefix frontend run build` | Compila el sitio en `frontend/dist/`. |
| `npm --prefix frontend run preview` | Sirve la versión compilada. |

## Estructura

```
backend/
  src/
    config/        variables de entorno y conexión a MongoDB
    routes/        rutas de la API, una por recurso
    controllers/   reciben la petición y responden
    services/      reglas de negocio y validaciones
    models/        esquemas de Mongoose
    middlewares/   sesión, roles, errores y registro de peticiones
    docs/          descripción de la API para Swagger
    data/          datos iniciales y de ejemplo
    scripts/       comandos seed y reset
    utils/         correo, fechas, textos y formato de las respuestas
  pruebas/         pruebas automáticas y peticiones de ejemplo (api.http)
frontend/
  public/          favicon y fotos de los artículos de ejemplo
  src/
    pages/         una página por ruta
    components/    componentes, agrupados por sección
    hooks/         estado y carga de datos
    services/      llamadas a la API
    context/       sesión
    data/          localidades y estados
    styles/        variables y estilos
    utils/         formato, validaciones e imágenes
api/index.js       entrada de la API en Vercel
vercel.json        compilación y rutas del despliegue
docs/              documentación técnica, licencias e imágenes de este README
.github/workflows/ revisión en GitHub Actions
```

## Documentación técnica

[docs/TECNICO.md](docs/TECNICO.md) explica la arquitectura, las cuentas, los estados de artículos y solicitudes, las operaciones de la API, la configuración, el despliegue en Vercel, las pruebas y lo que falta.

## Autores

- Victor Díaz · [victikordiaz.dev](https://victikordiaz.dev) · [github.com/victikor-diaz](https://github.com/victikor-diaz)
- Camila Gomez · [github.com/anca53100](https://github.com/anca53100)

## Licencia

Todos los derechos reservados. El código está publicado para leerlo como muestra de trabajo; copiarlo, modificarlo o usarlo requiere permiso escrito. El nombre Second Hand, el logo, las fotos y la identidad visual tampoco están licenciados. Ver [LICENSE](LICENSE).

Créditos de terceros:

- [Bricolage Grotesque](https://github.com/ateliertriay/bricolage), de The Bricolage Grotesque Project Authors, con licencia SIL OFL 1.1.
- [Instrument Sans](https://github.com/Instrument/instrument-sans), de The Instrument Sans Project Authors, con licencia SIL OFL 1.1.
- [Bootstrap](https://getbootstrap.com), de The Bootstrap Authors, con licencia MIT.
- Iconos de [Lucide](https://lucide.dev), con licencia ISC; los que vienen de Feather, con licencia MIT.
- Logos de las insignias de [Simple Icons](https://simpleicons.org), con licencia CC0.
