// app/components/StudentDashboard.js
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getEtherscanUrl } from "../utils/blockchain";
import {
  uploadTransferDocument,
  getStudentDocuments,
  getAllUniversities,
} from "@/lib/supabase";

export default function StudentDashboard() {
  const { user } = useAuth();

  const [myDocuments, setMyDocuments] = useState([]);
  const [universities, setUniversities] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState("transcript");
  const [newCollege, setNewCollege] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load universities for dropdown
      const univs = await getAllUniversities();
      setUniversities(univs);

      // Load student's transfer documents
      if (user?.id) {
        const docs = await getStudentDocuments(user.id);
        setMyDocuments(docs);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount
  useEffect(() => {
    if (user?.id) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }
      // Validate file type
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];
      if (!allowedTypes.includes(file.type)) {
        alert("Only PDF, JPG, PNG, DOC, DOCX files are allowed");
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile) {
      alert("Please select a file to upload.");
      return;
    }

    if (!newCollege) {
      alert("Please select the destination college/university.");
      return;
    }

    if (user?.current_college_id === newCollege) {
      alert(
        "You are already at this college. Please select a different destination."
      );
      return;
    }

    setUploading(true);
    try {
      await uploadTransferDocument({
        studentId: user.id,
        docType,
        documentFile: selectedFile,
        previousCollegeId: user.current_college_id,
        newCollegeId: newCollege,
      });

      alert(
        "Transfer document submitted successfully! University admin will review it."
      );

      // Reset form
      setSelectedFile(null);
      setNewCollege("");
      e.target.reset();

      // Reload documents
      const docs = await getStudentDocuments(user.id);
      setMyDocuments(docs);
    } catch (error) {
      console.error("Error uploading document:", error);
      alert("Failed to upload document: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const getUniversityName = (id) => {
    const uni = universities.find((u) => u.id === id);
    return uni ? uni.short_name : "Unknown";
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold mb-2">
          Welcome, {user?.full_name || user?.username}!
        </h1>
        <p className="text-blue-100">
          Cross-Institutional Student Document Verification Portal
        </p>
        {user?.username && (
          <p className="text-sm text-blue-100 mt-2">
            Student ID: {user.username}
          </p>
        )}
      </div>

      {/* Upload Form Section */}
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <div className="flex items-center mb-6">
          <svg
            className="w-8 h-8 text-blue-600 mr-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
            />
          </svg>
          <h2 className="text-3xl font-bold text-gray-800">
            Upload Document for Verification
          </h2>
        </div>

        <form onSubmit={handleUpload} className="space-y-6">
          {/* Current College Display */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-gray-700 mb-1">
              Your Current Institution
            </p>
            <p className="text-lg font-bold text-blue-800">
              {user?.current_college?.name || "Unknown"} (
              {user?.current_college?.short_name || "N/A"})
            </p>
            <p className="text-xs text-gray-600 mt-1">
              This is where you are currently enrolled
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Destination College */}
            <div>
              <label
                htmlFor="newCollege"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Transfer To (Destination Institution) *
              </label>
              <select
                id="newCollege"
                value={newCollege}
                onChange={(e) => setNewCollege(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                required
                disabled={loading || universities.length === 0}
              >
                <option value="">-- Select Destination College --</option>
                {universities
                  .filter((uni) => uni.id !== user?.current_college_id)
                  .map((uni) => (
                    <option key={uni.id} value={uni.id}>
                      {uni.name} ({uni.short_name})
                    </option>
                  ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Select the institution you want to transfer to
              </p>
            </div>

            {/* Document Type */}
            <div>
              <label
                htmlFor="docType"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Document Type *
              </label>
              <select
                id="docType"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              >
                <option value="transcript">Transcript</option>
                <option value="degree">Degree Certificate</option>
                <option value="id_card">ID Card</option>
                <option value="transfer_cert">Transfer Certificate</option>
                <option value="migration_cert">Migration Certificate</option>
                <option value="character_cert">Character Certificate</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="fileUpload"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Select Document File *
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg hover:border-blue-400 transition">
              <div className="space-y-1 text-center">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div className="flex text-sm text-gray-600">
                  <label
                    htmlFor="fileUpload"
                    className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none"
                  >
                    <span>Upload a file</span>
                    <input
                      type="file"
                      id="fileUpload"
                      onChange={handleFileChange}
                      className="sr-only"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">
                  PDF, DOC, DOCX, JPG, PNG up to 10MB
                </p>
                {selectedFile && (
                  <p className="text-sm text-green-600 font-medium mt-2">
                    Selected: {selectedFile.name}
                  </p>
                )}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={uploading || loading}
            className="w-full bg-linear-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200 font-semibold shadow-lg transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploading ? "Uploading..." : "Submit for Verification"}
          </button>
        </form>
      </div>

      {/* Document Status Section */}
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <div className="flex items-center mb-6">
          <svg
            className="w-8 h-8 text-blue-600 mr-3"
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
          <h2 className="text-3xl font-bold text-gray-800">
            My Verification Requests
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading your documents...</p>
          </div>
        ) : myDocuments.length === 0 ? (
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
            <p className="mt-4 text-gray-500">No documents uploaded yet</p>
            <p className="text-sm text-gray-400">
              Upload your first document to start the verification process
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white">
              <thead className="bg-linear-to-r from-gray-50 to-gray-100">
                <tr>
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
                    Submitted Date
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    Blockchain
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {myDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-blue-50 transition">
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">
                      {doc.doc_type.replace("_", " ").toUpperCase()}
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {doc.previous_college?.short_name || "Unknown"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                        {doc.new_college?.short_name || "Unknown"}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-500">
                      {new Date(doc.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border capitalize ${getStatusBadgeClass(
                          doc.status
                        )}`}
                      >
                        {doc.status === "pending" && (
                          <svg
                            className="w-3 h-3 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                        {doc.status === "approved" && (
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
                        )}
                        {doc.status === "rejected" && (
                          <svg
                            className="w-3 h-3 mr-1"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      {doc.blockchain_tx_hash ? (
                        <a
                          href={getEtherscanUrl(doc.blockchain_tx_hash)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800 hover:underline font-medium"
                          title="View on Etherscan"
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
                        <span className="text-xs text-gray-400">-</span>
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
