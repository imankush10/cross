-- ============================================
-- Cross-Institutional Student Document Verification
-- Supabase Database Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- UNIVERSITIES TABLE
-- ============================================
CREATE TABLE universities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id VARCHAR(50) UNIQUE NOT NULL, -- e.g., 'univ-001'
  name VARCHAR(255) NOT NULL,
  short_name VARCHAR(100) NOT NULL,
  location VARCHAR(255),
  password_hash VARCHAR(255) NOT NULL, -- Hashed password for university login
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster university lookup
CREATE INDEX idx_universities_university_id ON universities(university_id);

-- ============================================
-- STUDENTS TABLE
-- ============================================
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  student_id VARCHAR(100) UNIQUE, -- College-assigned student ID
  
  -- College information
  current_college_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  
  -- Account status
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  
  -- ID card upload
  id_card_url TEXT, -- Supabase storage URL for uploaded ID card
  id_card_filename VARCHAR(255),
  
  -- Blockchain verification
  student_verification_tx_hash VARCHAR(66), -- Blockchain transaction hash for student verification
  verified_on_blockchain BOOLEAN DEFAULT FALSE,
  blockchain_verified_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES universities(id) ON DELETE SET NULL
);

-- Indexes for faster queries
CREATE INDEX idx_students_username ON students(username);
CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_current_college ON students(current_college_id);
CREATE INDEX idx_students_status ON students(status);

-- ============================================
-- DOCUMENTS TABLE (Transfer Documents)
-- ============================================
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Student information
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  
  -- Document details
  doc_type VARCHAR(100) NOT NULL, -- 'Transcript', 'Degree Certificate', etc.
  document_url TEXT, -- Supabase storage URL for the document
  document_filename VARCHAR(255),
  
  -- Transfer information
  previous_college_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  new_college_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  
  -- Status tracking
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'verified', 'rejected'
  
  -- Blockchain information
  blockchain_tx_hash VARCHAR(66), -- Transaction hash for transfer verification
  verified_on_blockchain BOOLEAN DEFAULT FALSE,
  
  -- Verification details
  verified_by UUID REFERENCES universities(id) ON DELETE SET NULL,
  verified_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for faster queries
CREATE INDEX idx_documents_student_id ON documents(student_id);
CREATE INDEX idx_documents_status ON documents(status);
CREATE INDEX idx_documents_previous_college ON documents(previous_college_id);
CREATE INDEX idx_documents_new_college ON documents(new_college_id);
CREATE INDEX idx_documents_created_at ON documents(created_at DESC);

-- ============================================
-- BLOCKCHAIN_TRANSACTIONS TABLE
-- ============================================
CREATE TABLE blockchain_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Transaction details
  tx_hash VARCHAR(66) UNIQUE NOT NULL,
  transaction_type VARCHAR(50) NOT NULL, -- 'student_verification', 'transfer_approval'
  
  -- Related entities
  student_id UUID REFERENCES students(id) ON DELETE SET NULL,
  document_id UUID REFERENCES documents(id) ON DELETE SET NULL,
  university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
  
  -- Blockchain details
  block_number BIGINT,
  gas_used BIGINT,
  verifier_address VARCHAR(42), -- Ethereum wallet address
  
  -- Status
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'confirmed', 'failed'
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  confirmed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes
CREATE INDEX idx_blockchain_tx_hash ON blockchain_transactions(tx_hash);
CREATE INDEX idx_blockchain_student_id ON blockchain_transactions(student_id);
CREATE INDEX idx_blockchain_document_id ON blockchain_transactions(document_id);
CREATE INDEX idx_blockchain_type ON blockchain_transactions(transaction_type);

-- ============================================
-- AUDIT_LOG TABLE (Optional - for tracking all actions)
-- ============================================
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Action details
  action_type VARCHAR(100) NOT NULL, -- 'student_registered', 'student_approved', 'document_uploaded', etc.
  entity_type VARCHAR(50), -- 'student', 'document', 'university'
  entity_id UUID,
  
  -- Actor
  actor_type VARCHAR(50), -- 'student', 'university', 'system'
  actor_id UUID,
  
  -- Details
  details JSONB, -- Flexible JSON storage for action details
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for audit queries
CREATE INDEX idx_audit_log_created_at ON audit_log(created_at DESC);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id);
CREATE INDEX idx_audit_log_actor ON audit_log(actor_type, actor_id);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Update updated_at timestamp automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply update trigger to tables
CREATE TRIGGER update_universities_updated_at BEFORE UPDATE ON universities
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON students
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_documents_updated_at BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Universities: Can read their own data
CREATE POLICY "Universities can view their own data"
  ON universities FOR SELECT
  USING (true); -- Allow all to read universities (for dropdown)

-- Students: Can read their own data
CREATE POLICY "Students can view their own data"
  ON students FOR SELECT
  USING (auth.uid()::text = id::text OR true); -- Temporarily allow all

CREATE POLICY "Students can update their own data"
  ON students FOR UPDATE
  USING (auth.uid()::text = id::text);

-- Documents: Students can view their own documents
CREATE POLICY "Students can view their own documents"
  ON documents FOR SELECT
  USING (student_id::text = auth.uid()::text OR true); -- Temporarily allow all

CREATE POLICY "Students can insert their own documents"
  ON documents FOR INSERT
  WITH CHECK (student_id::text = auth.uid()::text OR true);

