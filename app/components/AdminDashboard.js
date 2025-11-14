// app/components/AdminDashboard.js
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { UNIVERSITIES } from "../data/universities";
import {
  connectWallet,
  recordVerificationOnBlockchain,
  getEtherscanUrl,
  isWalletInstalled,
  getWalletName,
} from "../utils/blockchain";

// Mock data for pending documents
const initialDocuments = [
  {
    id: 1,
    student: "John Doe (STU123456)",
    docType: "Transcript",
    status: "Pending",
    previousCollege: "univ-001",
    newCollege: "univ-002",
    uploadDate: "2024-11-10",
  },
  {
    id: 2,
    student: "John Doe (STU123456)",
    docType: "ID Card",
    status: "Pending",
    previousCollege: "univ-001",
    newCollege: "univ-002",
    uploadDate: "2024-11-09",
  },
  {
    id: 3,
    student: "Jane Smith (STU789012)",
    docType: "Diploma",
    status: "Pending",
    previousCollege: "univ-003",
    newCollege: "univ-004",
    uploadDate: "2024-11-08",
  },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState(initialDocuments);
  const [filterStatus, setFilterStatus] = useState("All");
  const [walletAddress, setWalletAddress] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [processingDoc, setProcessingDoc] = useState(null);

  // Check if wallet is installed and connected
  useEffect(() => {
    checkWalletConnection();
  }, []);

  const checkWalletConnection = async () => {
    if (typeof window !== "undefined" && isWalletInstalled()) {
      try {
        // Try Phantom first
        if (window.phantom?.ethereum) {
          const accounts = await window.phantom.ethereum.request({
            method: "eth_accounts",
          });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
            return;
          }
        }
        // Fallback to MetaMask
        if (window.ethereum) {
          const accounts = await window.ethereum.request({
            method: "eth_accounts",
          });
          if (accounts.length > 0) {
            setWalletAddress(accounts[0]);
          }
        }
      } catch (error) {
        console.error("Error checking wallet:", error);
      }
    }
  };

  const handleConnectWallet = async () => {
    setIsConnecting(true);
    try {
      const address = await connectWallet();
      setWalletAddress(address);
      const walletName = getWalletName();
      alert(
        `${walletName} connected successfully! Now you can verify documents on blockchain.`
      );
    } catch (error) {
      alert(error.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  };

  const handleVerify = async (doc) => {
    setProcessingDoc(doc.id);
    try {
      // Record on blockchain if wallet is connected
      let blockchainResult = null;
      if (walletAddress) {
        blockchainResult = await recordVerificationOnBlockchain(
          doc.id,
          true, // isApproved
          doc.student
        );

        if (!blockchainResult.success) {
          alert(blockchainResult.error);
        }
      }

      // Update local state
      setDocuments((prevDocs) =>
        prevDocs.map((d) =>
          d.id === doc.id
            ? {
                ...d,
                status: "Verified",
                blockchainTxHash: blockchainResult?.txHash,
                verifiedBy: walletAddress || user?.username,
                verifiedAt: new Date().toISOString(),
              }
            : d
        )
      );

      if (blockchainResult?.success) {
        alert(
          `✅ Document verified successfully!\n\n` +
            `Blockchain Transaction: ${blockchainResult.txHash.substring(
              0,
              10
            )}...\n` +
            `View on Etherscan: ${getEtherscanUrl(blockchainResult.txHash)}`
        );
      } else {
        alert(
          "Document verified locally. Connect wallet to record on blockchain."
        );
      }
    } catch (error) {
      console.error("Error verifying document:", error);
      alert("Error verifying document. Please try again.");
    } finally {
      setProcessingDoc(null);
    }
  };

  const handleReject = async (doc) => {
    setProcessingDoc(doc.id);
    try {
      // Record on blockchain if wallet is connected
      let blockchainResult = null;
      if (walletAddress) {
        blockchainResult = await recordVerificationOnBlockchain(
          doc.id,
          false, // isApproved = false
          doc.student
        );

        if (!blockchainResult.success) {
          alert(blockchainResult.error);
        }
      }

      // Update local state
      setDocuments((prevDocs) =>
        prevDocs.map((d) =>
          d.id === doc.id
            ? {
                ...d,
                status: "Rejected",
                blockchainTxHash: blockchainResult?.txHash,
                verifiedBy: walletAddress || user?.username,
                verifiedAt: new Date().toISOString(),
              }
            : d
        )
      );

      if (blockchainResult?.success) {
        alert(
          `❌ Document rejected and recorded on blockchain!\n\n` +
            `Blockchain Transaction: ${blockchainResult.txHash.substring(
              0,
              10
            )}...\n` +
            `View on Etherscan: ${getEtherscanUrl(blockchainResult.txHash)}`
        );
      } else {
        alert(
          "Document rejected locally. Connect wallet to record on blockchain."
        );
      }
    } catch (error) {
      console.error("Error rejecting document:", error);
      alert("Error rejecting document. Please try again.");
    } finally {
      setProcessingDoc(null);
    }
  };

  const getUniversityName = (id) => {
    const uni = UNIVERSITIES.find((u) => u.id === id);
    return uni ? uni.shortName : "Unknown";
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "Verified":
        return "bg-green-100 text-green-800 border-green-200";
      case "Rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const filteredDocuments =
    filterStatus === "All"
      ? documents
      : documents.filter((doc) => doc.status === filterStatus);

  const stats = {
    total: documents.length,
    pending: documents.filter((d) => d.status === "Pending").length,
    verified: documents.filter((d) => d.status === "Verified").length,
    rejected: documents.filter((d) => d.status === "Rejected").length,
  };

  const getUniversityInfo = () => {
    if (user?.university) {
      const uni = UNIVERSITIES.find((u) => u.id === user.university);
      return uni || null;
    }
    return null;
  };

  const universityInfo = getUniversityInfo();

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-xl shadow-lg">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              University Admin Dashboard
            </h1>
            <p className="text-indigo-100">
              Cross-Institutional Student Document Verification
            </p>
            {universityInfo && (
              <div className="mt-4 flex items-center">
                <svg
                  className="w-6 h-6 mr-2"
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
                <div>
                  <p className="font-semibold">{universityInfo.name}</p>
                  <p className="text-sm text-indigo-200">
                    {universityInfo.location}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Blockchain Wallet Connection */}
          <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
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
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
              <span className="font-semibold text-sm">Blockchain Status</span>
            </div>
            {walletAddress ? (
              <div className="text-xs">
                <div className="flex items-center space-x-1 mb-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Connected to Sepolia</span>
                </div>
                <div className="bg-white/20 px-2 py-1 rounded font-mono text-xs mb-1">
                  {walletAddress.substring(0, 6)}...
                  {walletAddress.substring(38)}
                </div>
                <div className="text-xs text-white/80">
                  via {getWalletName()}
                </div>
              </div>
            ) : (
              <div>
                <button
                  onClick={handleConnectWallet}
                  disabled={isConnecting}
                  className="bg-white text-indigo-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50 transition disabled:opacity-50 w-full"
                >
                  {isConnecting ? "Connecting..." : "Connect Wallet"}
                </button>
                {!isWalletInstalled() && (
                  <p className="text-xs mt-2 text-yellow-200">
                    Install MetaMask or Phantom to enable blockchain
                    verification
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">
                Total Requests
              </p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <svg
                className="w-8 h-8 text-blue-600"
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
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.pending}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <svg
                className="w-8 h-8 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Verified</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.verified}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <svg
                className="w-8 h-8 text-green-600"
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
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Rejected</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.rejected}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Document Verification Section */}
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <svg
              className="w-8 h-8 text-indigo-600 mr-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            <h2 className="text-3xl font-bold text-gray-800">
              Document Verification Requests
            </h2>
          </div>

          {/* Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {filteredDocuments.length === 0 ? (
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
            <p className="mt-4 text-gray-500">No documents found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-linear-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    ID
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Document Type
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    From
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    To
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Upload Date
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-indigo-50 transition">
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">
                      #{doc.id}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {doc.student}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {doc.docType}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getUniversityName(doc.previousCollege)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        {getUniversityName(doc.newCollege)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500">
                      {doc.uploadDate}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col space-y-1">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(
                            doc.status
                          )}`}
                        >
                          {doc.status}
                        </span>
                        {doc.blockchainTxHash && (
                          <a
                            href={getEtherscanUrl(doc.blockchainTxHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800"
                          >
                            <svg
                              className="w-3 h-3 mr-1"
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
                            On Blockchain
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      {doc.status === "Pending" ? (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleVerify(doc)}
                            disabled={processingDoc === doc.id}
                            className="inline-flex items-center px-3 py-1.5 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {processingDoc === doc.id ? (
                              <>
                                <svg
                                  className="animate-spin h-4 w-4 mr-1"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  ></circle>
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  ></path>
                                </svg>
                                Processing...
                              </>
                            ) : (
                              <>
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
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                                Verify
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => handleReject(doc)}
                            disabled={processingDoc === doc.id}
                            className="inline-flex items-center px-3 py-1.5 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {processingDoc === doc.id ? (
                              <>
                                <svg
                                  className="animate-spin h-4 w-4 mr-1"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                >
                                  <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                  ></circle>
                                  <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  ></path>
                                </svg>
                                Processing...
                              </>
                            ) : (
                              <>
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
                                    d="M6 18L18 6M6 6l12 12"
                                  />
                                </svg>
                                Reject
                              </>
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">No action</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
