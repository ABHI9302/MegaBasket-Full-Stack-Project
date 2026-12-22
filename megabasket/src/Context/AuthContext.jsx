import React, { createContext, useState } from "react";
import { api, clearToken, setToken, USE_BACKEND } from "../api/client";

export const AuthContext = createContext();

const USERS_KEY = "cfh_users";
const SESSION_KEY = "cfh_session";

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
};

// Passwords are hashed before saving. NOTE: this is a front-end only demo.
// For a real shop, move register/login to a backend (Node/Express, Firebase, Supabase...).
const hash = async (text) => {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => read(SESSION_KEY, null));

  const register = async ({ name, email, password }) => {
    if (USE_BACKEND) {
      const data = await api("/api/auth/register", { method: "POST", body: { name: name.trim(), email: email.trim(), password } });
      setToken(data.token);
      write(SESSION_KEY, data.user);
      setUser(data.user);
      return;
    }
    const users = read(USERS_KEY, []);
    const cleanEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email === cleanEmail)) {
      throw new Error("An account with this email already exists.");
    }
    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: cleanEmail,
      passwordHash: await hash(password),
    };
    write(USERS_KEY, [...users, newUser]);
    const session = { id: newUser.id, name: newUser.name, email: newUser.email };
    write(SESSION_KEY, session);
    setUser(session);
  };

  const login = async ({ email, password }) => {
    if (USE_BACKEND) {
      const data = await api("/api/auth/login", { method: "POST", body: { email: email.trim(), password } });
      setToken(data.token);
      write(SESSION_KEY, data.user);
      setUser(data.user);
      return;
    }
    const users = read(USERS_KEY, []);
    const found = users.find((u) => u.email === email.trim().toLowerCase());
    if (!found || found.passwordHash !== (await hash(password))) {
      throw new Error("Invalid email or password.");
    }
    const session = { id: found.id, name: found.name, email: found.email };
    write(SESSION_KEY, session);
    setUser(session);
  };

  const logout = () => {
    clearToken();
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
