// src/context/AuthContext.jsx
// Manages global authentication state (who is logged in)

import React, { createContext, useState, useContext, useEffect } from "react";
import * as storage from "../utils/storage";
import { loginUser, registerUser } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [token, setToken]     = useState(null);
  const [loading, setLoading] = useState(true); // true while checking stored login

  useEffect(() => {
    checkStoredLogin();
  }, []);

  const checkStoredLogin = async () => {
    try {
      const storedToken = await storage.getItem("userToken");
      const storedUser  = await storage.getItem("userData");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.log("No stored login found");
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    console.log("[Auth] Attempting login for:", email);
    try {
      const response = await loginUser({ email, password });
      const { token: newToken, user: newUser } = response.data;

      console.log("[Auth] Login successful, saving to storage");
      await storage.setItem("userToken", newToken);
      await storage.setItem("userData", JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);
      console.log("[Auth] State updated, user set:", newUser.email);

      return newUser;
    } catch (err) {
      console.error("[Auth] Login error:", err.message);
      throw err;
    }
  };

  const register = async (name, email, password, role) => {
    console.log("[Auth] Attempting registration for:", email);
    try {
      const response = await registerUser({ name, email, password, role });
      const { token: newToken, user: newUser } = response.data;

      console.log("[Auth] Registration successful, saving to storage");
      await storage.setItem("userToken", newToken);
      await storage.setItem("userData", JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);
      console.log("[Auth] State updated, user set:", newUser.email);

      return newUser;
    } catch (err) {
      console.error("[Auth] Registration error:", err.message);
      throw err;
    }
  };

  const logout = async () => {
    await storage.deleteItem("userToken");
    await storage.deleteItem("userData");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook — call useAuth() in any screen to get auth state
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}