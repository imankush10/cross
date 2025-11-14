// app/context/AuthContext.js
"use client";

import { createContext, useContext, useState, useEffect } from "react";

// Initial mock users (as requested, no database)
const INITIAL_USERS = [
  {
    username: "admin",
    password: "password",
    role: "admin",
    email: "admin@mit.edu",
    fullName: "MIT Admin",
    university: "univ-001",
  },
  {
    username: "student",
    password: "password",
    role: "student",
    email: "student@example.com",
    fullName: "John Doe",
    studentId: "STU123456",
  },
  {
    username: "student2",
    password: "pass123",
    role: "student",
    email: "student2@example.com",
    fullName: "Jane Smith",
    studentId: "STU789012",
  },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Initialize user from localStorage
    if (typeof window !== "undefined") {
      try {
        const storedUser = localStorage.getItem("verification-user");
        if (storedUser) {
          return JSON.parse(storedUser);
        }
      } catch (error) {
        console.error("Failed to parse user from localStorage", error);
        localStorage.removeItem("verification-user");
      }
    }
    return null;
  });

  const [users, setUsers] = useState(() => {
    // Initialize users from localStorage or use defaults
    if (typeof window !== "undefined") {
      try {
        const storedUsers = localStorage.getItem("verification-users");
        if (storedUsers) {
          return JSON.parse(storedUsers);
        }
      } catch (error) {
        console.error("Failed to parse users from localStorage", error);
      }
    }
    return INITIAL_USERS;
  });

  const register = (userData) => {
    // Check if username already exists
    const existingUser = users.find((u) => u.username === userData.username);
    if (existingUser) {
      return { success: false, message: "Username already exists" };
    }

    // Check if email already exists
    const existingEmail = users.find((u) => u.email === userData.email);
    if (existingEmail) {
      return { success: false, message: "Email already registered" };
    }

    // Add new user
    const newUsers = [...users, userData];
    setUsers(newUsers);

    // Save to localStorage
    localStorage.setItem("verification-users", JSON.stringify(newUsers));

    return { success: true, message: "Registration successful" };
  };

  const login = (username, password) => {
    const foundUser = users.find(
      (u) => u.username === username && u.password === password
    );

    if (foundUser) {
      // Create a user object without the password to store
      const { password: _, ...userToStore } = foundUser;

      // Save to localStorage and state
      localStorage.setItem("verification-user", JSON.stringify(userToStore));
      setUser(userToStore);
      return true;
    }
    return false;
  };

  const logout = () => {
    // Remove from localStorage and state
    localStorage.removeItem("verification-user");
    setUser(null);
  };

  const value = { user, login, logout, register };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to easily access auth state
export const useAuth = () => {
  return useContext(AuthContext);
};
