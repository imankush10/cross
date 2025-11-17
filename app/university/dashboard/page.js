"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  getPendingStudents,
  approveStudent,
  rejectStudent,
  getPendingTransferDocuments,
  approveTransferDocument,
  rejectTransferDocument,
  recordBlockchainTransaction,
} from "@/lib/supabase";
import {
  connectWallet,
  recordStudentVerificationOnBlockchain,
  recordTransferApprovalOnBlockchain,
  getEtherscanUrl,
  isWalletInstalled,
  getCurrentWallet,
} from "@/app/utils/blockchain";
import { useAuth } from "@/app/context/AuthContext";

export default function UniversityDashboard() {
  const [activeTab, setActiveTab] = useState("new-students"); // 'new-students' or 'transfers'
  const [walletAddress, setWalletAddress] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [processing, setProcessing] = useState(null);

  // New students data
  const [pendingStudents, setPendingStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);

  // Transfer documents data
  const [pendingTransfers, setPendingTransfers] = useState([]);
  const [loadingTransfers, setLoadingTransfers] = useState(true);

  const router = useRouter();
  const { user, logout } = useAuth();

  // University info from auth context
  const university = user || {
    id: "mock-uuid",
    university_id: "univ-001",
    name: "Loading...",
    short_name: "...",
  };

  // Check wallet connection on mount
  useEffect(() => {
    checkWalletConnection();
  }, []);

  // Load data when tab changes
  useEffect(() => {
    if (activeTab === "new-students") {
      loadPendingStudents();
    } else {
      loadPendingTransfers();
    }
  }, [activeTab]);

  const checkWalletConnection = async () => {
    if (isWalletInstalled()) {
      const address = await getCurrentWallet();
      if (address) {
        setWalletAddress(address);
      }
    }
  };

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    try {
      const address = await connectWallet();
      setWalletAddress(address);
      alert("Wallet connected successfully!");
    } catch (error) {
      alert(error.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Load pending students
  const loadPendingStudents = async () => {
    setLoadingStudents(true);
    try {
      const students = await getPendingStudents(university.id);
      setPendingStudents(students);
    } catch (error) {
      console.error("Error loading students:", error);
      alert("Failed to load pending students");
    } finally {
      setLoadingStudents(false);
    }
  };

  // Load pending transfers
  const loadPendingTransfers = async () => {
    setLoadingTransfers(true);
    try {
      const transfers = await getPendingTransferDocuments(university.id);
      setPendingTransfers(transfers);
    } catch (error) {
      console.error("Error loading transfers:", error);
      alert("Failed to load pending transfers");
    } finally {
      setLoadingTransfers(false);
    }
  };

  // Approve student with blockchain
  const handleApproveStudent = async (student) => {
    if (!walletAddress) {
      alert("Please connect your wallet first!");
      return;
    }

    setProcessing(student.id);
    try {
      // Record on blockchain
      const studentInfo = `${student.full_name} (${student.email})`;
      const universityInfo = `${university.name} (${university.short_name})`;

      const blockchainResult = await recordStudentVerificationOnBlockchain(
        student.id,
        true,
        studentInfo,
        universityInfo
      );

      if (!blockchainResult.success) {
        alert(`Blockchain Error: ${blockchainResult.error}`);
        setProcessing(null);
        return;
      }

      // Update database
      await approveStudent(student.id, university.id, blockchainResult.txHash);

      // Record blockchain transaction
      await recordBlockchainTransaction({
        txHash: blockchainResult.txHash,
        transactionType: "student_verification",
        studentId: student.id,
        documentId: null,
        universityId: university.id,
        verifierAddress: walletAddress,
        blockNumber: blockchainResult.blockNumber,
        gasUsed: blockchainResult.gasUsed,
      });

      alert(
        `✅ Student approved successfully!\n\nBlockchain TX: ${blockchainResult.txHash.substring(
          0,
          10
        )}...\n\nView on Etherscan: ${getEtherscanUrl(blockchainResult.txHash)}`
      );

      // Reload students
      loadPendingStudents();
    } catch (error) {
      console.error("Error approving student:", error);
      alert("Failed to approve student");
    } finally {
      setProcessing(null);
    }
  };

  // Reject student
  const handleRejectStudent = async (student) => {
    if (!confirm(`Are you sure you want to reject ${student.full_name}?`)) {
      return;
    }

    setProcessing(student.id);
    try {
      await rejectStudent(student.id, university.id);
      alert("Student application rejected");
      loadPendingStudents();
    } catch (error) {
      console.error("Error rejecting student:", error);
      alert("Failed to reject student");
    } finally {
      setProcessing(null);
    }
  };

  // Approve transfer with blockchain
  const handleApproveTransfer = async (transfer) => {
    if (!walletAddress) {
      alert("Please connect your wallet first!");
      return;
    }

    setProcessing(transfer.id);
    try {
      // Record on blockchain
      const studentInfo = `${transfer.student.full_name} (${transfer.student.email})`;
      const transferInfo = `${transfer.doc_type} transfer from ${transfer.previous_college.short_name} to ${transfer.new_college.short_name}`;

      const blockchainResult = await recordTransferApprovalOnBlockchain(
        transfer.id,
        true,
        studentInfo,
        transferInfo
      );

      if (!blockchainResult.success) {
        alert(`Blockchain Error: ${blockchainResult.error}`);
        setProcessing(null);
        return;
      }

      // Update database
      await approveTransferDocument(
        transfer.id,
        university.id,
        blockchainResult.txHash
      );

      // Record blockchain transaction
      await recordBlockchainTransaction({
        txHash: blockchainResult.txHash,
        transactionType: "transfer_approval",
        studentId: transfer.student.id,
        documentId: transfer.id,
        universityId: university.id,
        verifierAddress: walletAddress,
        blockNumber: blockchainResult.blockNumber,
        gasUsed: blockchainResult.gasUsed,
      });

      alert(
        `✅ Transfer approved successfully!\n\nBlockchain TX: ${blockchainResult.txHash.substring(
          0,
          10
        )}...\n\nView on Etherscan: ${getEtherscanUrl(blockchainResult.txHash)}`
      );

      // Reload transfers
      loadPendingTransfers();
    } catch (error) {
      console.error("Error approving transfer:", error);
      alert("Failed to approve transfer");
    } finally {
      setProcessing(null);
    }
  };

  // Reject transfer
  const handleRejectTransfer = async (transfer) => {
    const reason = prompt("Enter rejection reason (optional):");
    if (reason === null) return; // User cancelled

    setProcessing(transfer.id);
    try {
      await rejectTransferDocument(transfer.id, university.id, reason);
      alert("Transfer document rejected");
      loadPendingTransfers();
    } catch (error) {
      console.error("Error rejecting transfer:", error);
      alert("Failed to reject transfer");
    } finally {
      setProcessing(null);
    }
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
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                {university.name}
              </h1>
              <p className="text-xs text-gray-500">
                University Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Student List Link */}
            <Link
              href="/university/students"
              className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors"
            >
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
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              <span className="text-sm font-medium">View All Students</span>
            </Link>

            {/* Blockchain Status */}
            <div className="bg-gray-100 px-4 py-2 rounded-lg">
              {walletAddress ? (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-gray-700">
                    {walletAddress.substring(0, 6)}...
                    {walletAddress.substring(38)}
                  </span>
                </div>
              ) : (
                <button
                  onClick={handleConnectWallet}
                  disabled={isConnecting}
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  {isConnecting ? "Connecting..." : "Connect Wallet"}
                </button>
              )}
            </div>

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
              onClick={() => setActiveTab("new-students")}
              className={`flex-1 px-6 py-4 font-semibold transition ${
                activeTab === "new-students"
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
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
                <span>New Student Applications</span>
                {pendingStudents.length > 0 && (
                  <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {pendingStudents.length}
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span>Transfer Documents</span>
                {pendingTransfers.length > 0 && (
                  <span className="bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                    {pendingTransfers.length}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "new-students" ? (
          /* New Students Tab */
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Pending Student Registrations
            </h2>

            {loadingStudents ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                <p className="mt-4 text-gray-600">Loading students...</p>
              </div>
            ) : pendingStudents.length === 0 ? (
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
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
                <p className="mt-4 text-gray-500">
                  No pending student applications
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingStudents.map((student) => (
                  <div
                    key={student.id}
                    className="border border-gray-200 rounded-lg p-6 hover:border-indigo-300 transition"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-bold text-gray-900">
                          {student.full_name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          @{student.username} • {student.email}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Applied:{" "}
                          {new Date(student.created_at).toLocaleDateString()}
                        </p>

                        {/* ID Card Preview */}
                        {student.id_card_url && (
                          <div className="mt-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              Uploaded ID Card:
                            </p>
                            <a
                              href={student.id_card_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block"
                            >
                              <img
                                src={student.id_card_url}
                                alt="Student ID Card"
                                className="max-w-xs border border-gray-300 rounded-lg hover:scale-105 transition cursor-pointer"
                              />
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => handleApproveStudent(student)}
                          disabled={processing === student.id}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 font-medium"
                        >
                          {processing === student.id
                            ? "Processing..."
                            : "✓ Approve"}
                        </button>
                        <button
                          onClick={() => handleRejectStudent(student)}
                          disabled={processing === student.id}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 font-medium"
                        >
                          ✕ Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Transfers Tab */
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Pending Transfer Documents
            </h2>

            {loadingTransfers ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                <p className="mt-4 text-gray-600">Loading transfers...</p>
              </div>
            ) : pendingTransfers.length === 0 ? (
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
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="mt-4 text-gray-500">
                  No pending transfer documents
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingTransfers.map((transfer) => (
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
                        </div>
                        <p className="text-sm text-gray-600">
                          {transfer.student.email}
                        </p>
                        <div className="mt-2 flex items-center space-x-2 text-sm text-gray-600">
                          <span className="font-medium">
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
                          <span className="font-medium">
                            {transfer.new_college.short_name}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Submitted:{" "}
                          {new Date(transfer.created_at).toLocaleDateString()}
                        </p>

                        {/* Document Preview */}
                        {transfer.document_url && (
                          <div className="mt-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">
                              Uploaded Document:
                            </p>
                            <a
                              href={transfer.document_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center text-purple-600 hover:text-purple-800 font-medium"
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
                                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                />
                              </svg>
                              View Document ({transfer.document_filename})
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="flex space-x-2 ml-4">
                        <button
                          onClick={() => handleApproveTransfer(transfer)}
                          disabled={processing === transfer.id}
                          className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 font-medium"
                        >
                          {processing === transfer.id
                            ? "Processing..."
                            : "✓ Approve"}
                        </button>
                        <button
                          onClick={() => handleRejectTransfer(transfer)}
                          disabled={processing === transfer.id}
                          className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 font-medium"
                        >
                          ✕ Reject
                        </button>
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
