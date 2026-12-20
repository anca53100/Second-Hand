import { Category, Item, models, Request, User } from '../models/index.js';

const DAY = 24 * 60 * 60 * 1000;
// Fecha en hora de Bogotá.
const bogota = (date, time = '12:00') => new Date(`${date}T${time}:00-05:00`);

// Carga los datos de prueba. Antes borra todo lo que haya en la base.
export async function seedDatabase({ adminPassword, userPassword, now = Date.now() }) {
  const daysAgo = (d) => new Date(now - d * DAY);
  await Promise.all(models.map((Model) => Model.deleteMany({})));

  const categoryRows = [
    ['c1', 'Tecnología', 'Activa'],
    ['c2', 'Ropa', 'Activa'],
    ['c3', 'Juegos', 'Activa'],
    ['c4', 'Libros', 'Activa'],
    ['c5', 'Instrumentos musicales', 'Inactiva'],
  ];
  await Category.create(categoryRows.map(([id, name, status]) => ({ _id: id, name, status, createdAt: bogota('2026-06-01') })));
  const categoryIds = Object.fromEntries(categoryRows.map(([id, name]) => [name, id]));
  const categoryId = (name) => categoryIds[name];

  await User.create({
    _id: 'a1',
    name: 'Administrador',
    email: 'admin@secondhand.com',
    password: adminPassword,
    role: 'admin',
    createdAt: bogota('2026-06-01'),
  });

  await User.create({
    _id: 'u0',
    name: 'Ana Camila Gómez',
    email: 'ana@correo.com',
    password: userPassword,
    phone: '300 000 0000',
    location: 'Chapinero',
    createdAt: bogota('2026-07-01'),
  });

  const communityRows = [
    ['u1', 'Laura Pérez', 'laura@correo.com', 'Suba', 'Activo', '2026-09-05'],
    ['u2', 'Miguel Torres', 'miguel@correo.com', 'Kennedy', 'Activo', '2026-09-04'],
    ['u3', 'Sara Mora', 'sara@correo.com', 'Usaquén', 'Inactivo', '2026-09-03'],
    ['u4', 'Andrés Gil', 'andres@correo.com', 'Chapinero', 'Activo', '2026-09-02'],
    ['u5', 'Daniela León', 'daniela@correo.com', 'Santa Fe', 'Activo', '2026-03-01'],
    ['u6', 'Camilo Ruiz', 'camilo@correo.com', 'Teusaquillo', 'Activo', '2026-09-01'],
    ['u7', 'Valentina Cruz', 'valentina@correo.com', 'Bosa', 'Inactivo', '2026-05-10'],
    ['u8', 'Diana Herrera', 'diana@correo.com', 'Fontibón', 'Activo', '2026-08-31'],
    ['u9', 'Felipe Ríos', 'felipe@correo.com', 'Engativá', 'Activo', '2026-08-29'],
  ];
  const ownerRows = [
    ['o1', 'Víctor Díaz', 'victor@correo.com', 'Chapinero', 'Activo', '2026-06-15'],
    ['o2', 'Laura Mejía', 'laura.mejia@correo.com', 'Suba', 'Activo', '2026-06-15'],
    ['o3', 'Camilo Rojas', 'camilo.rojas@correo.com', 'Teusaquillo', 'Activo', '2026-06-15'],
    ['o4', 'Natalia Pardo', 'natalia@correo.com', 'Usaquén', 'Activo', '2026-06-15'],
  ];
  const extras = { u5: { phone: '310 555 1234', instagram: '@danielaleon' } };
  await Promise.all([...communityRows, ...ownerRows].map(([id, name, email, location, status, date], i) => User.create({
    _id: id,
    name,
    email,
    password: userPassword,
    phone: `320 555 00${String(i + 1).padStart(2, '0')}`,
    location,
    status,
    createdAt: bogota(date),
    ...extras[id],
  })));

  const itemRows = [
    ['1', 'Control inalámbrico de Xbox', 'Tecnología', 'Como nuevo', 'Chapinero', 1, 'o1', ['control', 'control-2'],
      ['Control inalámbrico de Xbox en color blanco. Todos los botones y las palancas responden bien.',
        'Lo entrego porque ya no tengo la consola. Funciona también en un computador con Bluetooth.']],
    ['2', 'Ajedrez temático', 'Juegos', 'Como nuevo', 'Chapinero', 2, 'u4', ['ajedrez', 'ajedrez-2'],
      ['Ajedrez con piezas de indígenas y españoles pintadas a mano. Está completo y el tablero es la caja.']],
    ['3', 'Máquina de escribir Remington', 'Tecnología', 'Desgastado', 'Suba', 2, 'o3', ['maquina', 'maquina-2'],
      ['Máquina de escribir Remington Performer. Le hace falta cambiar la cinta y tiene marcas de uso.']],
    ['4', 'Camiseta de Santa Fe', 'Ropa', 'Como nuevo', 'Teusaquillo', 3, 'u6', ['camiseta-santa-fe', 'camisetas'],
      ['Camiseta conmemorativa de los 10 años de la Copa Sudamericana. Sin estampado en la espalda.']],
    ['5', 'Amplificador para guitarra y bajo', 'Tecnología', 'Usado', 'Rafael Uribe Uribe', 4, 'o1', ['amplificador', 'amplificador-2'],
      ['Amplificador pequeño para guitarra eléctrica y bajo, con entrada de audífonos.']],
    ['6', 'Camiseta de Real Cartagena', 'Ropa', 'Como nuevo', 'Santa Fe', 5, 'u5', ['camiseta-cartagena', 'camisetas'],
      ['Camiseta de Real Cartagena, temporada 2025. La usé un par de veces.']],
  ];
  const photoPaths = (names) => names.map((name) => `/images/items/${name}.jpg`);

  await Item.create(itemRows.map(([id, title, category, condition, location, days, ownerId, photos, description]) => ({
    _id: id,
    title,
    categoryId: categoryId(category),
    condition,
    location,
    description,
    images: photoPaths(photos),
    status: id === '6' ? 'En proceso' : 'Disponible',
    ownerId,
    createdAt: daysAgo(days),
  })));

  // Las publicaciones de Ana, una por cada estado que ve su dueña.
  const myRows = [
    ['m1', 'Camiseta de Colombia, 100 años', 'Como nuevo', '2026-09-02', 'Disponible', 'Ropa', ['camiseta-colombia', 'camisetas']],
    ['m2', 'Lote de tres camisetas de fútbol', 'Como nuevo', '2026-08-28', 'Inactivo', 'Ropa', ['camisetas']],
    ['m3', 'Amplificador para guitarra', 'Usado', '2026-08-19', 'Entregado', 'Tecnología', ['amplificador-2']],
  ];
  await Item.create(myRows.map(([id, title, condition, date, status, category, photos]) => ({
    _id: id,
    title,
    categoryId: categoryId(category),
    condition,
    location: 'Chapinero',
    description: ['Artículo en buen estado, listo para entregar a quien lo necesite.'],
    images: photoPaths(photos),
    status,
    ownerId: 'u0',
    createdAt: bogota(date),
  })));

  const requests = [];

  requests.push({
    _id: '1',
    itemId: '4',
    requesterId: 'u0',
    ownerId: 'u6',
    type: 'Donación',
    message: 'Hola, soy hincha de Santa Fe y la usaría para ir al estadio.',
    createdAt: daysAgo(1),
  });
  requests.push({
    _id: '2',
    itemId: '6',
    requesterId: 'u0',
    ownerId: 'u5',
    type: 'Intercambio',
    offeredItemId: 'm1',
    offeredTitle: 'Camiseta de Colombia, 100 años',
    message: 'Te puedo dar mi camiseta de Colombia, está como nueva.',
    status: 'Aceptada',
    acceptedAt: daysAgo(2),
    createdAt: daysAgo(4),
  });
  requests.push({
    _id: '3',
    itemId: '2',
    requesterId: 'u0',
    ownerId: 'u4',
    type: 'Donación',
    message: 'Me gustaría para jugar con mi familia los fines de semana.',
    status: 'Rechazada',
    createdAt: daysAgo(10),
  });

  requests.push({
    _id: 'rr1',
    itemId: 'm1',
    requesterId: 'u1',
    ownerId: 'u0',
    type: 'Donación',
    message: 'Me gustaría tenerla para ver los partidos, puedo recogerla cuando te sirva.',
    createdAt: bogota('2026-09-06'),
  });
  requests.push({
    _id: 'rr2',
    itemId: 'm2',
    requesterId: 'u2',
    ownerId: 'u0',
    type: 'Intercambio',
    offeredTitle: 'una chaqueta impermeable',
    message: 'Tengo una chaqueta en buen estado, ¿te interesa?',
    status: 'Rechazada',
    createdAt: bogota('2026-09-05'),
  });
  requests.push({
    _id: 'rr3',
    itemId: 'm3',
    requesterId: 'u3',
    ownerId: 'u0',
    type: 'Donación',
    message: '',
    status: 'Entregada',
    acceptedAt: bogota('2026-09-05'),
    createdAt: bogota('2026-09-04'),
  });

  await Request.create(requests);

  const [categories, users, items, requestCount] = await Promise.all(
    [Category, User, Item, Request].map((Model) => Model.countDocuments()),
  );
  return { categories, users, items, requests: requestCount };
}
