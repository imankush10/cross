"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { getEtherscanUrl } from "@/app/utils/blockchain";
import { useAuth } from "@/app/context/AuthContext";

export default function StudentsList() {
  const [activeTab, setActiveTab] = useState("verified"); // 'verified' or 'transfers'
  const [verifiedStudents, setVerifiedStudents] = useState([]);
  const [transferStudents, setTransferStudents] = useState([]);
  const [loadingVerified, setLoadingVerified] = useState(true);
  const [loadingTransfers, setLoadingTransfers] = useState(true);
  const router = useRouter();
  const { user, logout } = useAuth();

  const university = user || {
    id: "mock-uuid",
    university_id: "univ-001",
    name: "Loading...",
    short_name: "...",
  };

  // Load verified students on mount
  useEffect(() => {
    loadVerifiedStudents();
  }, []);

  // Load transfers when tab changes
  useEffect(() => {
    if (activeTab === "transfers") {
      loadTransferStudents();
    }
  }, [activeTab]);

  const loadVerifiedStudents = async () => {
    setLoadingVerified(true);
    try {
      // Get approved students with blockchain verification
      const { data, error } = await supabase
        .from("students")
        .select(
          `
          *,
          current_college:universities!students_current_college_id_fkey(*)
        `
        )
        .eq("current_college_id", university.id)
        .eq("status", "approved")
        .order("approved_at", { ascending: false });

      if (error) throw error;
      setVerifiedStudents(data || []);
    } catch (error) {
      console.error("Error loading verified students:", error);
    } finally {
      setLoadingVerified(false);
    }
  };

  const loadTransferStudents = async () => {
    setLoadingTransfers(true);
    try {
      // Get verified transfer documents (status='verified' and verified_on_blockchain=true)
      const { data, error } = await supabase
        .from("documents")
        .select(
          `
          *,
          student:students(*),
          previous_college:universities!documents_previous_college_id_fkey(*),
          new_college:universities!documents_new_college_id_fkey(*)
        `
        )
        .or(
          `previous_college_id.eq.${university.id},new_college_id.eq.${university.id}`
        )
        .eq("status", "verified")
        .eq("verified_on_blockchain", true)
        .order("verified_at", { ascending: false });

      if (error) throw error;
      setTransferStudents(data || []);
    } catch (error) {
      console.error("Error loading transfer students:", error);
    } finally {
      setLoadingTransfers(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-lg border-b border-gray-200">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <div className="p-2 bg-linear-to-r from-indigo-600 to-purple-600 rounded-lg mr-3">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {university.name}
              </h1>
              <p className="text-xs text-gray-500">Student Records</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/university/dashboard"
              className="flex items-center text-gray-600 hover:text-gray-900 font-medium"
            >
              <svg
                className="w-4 h-4 mr-2"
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
              Back to Dashboard
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center bg-red-500 text-white py-2 px-4 rounded-lg hover:bg-red-600 transition"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              Logout
            </button>
          </div>
        </nav>
      </header>

      <main className="container mx-auto p-6 max-w-7xl">
        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("verified")}
              className={`flex-1 px-6 py-4 font-semibold transition ${
                activeTab === "verified"
                  ? "text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Verified Students</span>
                {verifiedStudents.length > 0 && (
                  <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {verifiedStudents.length}
                  </span>
                )}
              </div>
            </button>

            <button
              onClick={() => setActiveTab("transfers")}
              className={`flex-1 px-6 py-4 font-semibold transition ${
                activeTab === "transfers"
                  ? "text-purple-600 border-b-2 border-purple-600 bg-purple-50"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                <span>Transfer Records</span>
                {transferStudents.length > 0 && (
                  <span className="bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {transferStudents.length}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "verified" ? (
          /* Verified Students Tab */
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Verified Students
            </h2>

            {loadingVerified ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                <p className="mt-4 text-gray-600">Loading students...</p>
              </div>
            ) : verifiedStudents.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="mx-auto h-16 w-16 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
                <p className="mt-4 text-gray-500">No verified students yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-linear-to-r from-gray-50 to-gray-100">
                    <tr>
                      <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase">
                        Student
                      </th>
                      <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase">
                        Email
                      </th>
                      <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase">
                        Status
                      </th>
                      <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase">
                        Approved Date
                      </th>
                      <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase">
                        Blockchain
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {verifiedStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="hover:bg-gray-50 transition"
                      >
                        <td className="py-4 px-6">
                          <div>
                            <p className="font-semibold text-gray-900">
                              {student.full_name}
                            </p>
                            <p className="text-sm text-gray-500">
                              @{student.username}
                            </p>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-700">
                          {student.email}
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                            <svg
                              className="w-3 h-3 mr-1"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clipRule="evenodd"
                              />
                            </svg>
                            Verified
                          </span>
                        </td>
                        <td className="py-4 px-6 text-sm text-gray-600">
                          {student.approved_at
                            ? new Date(student.approved_at).toLocaleDateString()
                            : "N/A"}
                        </td>
                        <td className="py-4 px-6">
                          {student.student_verification_tx_hash ? (
                            <a
                              href={getEtherscanUrl(
                                student.student_verification_tx_hash
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
                            >
                              <svg
                                className="w-4 h-4 mr-1"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13 10V3L4 14h7v7l9-11h-7z"
                                />
                              </svg>
                              View TX
                            </a>
                          ) : (
                            <span className="text-xs text-gray-400">No TX</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* Transfer Records Tab */
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Approved Transfer Records
            </h2>

            {loadingTransfers ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                <p className="mt-4 text-gray-600">Loading transfers...</p>
              </div>
            ) : transferStudents.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="mx-auto h-16 w-16 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                  />
                </svg>
                <p className="mt-4 text-gray-500">No approved transfers yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {transferStudents.map((transfer) => (
                  <div
                    key={transfer.id}
                    className="border border-gray-200 rounded-lg p-6 hover:border-purple-300 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {transfer.student.full_name}
                          </h3>
                          <span className="bg-purple-100 text-purple-800 text-xs font-semibold px-2 py-1 rounded">
                            {transfer.doc_type}
                          </span>
                          <span className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded border border-green-200">
                            Approved
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">
                          {transfer.student.email}
                        </p>

                        <div className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
                          <span className="font-medium px-2 py-1 bg-blue-50 rounded">
                            {transfer.previous_college.short_name}
                          </span>
                          <svg
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 7l5 5m0 0l-5 5m5-5H6"
                            />
                          </svg>
                          <span className="font-medium px-2 py-1 bg-indigo-50 rounded">
                            {transfer.new_college.short_name}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500">
                          Approved:{" "}
                          {transfer.verified_at
                            ? new Date(
                                transfer.verified_at
                              ).toLocaleDateString()
                            : "N/A"}
                        </p>

                        {transfer.blockchain_tx_hash && (
                          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-xs font-semibold text-blue-900 mb-1">
                              Blockchain Verification
                            </p>
                            <a
                              href={getEtherscanUrl(
                                transfer.blockchain_tx_hash
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 hover:underline font-medium"
                            >
                              <svg
                                className="w-4 h-4 mr-1"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M13 10V3L4 14h7v7l9-11h-7z"
                                />
                              </svg>
                              View Transaction on Etherscan
                              <svg
                                className="w-4 h-4 ml-1"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                />
                              </svg>
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
