import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server-core';

// Base temporal en memoria. Se define antes de cargar la app para que nunca se use la del archivo .env.
const mongo = await MongoMemoryServer.create();
Object.assign(process.env, {
  MONGODB_URI: mongo.getUri(),
  MONGODB_DB: 'pruebas',
  JWT_SECRET: 'clave-solo-para-pruebas',
  JWT_EXPIRES_IN: '1h',
  CORS_ORIGIN: 'http://localhost:5173',
  DNS_SERVERS: '',
  SMTP_HOST: '',
  SMTP_USER: '',
  SMTP_PASS: '',
});
delete process.env.VERCEL;

const { default: app } = await import('../src/app.js');
const { connectDB, disconnectDB } = await import('../src/config/db.js');
const { seedDatabase } = await import('../src/data/seed.js');
const { openapi } = await import('../src/docs/openapi.js');

const ADMIN = { email: 'admin@secondhand.com', password: 'ClaveAdmin1' };
const CLAVE = 'ClaveUsuario1';
const ANA = { email: 'ana@correo.com', password: CLAVE };
const CAMILO = { email: 'camilo.rojas@correo.com', password: CLAVE };
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

let server;
let base;

async function api(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(body && { 'Content-Type': 'application/json' }), ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, data: text ? JSON.parse(text) : null };
}

async function login(credentials) {
  const { status, data } = await api('POST', '/auth/login', { body: credentials });
  assert.equal(status, 200, data?.message);
  return data.token;
}

before(async () => {
  await connectDB();
  server = app.listen(0);
  await new Promise((resolve) => { server.once('listening', resolve); });
  base = `http://localhost:${server.address().port}/api`;
});

beforeEach(() => seedDatabase({ adminPassword: ADMIN.password, userPassword: CLAVE }));

after(async () => {
  server?.closeAllConnections();
  server?.close();
  await disconnectDB();
  await mongo.stop();
});

describe('Cuentas', () => {
  it('registra, inicia sesión y no devuelve la contraseña', async () => {
    const nueva = { name: 'Juan Pérez', email: 'Juan@Correo.com', phone: '300 123 4567', location: 'Suba', password: 'Secreta123' };
    const alta = await api('POST', '/auth/register', { body: nueva });
    assert.equal(alta.status, 201);
    assert.equal(alta.data.user.email, 'juan@correo.com');
    assert.equal('password' in alta.data.user, false);

    const token = await login({ email: nueva.email, password: nueva.password });
    const yo = await api('GET', '/users/me', { token });
    assert.equal(yo.data.name, 'Juan Pérez');
    assert.equal((await api('POST', '/auth/register', { body: nueva })).status, 409);
  });

  it('señala cada campo con error', async () => {
    const { status, data } = await api('POST', '/auth/register', {
      body: { name: '', email: 'no-es-correo', phone: '123', location: 'Marte', password: '123' },
    });
    assert.equal(status, 400);
    assert.deepEqual(Object.keys(data.errors).sort(), ['email', 'location', 'name', 'password', 'phone']);
  });

  it('rechaza claves equivocadas, cuentas inactivas y peticiones sin sesión', async () => {
    assert.equal((await api('POST', '/auth/login', { body: { ...ANA, password: 'otra' } })).status, 401);
    assert.equal((await api('POST', '/auth/login', { body: { email: 'sara@correo.com', password: CLAVE } })).status, 403);
    assert.equal((await api('GET', '/users/me')).status, 401);
  });

  it('cambia la contraseña con el enlace y cierra la sesión anterior', async (t) => {
    const anterior = await login(ANA);
    const log = t.mock.method(console, 'log', () => {});
    const pedido = await api('POST', '/auth/forgot-password', { body: { email: ANA.email } });
    const salida = log.mock.calls.map((c) => c.arguments.join(' ')).join('\n');
    log.mock.restore();
    assert.equal(pedido.data.sent, false);
    const token = salida.match(/restablecer-contrasena\/([a-f0-9]{64})/)[1];

    // El token guarda segundos enteros: se espera al siguiente para que la sesión quede atrás.
    await new Promise((resolve) => { setTimeout(resolve, 1100); });
    const password = 'NuevaClave9';
    assert.equal((await api('POST', '/auth/reset-password', { body: { token, password } })).status, 200);
    assert.equal((await api('GET', '/users/me', { token: anterior })).status, 401);
    assert.equal((await api('POST', '/auth/reset-password', { body: { token, password } })).status, 400);
    await login({ email: ANA.email, password });
  });

  it('da de baja la cuenta y oculta sus artículos', async () => {
    const token = await login(CAMILO);
    const baja = (password) => api('PATCH', '/users/me/status', { token, body: { status: 'Inactivo', password } });
    assert.equal((await baja('equivocada')).status, 400);
    assert.equal((await baja(CLAVE)).status, 204);
    assert.equal((await api('POST', '/auth/login', { body: CAMILO })).status, 403);
    assert.equal((await api('GET', '/items/3')).status, 404);
  });
});

