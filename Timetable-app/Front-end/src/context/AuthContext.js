// src/context/AuthContext.js
// Manages global authentication state (who is logged in)
// Any screen can access user info and login/logout functions through this

import React, { createContext, useState, useContext, useEffect } from "react";
import * as SecureStore from "expo-secure-store";
import { loginUser, registerUser } from "../api/client";

// Create the context (like a global variable for React)
const AuthContext = createContext(null);

// ─────────────────────────────────────────
// AuthProvider wraps the whole app
// Provides auth state to all child components
// ─────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Logged-in user info
  const [token, setToken] = useState(null);     // JWT token
  const [loading, setLoading] = useState(true); // Checking stored login on startup

  // On app start, check if user was previously logged in
  useEffect(() => {
    checkStoredLogin();
  }, []);

  const checkStoredLogin = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync("userToken");
      const storedUser = await SecureStore.getItemAsync("userData");

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (err) {
      console.log("No stored login found");
    } finally {
      setLoading(false); // Done checking, show the app
    }
  };

  // ─────────────────────────────────────────
  // Login function
  // Called from LoginScreen
  // ─────────────────────────────────────────
  const login = async (email, password) => {
    const response = await loginUser({ email, password });
    const { token, user } = response.data;

    // Save token securely on the device
    await SecureStore.setItemAsync("userToken", token);
    await SecureStore.setItemAsync("userData", JSON.stringify(user));

    setToken(token);
    setUser(user);

    return user; // Return user so screen can redirect
  };

  // ─────────────────────────────────────────
  // Register function
  // Called from RegisterScreen
  // ─────────────────────────────────────────
  const register = async (name, email, password, role) => {
    const response = await registerUser({ name, email, password, role });
    const { token, user } = response.data;

    await SecureStore.setItemAsync("userToken", token);
    await SecureStore.setItemAsync("userData", JSON.stringify(user));

    setToken(token);
    setUser(user);

    return user;
  };

  // ─────────────────────────────────────────
  // Logout function
  // ─────────────────────────────────────────
  const logout = async () => {
    await SecureStore.deleteItemAsync("userToken");
    await SecureStore.deleteItemAsync("userData");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook - any component can call useAuth() to access auth state
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}