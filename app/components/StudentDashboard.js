// app/components/StudentDashboard.js
"use client";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { UNIVERSITIES } from "../data/universities";
import { getEtherscanUrl } from "../utils/blockchain";

// Mock data for this student's documents
const initialDocuments = [
  {
    id: 1,
    docType: "Transcript",
    status: "Pending",
    previousCollege: "univ-001",
    newCollege: "univ-002",
    uploadDate: "2024-11-10",
  },
  {
    id: 2,
    docType: "ID Card",
    status: "Verified",
    previousCollege: "univ-001",
    newCollege: "univ-002",
    uploadDate: "2024-11-09",
  },
];

export default function StudentDashboard() {
  const { user } = useAuth();
  // Filter mock data based on the logged-in student
  const [myDocuments, setMyDocuments] = useState(
    user?.username === "student"
      ? initialDocuments
      : user?.username === "student2"
      ? [
          {
            id: 3,
            docType: "Diploma",
            status: "Pending",
            previousCollege: "univ-003",
            newCollege: "univ-004",
            uploadDate: "2024-11-08",
          },
        ]
      : []
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [docType, setDocType] = useState("Transcript");
  const [previousCollege, setPreviousCollege] = useState("");
  const [newCollege, setNewCollege] = useState("");

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleUpload = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert("Please select a file to upload.");
      return;
    }

    if (!previousCollege || !newCollege) {
      alert("Please select both previous and new college/university.");
      return;
    }

    if (previousCollege === newCollege) {
      alert("Previous and new college cannot be the same.");
      return;
    }

    // Simulate upload
    const newDoc = {
      id: myDocuments.length + 100, // Create a mock ID
      docType: docType,
      status: "Pending",
      previousCollege: previousCollege,
      newCollege: newCollege,
      uploadDate: new Date().toISOString().split("T")[0],
    };

    setMyDocuments([...myDocuments, newDoc]);
    setSelectedFile(null);
    setPreviousCollege("");
    setNewCollege("");
    e.target.reset(); // Reset the form
    alert("Document uploaded successfully!");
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

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold mb-2">
          Welcome, {user?.fullName || user?.username}!
        </h1>
        <p className="text-blue-100">
          Cross-Institutional Student Document Verification Portal
        </p>
        {user?.studentId && (
          <p className="text-sm text-blue-100 mt-2">
            Student ID: {user.studentId}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Previous College */}
            <div>
              <label
                htmlFor="previousCollege"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Previous College/University *
              </label>
              <select
                id="previousCollege"
                value={previousCollege}
                onChange={(e) => setPreviousCollege(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                required
              >
                <option value="">-- Select Previous College --</option>
                {UNIVERSITIES.map((uni) => (
                  <option key={uni.id} value={uni.id}>
                    {uni.name} ({uni.shortName})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                The institution you're transferring from
              </p>
            </div>

            {/* New College */}
            <div>
              <label
                htmlFor="newCollege"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                New College/University *
              </label>
              <select
                id="newCollege"
                value={newCollege}
                onChange={(e) => setNewCollege(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                required
              >
                <option value="">-- Select New College --</option>
                {UNIVERSITIES.map((uni) => (
                  <option key={uni.id} value={uni.id}>
                    {uni.name} ({uni.shortName})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                The institution you're transferring to
              </p>
            </div>
          </div>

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
              <option>Transcript</option>
              <option>Degree Certificate</option>
              <option>ID Card</option>
              <option>Transfer Certificate</option>
              <option>Migration Certificate</option>
              <option>Character Certificate</option>
              <option>Other</option>
            </select>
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
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200 font-semibold shadow-lg transform hover:scale-[1.02]"
          >
            Submit for Verification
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

        {myDocuments.length === 0 ? (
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
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="py-4 px-6 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                    ID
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
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {myDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-blue-50 transition">
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">
                      #{doc.id}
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
                          {doc.status === "Pending" && (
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
                          {doc.status === "Verified" && (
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
                          {doc.status === "Rejected" && (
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
                        {doc.blockchainTxHash && (
                          <a
                            href={getEtherscanUrl(doc.blockchainTxHash)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center text-xs text-blue-600 hover:text-blue-800 hover:underline"
                            title="View on blockchain"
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
                            Verified on Blockchain
                          </a>
                        )}
                      </div>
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