describe('Artículos', () => {
  it('busca sin tildes, filtra y pagina', async () => {
    const busqueda = await api('GET', '/items?q=MAQUINA');
    assert.equal(busqueda.data.length, 1);
    assert.equal(busqueda.data[0].title, 'Máquina de escribir Remington');

    const pagina = await api('GET', '/items?limit=2&page=2');
    assert.equal(pagina.data.length, 2);
    assert.equal(pagina.headers.get('x-total-count'), '6');

    const ropa = await api('GET', '/items?category=Ropa&condition=Como%20nuevo');
    assert.ok(ropa.data.length > 0);
    assert.ok(ropa.data.every((i) => i.category === 'Ropa' && i.condition === 'Como nuevo'));
    assert.equal((await api('GET', '/items?sort=precio')).status, 400);
  });

  it('publica con 1 a 5 fotos JPG o PNG', async () => {
    const token = await login(ANA);
    const articulo = {
      title: 'Diccionario inglés-español', category: 'Libros', condition: 'Como nuevo',
      description: 'Diccionario de bolsillo, casi sin uso.', location: 'Chapinero', photos: [PNG],
    };
    const alta = await api('POST', '/items', { token, body: articulo });
    assert.equal(alta.status, 201);
    assert.equal(alta.data.status, 'Disponible');

    const conFotos = (photos) => api('POST', '/items', { token, body: { ...articulo, photos } });
    assert.ok((await conFotos([])).data.errors.photos);
    assert.ok((await conFotos(['data:image/gif;base64,R0lGOD'])).data.errors.photos);
    assert.ok((await conFotos(Array.from({ length: 6 }, (_, i) => `data:image/png;base64,AAA${i}`))).data.errors.photos);
  });

  it('solo el dueño edita, y lo entregado no se toca', async () => {
    const token = await login(ANA);
    assert.equal((await api('PUT', '/items/1', { token, body: { title: 'No es mío' } })).status, 403);
    assert.equal((await api('PUT', '/items/m3', { token, body: { title: 'Ya se entregó' } })).status, 409);
  });

  it('lo inactivo solo lo ven el dueño y el administrador', async () => {
    assert.equal((await api('GET', '/items/m2')).status, 404);
    assert.equal((await api('GET', '/items/m2', { token: await login(ANA) })).status, 200);
    assert.equal((await api('GET', '/items/m2', { token: await login(ADMIN) })).status, 200);
  });
});