-- Universities can view documents related to them
CREATE POLICY "Universities can view related documents"
  ON documents FOR SELECT
  USING (
    previous_college_id IN (SELECT id FROM universities WHERE auth.uid()::text = id::text)
    OR new_college_id IN (SELECT id FROM universities WHERE auth.uid()::text = id::text)
    OR true -- Temporarily allow all
  );

-- ============================================
-- SEED DATA - Insert Universities
-- ============================================

INSERT INTO universities (university_id, name, short_name, location, password_hash) VALUES
  ('univ-001', 'Massachusetts Institute of Technology', 'MIT', 'Cambridge, MA, USA', '$2a$10$placeholder1'), -- Replace with actual hash
  ('univ-002', 'Stanford University', 'Stanford', 'Stanford, CA, USA', '$2a$10$placeholder2'),
  ('univ-003', 'Harvard University', 'Harvard', 'Cambridge, MA, USA', '$2a$10$placeholder3'),
  ('univ-004', 'University of Oxford', 'Oxford', 'Oxford, UK', '$2a$10$placeholder4'),
  ('univ-005', 'University of Cambridge', 'Cambridge', 'Cambridge, UK', '$2a$10$placeholder5'),
  ('univ-006', 'Indian Institute of Technology Delhi', 'IIT Delhi', 'New Delhi, India', '$2a$10$placeholder6'),
  ('univ-007', 'National University of Singapore', 'NUS', 'Singapore', '$2a$10$placeholder7'),
  ('univ-008', 'ETH Zurich', 'ETH Zurich', 'Zurich, Switzerland', '$2a$10$placeholder8');

-- ============================================
-- VIEWS FOR EASIER QUERIES
-- ============================================

-- View: Pending students for each university
CREATE OR REPLACE VIEW pending_students_view AS
SELECT 
  s.id,
  s.username,
  s.email,
  s.full_name,
  s.student_id,
  s.id_card_url,
  s.id_card_filename,
  s.status,
  s.created_at,
  u.name as college_name,
  u.short_name as college_short_name,
  u.university_id
FROM students s
LEFT JOIN universities u ON s.current_college_id = u.id
WHERE s.status = 'pending';

-- View: All transfer documents with student and university info
CREATE OR REPLACE VIEW transfer_documents_view AS
SELECT 
  d.id,
  d.doc_type,
  d.document_url,
  d.document_filename,
  d.status,
  d.blockchain_tx_hash,
  d.verified_on_blockchain,
  d.created_at,
  d.verified_at,
  s.username as student_username,
  s.full_name as student_name,
  s.student_id,
  prev.name as previous_college_name,
  prev.short_name as previous_college_short,
  new.name as new_college_name,
  new.short_name as new_college_short,
  verifier.name as verified_by_college
FROM documents d
LEFT JOIN students s ON d.student_id = s.id
LEFT JOIN universities prev ON d.previous_college_id = prev.id
LEFT JOIN universities new ON d.new_college_id = new.id
LEFT JOIN universities verifier ON d.verified_by = verifier.id;

-- ============================================
-- COMMENTS FOR DOCUMENTATION
-- ============================================

COMMENT ON TABLE universities IS 'Stores university/college information and credentials';
COMMENT ON TABLE students IS 'Stores student accounts with verification status and blockchain confirmation';
COMMENT ON TABLE documents IS 'Stores transfer documents between institutions';
COMMENT ON TABLE blockchain_transactions IS 'Tracks all blockchain transactions for audit trail';
COMMENT ON TABLE audit_log IS 'Audit trail for all system actions';

COMMENT ON COLUMN students.status IS 'pending: awaiting approval, approved: can use system, rejected: denied access';
COMMENT ON COLUMN students.student_verification_tx_hash IS 'Blockchain transaction confirming student is valid';
COMMENT ON COLUMN documents.blockchain_tx_hash IS 'Blockchain transaction confirming transfer approval';

-- ============================================
-- STORAGE BUCKETS (Create in Supabase Dashboard)
-- ============================================

-- You need to create these buckets in Supabase Dashboard:
-- 1. 'student-id-cards' - for student ID card uploads
-- 2. 'transfer-documents' - for transfer document uploads

-- Then set up storage policies:
-- - Students can upload to their own folders
-- - Universities can view documents related to them
-- - Public read for approved documents (optional)

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Additional composite indexes for common queries
CREATE INDEX idx_documents_college_status ON documents(new_college_id, status);
CREATE INDEX idx_students_college_status ON students(current_college_id, status);

-- ============================================
-- NOTES FOR IMPLEMENTATION
-- ============================================

/*
1. Password Hashing:
   - Use bcrypt to hash passwords before storing
   - Never store plain text passwords
   - Example: bcrypt.hash(password, 10)

2. Supabase Storage Setup:
   - Create two storage buckets: 'student-id-cards' and 'transfer-documents'
   - Set up appropriate access policies
   - Files will be uploaded via Supabase client SDK

3. Authentication:
   - Students: Use username/email + password
   - Universities: Use dropdown selection + password
   - Implement JWT tokens for session management

4. Blockchain Integration:
   - When student is approved → Record transaction in blockchain_transactions table
   - When transfer is approved → Record transaction in blockchain_transactions table
   - Store tx_hash in both the entity table and blockchain_transactions table

5. File Upload Flow:
   - Student uploads ID card → Store in Supabase Storage → Get URL → Save to students.id_card_url
   - Student uploads transfer doc → Store in Supabase Storage → Get URL → Save to documents.document_url

6. RLS Policies:
   - Currently set to allow all (true) for testing
   - In production, use Supabase Auth to properly restrict access
   - Students should only see their own data
   - Universities should only see students/documents related to them
*/
