"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getAllUniversities } from "@/lib/supabase";
import { useAuth } from "@/app/context/AuthContext";

export default function UniversityLogin() {
  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [universities, setUniversities] = useState([]);
  const [loadingUniversities, setLoadingUniversities] = useState(true);
  const router = useRouter();
  const { loginUniversity } = useAuth();

  // Fetch universities from Supabase
  useEffect(() => {
    async function fetchUniversities() {
      try {
        const data = await getAllUniversities();
        setUniversities(data);
      } catch (err) {
        console.error("Error loading universities:", err);
        setError("Failed to load universities");
      } finally {
        setLoadingUniversities(false);
      }
    }
    fetchUniversities();
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!selectedUniversity) {
        setError("Please select your university");
        setLoading(false);
        return;
      }

      if (!password) {
        setError("Please enter password");
        setLoading(false);
        return;
      }

      // Authenticate with Supabase
      const result = await loginUniversity(selectedUniversity, password);

      if (result.success) {
        router.push("/university/dashboard");
      } else {
        setError(result.message || "Invalid credentials");
        setLoading(false);
      }
    } catch (err) {
      setError(err.message || "Login failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-indigo-50 via-purple-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Back to Home */}
        <Link
          href="/"
          className="inline-flex items-center text-indigo-600 hover:text-indigo-800 mb-6"
        >
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to Home
        </Link>

        <div className="bg-white p-10 rounded-2xl shadow-2xl border border-gray-100">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="inline-block p-3 bg-linear-to-r from-indigo-600 to-purple-600 rounded-full mb-4">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              University Admin Portal
            </h2>
            <p className="text-sm text-gray-600">
              Select your university and enter credentials
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-6">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-red-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Your University
              </label>
              <select
                value={selectedUniversity}
                onChange={(e) => setSelectedUniversity(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                required
                disabled={loadingUniversities}
              >
                <option value="">
                  {loadingUniversities
                    ? "Loading universities..."
                    : "-- Select University --"}
                </option>
                {universities.map((uni) => (
                  <option key={uni.id} value={uni.university_id}>
                    {uni.name} ({uni.short_name})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                {universities.length === 0 && !loadingUniversities
                  ? "No universities registered yet"
                  : "Choose the university you're administrating"}
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Admin Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                  placeholder="Enter university admin password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-linear-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-200 font-semibold shadow-lg disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login as University Admin"}
            </button>
          </form>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
            <h4 className="font-semibold text-indigo-900 mb-2 text-sm">
              University Admin Access
            </h4>
            <ul className="text-xs text-indigo-800 space-y-1">
              <li>• Review new student registrations</li>
              <li>• Approve/reject student ID cards</li>
              <li>• Verify transfer documents</li>
              <li>• Record blockchain transactions</li>
            </ul>
          </div>

          {/* Test Credentials */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-gray-700 mb-2 text-sm">
              Test Credentials (Demo):
            </h4>
            <div className="text-xs text-gray-600 space-y-1">
              <div>
                <span className="font-medium">University:</span> MIT
              </div>
              <div>
                <span className="font-medium">Password:</span> admin123
              </div>
            </div>
          </div>

          {/* Contact Support */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              New university?{" "}
              <Link
                href="/university/register"
                className="text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                Register here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