describe('Solicitudes', () => {
  const pedir = (token, itemId = '3') => api('POST', '/requests', {
    token, body: { itemId, type: 'Donación', message: 'Me serviría mucho, la cuidaría bien.' },
  });
  const cambiar = (token, id, status) => api('PATCH', `/requests/${id}`, { token, body: { status } });
  const estado = async (id) => (await api('GET', `/items/${id}`)).data.status;

  it('muestra el contacto solo después de aceptar y termina en entregado', async () => {
    const [ana, camilo] = [await login(ANA), await login(CAMILO)];
    const { status, data: solicitud } = await pedir(ana);
    assert.equal(status, 201);
    assert.equal('contact' in solicitud, false);
    assert.equal((await pedir(ana)).status, 409);

    assert.equal((await cambiar(camilo, solicitud.id, 'Aceptada')).status, 200);
    assert.equal(await estado('3'), 'En proceso');
    const aceptada = await api('GET', `/requests/${solicitud.id}`, { token: ana });
    assert.equal(aceptada.data.contact.email, CAMILO.email);

    assert.equal((await cambiar(camilo, solicitud.id, 'Entregada')).status, 200);
    assert.equal(await estado('3'), 'Entregado');
    assert.equal((await cambiar(camilo, solicitud.id, 'Pendiente')).status, 409);
  });

  it('acepta una sola solicitud por artículo y rechaza las demás al entregar', async () => {
    const camilo = await login(CAMILO);
    const [una, otra] = await Promise.all([ANA, { email: 'miguel@correo.com', password: CLAVE }]
      .map(async (c) => (await pedir(await login(c))).data.id));
    const respuestas = await Promise.all([cambiar(camilo, una, 'Aceptada'), cambiar(camilo, otra, 'Aceptada')]);
    assert.deepEqual(respuestas.map((r) => r.status).sort(), [200, 409]);

    const aceptada = respuestas[0].status === 200 ? una : otra;
    await cambiar(camilo, aceptada, 'Entregada');
    const recibidas = await api('GET', '/requests/received', { token: camilo });
    const estados = Object.fromEntries(recibidas.data.map((r) => [r.id, r.status]));
    assert.equal(estados[aceptada], 'Entregada');
    assert.equal(estados[aceptada === una ? otra : una], 'Rechazada');
  });

  it('cancelar devuelve el artículo, y quien pide no puede aceptar', async () => {
    const [ana, camilo] = [await login(ANA), await login(CAMILO)];
    const { data } = await pedir(ana);
    assert.equal((await cambiar(ana, data.id, 'Aceptada')).status, 403);
    await cambiar(camilo, data.id, 'Aceptada');
    assert.equal((await cambiar(ana, data.id, 'Cancelada')).status, 200);
    assert.equal(await estado('3'), 'Disponible');
  });

  it('no deja pedir un artículo propio ni ofrecer uno ajeno', async () => {
    const token = await login(ANA);
    assert.equal((await pedir(token, 'm1')).status, 400);
    const ajeno = await api('POST', '/requests', {
      token, body: { itemId: '2', type: 'Intercambio', offeredItemId: '3', message: 'Te ofrezco algo que no es mío.' },
    });
    assert.ok(ajeno.data.errors.offeredItemId);
  });
});

describe('Administración', () => {
  it('cierra las rutas del panel a los demás usuarios', async () => {
    const token = await login(ANA);
    for (const [method, path] of [['GET', '/users'], ['GET', '/admin/stats'], ['POST', '/categories'], ['PATCH', '/users/u1/role']]) {
      assert.equal((await api(method, path, { token, body: method === 'GET' ? undefined : {} })).status, 403, `${method} ${path}`);
    }
  });

  it('administra categorías, cuentas y roles, y protege la cuenta principal', async () => {
    const token = await login(ADMIN);
    assert.equal((await api('POST', '/categories', { token, body: { name: 'Electrónica' } })).status, 201);
    assert.equal((await api('POST', '/categories', { token, body: { name: 'LIBROS' } })).status, 409);
    assert.equal((await api('PATCH', '/users/u1/role', { token, body: { role: 'admin' } })).data.role, 'admin');

    const otro = await login({ email: 'laura@correo.com', password: CLAVE });
    assert.equal((await api('PATCH', '/users/a1/status', { token: otro, body: { status: 'Inactivo' } })).status, 403);
    assert.equal((await api('GET', '/admin/stats', { token })).data.activeCategories, 5);
  });
});

describe('Documentación', () => {
  it('Swagger describe cada ruta de la API', async () => {
    const { data } = await api('GET', '/docs.json');
    assert.deepEqual(Object.keys(data.paths), Object.keys(openapi.paths));
    for (const [path, methods] of Object.entries(data.paths)) {
      for (const method of Object.keys(methods)) {
        const { data: body } = await api(method.toUpperCase(), path.replace('{id}', 'x'));
        assert.doesNotMatch(body?.message ?? '', /^No existe la ruta/, `${method} ${path}`);
      }
    }
  });
});
