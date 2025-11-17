// lib/supabase.js
// Supabase client configuration and utility functions

import { createClient } from "@supabase/supabase-js";

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase environment variables!");
  console.log(
    "Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local"
  );
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

// ============================================
// UNIVERSITY OPERATIONS
// ============================================

/**
 * Get all universities
 */
export async function getAllUniversities() {
  const { data, error } = await supabase
    .from("universities")
    .select("*")
    .order("name");

  if (error) throw error;
  return data;
}

/**
 * Verify university login (internal function)
 */
export async function verifyUniversityLogin(universityId, password) {
  const { data, error } = await supabase
    .from("universities")
    .select("*")
    .eq("university_id", universityId)
    .single();

  if (error) throw error;

  // TODO: Implement proper password hashing comparison using bcrypt
  // For now, this is a placeholder
  const isValid = data.password_hash === password; // Replace with bcrypt.compare()

  if (!isValid) {
    throw new Error("Invalid password");
  }

  return data;
}

/**
 * University login - returns standardized response
 */
export async function universityLogin(universityId, password) {
  try {
    const university = await verifyUniversityLogin(universityId, password);
    return {
      success: true,
      university,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Login failed",
    };
  }
}

// ============================================
// STUDENT OPERATIONS
// ============================================

/**
 * Register new student (status: pending) - returns standardized response
 */
export async function registerStudent(studentData) {
  try {
    const { username, email, password, fullName, collegeId, idCardFile } =
      studentData;

    console.log("Starting student registration:", {
      username,
      email,
      fullName,
      collegeId,
    });

    // 1. Upload ID card to storage
    const idCardPath = `student-id-cards/${username}-${Date.now()}-${
      idCardFile.name
    }`;

    console.log("Uploading file to:", idCardPath);

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("student-id-cards")
      .upload(idCardPath, idCardFile);

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      throw uploadError;
    }

    console.log("File uploaded successfully:", uploadData);

    // Get public URL
    const { data: urlData } = supabase.storage
      .from("student-id-cards")
      .getPublicUrl(idCardPath);

    console.log("Public URL:", urlData.publicUrl);

    // 2. Insert student record
    const studentRecord = {
      username,
      email,
      password_hash: password, // TODO: Hash with bcrypt before storing
      full_name: fullName,
      current_college_id: collegeId,
      id_card_url: urlData.publicUrl,
      id_card_filename: idCardFile.name,
      status: "pending",
    };

    console.log("Inserting student record:", studentRecord);

    const { data, error } = await supabase
      .from("students")
      .insert([studentRecord])
      .select()
      .single();

    if (error) {
      console.error("Database insert error:", error);
      throw error;
    }

    console.log("Student registered successfully:", data);

    return {
      success: true,
      student: data,
    };
  } catch (error) {
    console.error("Registration failed:", error);
    return {
      success: false,
      error: error.message || "Registration failed",
    };
  }
}

/**
 * Student login - returns standardized response
 */
export async function studentLogin(username, password) {
  try {
    const { data, error } = await supabase
      .from("students")
      .select(
        "*, current_college:universities!students_current_college_id_fkey(*)"
      )
      .eq("username", username)
      .single();

    if (error) {
      return {
        success: false,
        error: "Student not found",
      };
    }

    if (data.status !== "approved") {
      return {
        success: false,
        error: "Your account is pending approval from your college admin",
      };
    }

    // TODO: Use bcrypt to compare password
    const isValid = data.password_hash === password;

    if (!isValid) {
      return {
        success: false,
        error: "Invalid password",
      };
    }

    return {
      success: true,
      student: data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Login failed",
    };
  }
}

/**
 * Get pending students for a university
 */
