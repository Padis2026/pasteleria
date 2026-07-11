// ====================================
// "BASE DE DATOS" SIMULADA DE USUARIOS
// Fuente de datos + funciones CRUD + roles.
// ====================================

import { readJSON, writeJSON } from './storage';

const STORAGE_KEY = 'ms_users';
const SESSION_KEY = 'ms_user';

const demoAccounts = [
  {
    id: 1, run: '190110221', name: 'Admin Demo', apellidos: 'Sistema', email: 'admin@inacap.cl',
    password: 'admin123', tipo: 'Administrador', birthdate: '1990-01-01', birthYear: 1990,
    region: 'metropolitana', comuna: 'Santiago', address: 'Av. Siempre Viva 123',
    phone: '', preferences: '', codigoFelices50: false, emailINACAP: true, orders: [], createdAt: new Date().toISOString(),
  },
  {
    id: 2, run: '181245670', name: 'Vendedor Demo', apellidos: 'Ventas', email: 'vendedor@inacap.cl',
    password: 'vendedor123', tipo: 'Vendedor', birthdate: '1995-05-05', birthYear: 1995,
    region: 'metropolitana', comuna: 'Providencia', address: 'Calle Comercio 456',
    phone: '', preferences: '', codigoFelices50: false, emailINACAP: true, orders: [], createdAt: new Date().toISOString(),
  },
];

function seedIfNeeded() {
  const users = readJSON(STORAGE_KEY, []);
  let changed = false;
  demoAccounts.forEach((acc) => {
    if (!users.find((u) => u.email === acc.email)) {
      users.push(acc);
      changed = true;
    }
  });
  if (changed || !readJSON(STORAGE_KEY, null)) writeJSON(STORAGE_KEY, users);
  return users;
}

// ---- READ ----
export function getUsers() {
  return seedIfNeeded();
}

export function getUserByEmail(email) {
  return getUsers().find((u) => u.email === email) || null;
}

export function getUserRole(user) {
  return user && user.tipo ? user.tipo : 'Cliente';
}

export function isAdmin(user) {
  return getUserRole(user) === 'Administrador';
}
export function isVendedor(user) {
  return getUserRole(user) === 'Vendedor';
}
export function isStaff(user) {
  return isAdmin(user) || isVendedor(user);
}

// ---- CREATE ----
export function createUser(user) {
  const users = getUsers();
  if (users.find((u) => u.email === user.email)) {
    throw new Error('Ya existe una cuenta con ese correo electrónico.');
  }
  const newUser = {
    id: Date.now(),
    tipo: 'Cliente',
    orders: [],
    createdAt: new Date().toISOString(),
    ...user,
  };
  writeJSON(STORAGE_KEY, [...users, newUser]);
  return newUser;
}

// ---- UPDATE ----
export function updateUser(email, data) {
  const users = getUsers();
  const idx = users.findIndex((u) => u.email === email);
  if (idx === -1) return false;
  users[idx] = { ...users[idx], ...data };
  writeJSON(STORAGE_KEY, users);
  return users[idx];
}

export function updateUserOrders(email, orders) {
  return updateUser(email, { orders });
}

export function addOrderToUser(email, order) {
  const user = getUserByEmail(email);
  if (!user) return false;
  const orders = [...(user.orders || []), order];
  return updateUser(email, { orders });
}

// ---- DELETE ----
export function deleteUser(email) {
  const users = getUsers().filter((u) => u.email !== email);
  writeJSON(STORAGE_KEY, users);
}

// ---- SESIÓN ----
export function getSessionUser() {
  return readJSON(SESSION_KEY, null);
}

export function setSessionUser(user) {
  writeJSON(SESSION_KEY, user);
}

export function clearSessionUser() {
  writeJSON(SESSION_KEY, null);
}

// ---- ÓRDENES AGREGADAS (para el panel admin) ----
export function getAllOrders() {
  const users = getUsers();
  const all = [];
  users.forEach((u) => {
    (u.orders || []).forEach((o) => all.push({ ...o, clienteNombre: u.name, clienteEmail: u.email }));
  });
  all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return all;
}

export function updateOrderStatus(orderId, clienteEmail, newStatus) {
  const user = getUserByEmail(clienteEmail);
  if (!user) return false;
  const orders = (user.orders || []).map((o) => (o.id === orderId ? { ...o, status: newStatus } : o));
  updateUser(clienteEmail, { orders });
  const session = getSessionUser();
  if (session && session.email === clienteEmail) {
    setSessionUser({ ...session, orders });
  }
  return true;
}
