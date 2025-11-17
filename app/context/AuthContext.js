// app/context/AuthContext.js
"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { studentLogin, universityLogin, registerStudent } from "@/lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Initialize user from localStorage on mount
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
  const [loading, setLoading] = useState(false);

  // Student registration with college selection and ID card
  const registerStudentAccount = async (
    fullName,
    username,
    email,
    password,
    collegeId,
    idCardFile
  ) => {
    try {
      const result = await registerStudent({
        fullName,
        username,
        email,
        password,
        collegeId,
        idCardFile,
      });

      if (result.success) {
        return {
          success: true,
          message:
            "Registration successful! Please wait for university approval.",
        };
      } else {
        return { success: false, message: result.error };
      }
    } catch (error) {
      console.error("Registration error:", error);
      return {
        success: false,
        message: error.message || "Registration failed",
      };
    }
  };

  // Student login
  const loginStudent = async (username, password) => {
    try {
      const result = await studentLogin(username, password);

      if (result.success) {
        const userData = {
          ...result.student,
          role: "student",
          type: "student",
        };

        // Save to localStorage and state
        localStorage.setItem("verification-user", JSON.stringify(userData));
        setUser(userData);
        return { success: true, user: userData };
      } else {
        return { success: false, message: result.error };
      }
    } catch (error) {
      console.error("Student login error:", error);
      return { success: false, message: error.message || "Login failed" };
    }
  };

  // University login
  const loginUniversity = async (universityId, password) => {
    try {
      const result = await universityLogin(universityId, password);

      if (result.success) {
        const userData = {
          ...result.university,
          role: "university",
          type: "university",
        };

        // Save to localStorage and state
        localStorage.setItem("verification-user", JSON.stringify(userData));
        setUser(userData);
        return { success: true, user: userData };
      } else {
        return { success: false, message: result.error };
      }
    } catch (error) {
      console.error("University login error:", error);
      return { success: false, message: error.message || "Login failed" };
    }
  };

  const logout = () => {
    // Remove from localStorage and state
    localStorage.removeItem("verification-user");
    setUser(null);
  };

  const value = {
    user,
    loading,
    registerStudentAccount,
    loginStudent,
    loginUniversity,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to easily access auth state
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