export async function getPendingStudents(universityId) {
  const { data, error } = await supabase
    .from("students")
    .select(
      "*, current_college:universities!students_current_college_id_fkey(*)"
    )
    .eq("current_college_id", universityId)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Approve student registration
 */
export async function approveStudent(
  studentId,
  universityId,
  blockchainTxHash
) {
  const { data, error } = await supabase
    .from("students")
    .update({
      status: "approved",
      approved_at: new Date().toISOString(),
      approved_by: universityId,
      student_verification_tx_hash: blockchainTxHash,
      verified_on_blockchain: true,
      blockchain_verified_at: new Date().toISOString(),
    })
    .eq("id", studentId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Reject student registration
 */
export async function rejectStudent(studentId, universityId) {
  const response = await fetch("/api/admin/students/reject", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ studentId, universityId }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Failed to reject student");
  }
  return payload.data;
}

// ============================================
// DOCUMENT (TRANSFER) OPERATIONS
// ============================================

/**
 * Upload transfer document
 */
export async function uploadTransferDocument(documentData) {
  const { studentId, docType, documentFile, previousCollegeId, newCollegeId } =
    documentData;

  // 1. Upload document to storage
  const docPath = `transfer-documents/${studentId}-${Date.now()}-${
    documentFile.name
  }`;
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from("transfer-documents")
    .upload(docPath, documentFile);

  if (uploadError) throw uploadError;

  // Get public URL
  const { data: urlData } = supabase.storage
    .from("transfer-documents")
    .getPublicUrl(docPath);

  // 2. Insert document record
  const { data, error } = await supabase
    .from("documents")
    .insert([
      {
        student_id: studentId,
        doc_type: docType,
        document_url: urlData.publicUrl,
        document_filename: documentFile.name,
        previous_college_id: previousCollegeId,
        new_college_id: newCollegeId,
        status: "pending",
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get student's documents
 */
export async function getStudentDocuments(studentId) {
  const { data, error } = await supabase
    .from("documents")
    .select(
      `
      *,
      previous_college:universities!documents_previous_college_id_fkey(*),
      new_college:universities!documents_new_college_id_fkey(*),
      verified_by_college:universities!documents_verified_by_fkey(*)
    `
    )
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Get pending transfer documents for a university
 */
export async function getPendingTransferDocuments(universityId) {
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
    .eq("new_college_id", universityId)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

/**
 * Approve transfer document
 */
export async function approveTransferDocument(
  documentId,
  universityId,
  blockchainTxHash
) {
  const { data, error } = await supabase
    .from("documents")
    .update({
      status: "verified",
      verified_by: universityId,
      verified_at: new Date().toISOString(),
      blockchain_tx_hash: blockchainTxHash,
      verified_on_blockchain: true,
    })
    .eq("id", documentId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Reject transfer document
 */
export async function rejectTransferDocument(documentId, universityId, reason) {
  const response = await fetch("/api/admin/transfers/reject", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ documentId, universityId, reason }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "Failed to reject transfer");
  }
  return payload.data;
}

// ============================================
// BLOCKCHAIN TRANSACTION OPERATIONS
// ============================================

/**
 * Record blockchain transaction
 */
export async function recordBlockchainTransaction(txData) {
  const {
    txHash,
    transactionType,
    studentId,
    documentId,
    universityId,
    verifierAddress,
    blockNumber,
    gasUsed,
  } = txData;

  const { data, error } = await supabase
    .from("blockchain_transactions")
    .insert([
      {
        tx_hash: txHash,
        transaction_type: transactionType, // 'student_verification' or 'transfer_approval'
        student_id: studentId,
        document_id: documentId,
        university_id: universityId,
        verifier_address: verifierAddress,
        block_number: blockNumber,
        gas_used: gasUsed,
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
      },
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
}

/**
 * Get blockchain transactions for a student
 */
export async function getStudentBlockchainTransactions(studentId) {
  const { data, error } = await supabase
    .from("blockchain_transactions")
    .select("*")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

// ============================================
// AUDIT LOG OPERATIONS
// ============================================

/**
 * Log an action to audit trail
 */
export async function logAuditAction(actionData) {
  const { actionType, entityType, entityId, actorType, actorId, details } =
    actionData;

  const { error } = await supabase.from("audit_log").insert([
    {
      action_type: actionType,
      entity_type: entityType,
      entity_id: entityId,
      actor_type: actorType,
      actor_id: actorId,
      details: details,
    },
  ]);

  if (error) console.error("Audit log error:", error);
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Check if username exists
 */
export async function usernameExists(username) {
  const { data, error } = await supabase
    .from("students")
    .select("id")
    .eq("username", username)
    .single();

  return !error && data !== null;
}

/**
 * Check if email exists
 */
export async function emailExists(email) {
  const { data, error } = await supabase
    .from("students")
    .select("id")
    .eq("email", email)
    .single();

  return !error && data !== null;
}
