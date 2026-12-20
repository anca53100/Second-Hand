export const CONDITIONS = ['Como nuevo', 'Usado', 'Desgastado'];

// Las 20 localidades de Bogotá. El frontend tiene la misma lista en src/data/localities.js.
export const LOCALITIES = [
  'Antonio Nariño', 'Barrios Unidos', 'Bosa', 'Chapinero', 'Ciudad Bolívar',
  'Engativá', 'Fontibón', 'Kennedy', 'La Candelaria', 'Los Mártires',
  'Puente Aranda', 'Rafael Uribe Uribe', 'San Cristóbal', 'Santa Fe', 'Suba',
  'Sumapaz', 'Teusaquillo', 'Tunjuelito', 'Usaquén', 'Usme',
];
export const CITY = 'Bogotá';

export const ITEM_STATUS = ['Disponible', 'En proceso', 'Inactivo', 'Entregado'];

export const REQUEST_TYPES = ['Donación', 'Intercambio'];
export const REQUEST_STATUS = ['Pendiente', 'Aceptada', 'Rechazada', 'Cancelada', 'Entregada'];
export const REQUEST_ROLES = ['requester', 'owner'];

export const ROLES = ['user', 'admin'];
// La cuenta principal no se puede inactivar ni perder el rol de administradora.
export const ADMIN_EMAIL = 'admin@secondhand.com';
export const USER_STATUS = ['Activo', 'Inactivo'];
export const CATEGORY_STATUS = ['Activa', 'Inactiva'];

export const MAX_ITEM_PHOTOS = 5;
// Límites en caracteres de base64: 5 MB por foto de artículo y 1 MB por foto de perfil.
export const MAX_ITEM_PHOTO_CHARS =Math.ceil((5 * 1024 * 1024 * 4) / 3) + 100;
export const MAX_PROFILE_PHOTO_CHARS = Math.ceil((1024 * 1024 * 4) / 3) + 100;
