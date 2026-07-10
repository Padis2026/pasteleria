import { createContext, useContext, useEffect, useState } from 'react';
import {
  getSessionUser, setSessionUser, clearSessionUser,
  getUserByEmail, createUser, updateUser, isStaff, isAdmin, isVendedor, getUserRole,
} from '../data/users';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSessionUser());

  useEffect(() => {
    setSessionUser(user);
  }, [user]);

  function login(email, password) {
    const found = getUserByEmail(email);
    if (!found || found.password !== password) {
      throw new Error('Correo o contraseña incorrectos.');
    }
    setUser(found);
    return found;
  }

  function register(userData) {
    const created = createUser({ ...userData, tipo: 'Cliente' });
    setUser(created);
    return created;
  }

  function logout() {
    clearSessionUser();
    setUser(null);
  }

  function refreshUser() {
    if (!user) return;
    const fresh = getUserByEmail(user.email);
    if (fresh) setUser(fresh);
  }

  function saveProfile(data) {
    if (!user) return;
    const updated = updateUser(user.email, data);
    if (updated) setUser(updated);
  }

  const value = {
    user,
    login,
    register,
    logout,
    refreshUser,
    saveProfile,
    isAuthenticated: !!user,
    isStaff: isStaff(user),
    isAdmin: isAdmin(user),
    isVendedor: isVendedor(user),
    role: getUserRole(user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
