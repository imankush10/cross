// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title DocumentVerification
 * @dev Enhanced smart contract for recording student verifications and document transfers on blockchain
 * Supports two types of verifications:
 * 1. Student Verification - When university approves a new student registration
 * 2. Transfer Approval - When university approves a transfer document
 * Deploy this on Sepolia testnet using Remix IDE (remix.ethereum.org)
 */
contract DocumentVerification {
    
    // Verification types
    enum VerificationType {
        STUDENT_VERIFICATION,    // Type 0: Student registration approval
        TRANSFER_APPROVAL        // Type 1: Transfer document approval
    }
    
    struct Verification {
        bool exists;
        VerificationType verificationType;
        bool isApproved;
        string studentInfo;
        string universityInfo;
        uint256 timestamp;
        address verifier;
    }
    
    // Mapping from verification ID to verification details
    mapping(string => Verification) public verifications;
    
    // Counter for total verifications
    uint256 public totalVerifications;
    
    // Event emitted when a student verification is recorded
    event StudentVerified(
        string indexed verificationId,
        bool isApproved,
        string studentInfo,
        string universityInfo,
        address indexed verifier,
        uint256 timestamp
    );
    
    // Event emitted when a transfer is recorded
    event TransferApproved(
        string indexed verificationId,
        bool isApproved,
        string studentInfo,
        string transferInfo,
        address indexed verifier,
        uint256 timestamp
    );
    
    /**
     * @dev Record a student verification (when university approves student registration)
     * @param verificationId Unique ID (e.g., student UUID)
     * @param isApproved Whether the student was approved or rejected
     * @param studentInfo Student information (name, email, etc.)
     * @param universityInfo University information (name, ID)
     */
    function recordStudentVerification(
        string memory verificationId,
        bool isApproved,
        string memory studentInfo,
        string memory universityInfo
    ) public {
        require(!verifications[verificationId].exists, "Student already verified on blockchain");
        
        verifications[verificationId] = Verification({
            exists: true,
            verificationType: VerificationType.STUDENT_VERIFICATION,
            isApproved: isApproved,
            studentInfo: studentInfo,
            universityInfo: universityInfo,
            timestamp: block.timestamp,
            verifier: msg.sender
        });
        
        totalVerifications++;
        
        emit StudentVerified(
            verificationId,
            isApproved,
            studentInfo,
            universityInfo,
            msg.sender,
            block.timestamp
        );
    }
    
    /**
     * @dev Record a transfer approval (when university approves transfer document)
     * @param verificationId Unique ID (e.g., document UUID)
     * @param isApproved Whether the transfer was approved or rejected
     * @param studentInfo Student information
     * @param transferInfo Transfer details (from X to Y university)
     */
    function recordTransferApproval(
        string memory verificationId,
        bool isApproved,
        string memory studentInfo,
        string memory transferInfo
    ) public {
        require(!verifications[verificationId].exists, "Transfer already verified on blockchain");
        
        verifications[verificationId] = Verification({
            exists: true,
            verificationType: VerificationType.TRANSFER_APPROVAL,
            isApproved: isApproved,
            studentInfo: studentInfo,
            universityInfo: transferInfo,
            timestamp: block.timestamp,
            verifier: msg.sender
        });
        
        totalVerifications++;
        
        emit TransferApproved(
            verificationId,
            isApproved,
            studentInfo,
            transferInfo,
            msg.sender,
            block.timestamp
        );
    }
    
    /**
     * @dev Get verification details
     * @param verificationId The verification ID to query
     */
    function getVerification(string memory verificationId) public view returns (
        bool exists,
        uint8 verificationType,
        bool isApproved,
        string memory studentInfo,
        string memory universityInfo,
        uint256 timestamp,
        address verifier
    ) {
        Verification memory v = verifications[verificationId];
        return (
            v.exists,
            uint8(v.verificationType),
            v.isApproved,
            v.studentInfo,
            v.universityInfo,
            v.timestamp,
            v.verifier
        );
    }
    
    /**
     * @dev Check if a verification exists
     * @param verificationId The verification ID to check
     */
    function verificationExists(string memory verificationId) public view returns (bool) {
        return verifications[verificationId].exists;
    }
}

/*
 * DEPLOYMENT INSTRUCTIONS:
 * 
 * 1. Go to https://remix.ethereum.org
 * 2. Create a new file called "DocumentVerification.sol"
 * 3. Copy this entire contract code
 * 4. Compile with Solidity 0.8.0 or higher
 * 5. In MetaMask, switch to Sepolia Test Network
 * 6. Get free Sepolia ETH from: https://sepoliafaucet.com/
 * 7. In Remix, go to "Deploy & Run Transactions"
 * 8. Select "Injected Provider - MetaMask"
 * 9. Click "Deploy"
 * 10. Copy the deployed contract address
 * 11. Update CONTRACT_ADDRESS in app/utils/blockchain.js
 * 
 * That's it! Your contract is deployed on Sepolia testnet!
 */
