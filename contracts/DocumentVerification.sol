// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title DocumentVerification
 * @dev Simple smart contract for recording document verification on blockchain
 * Deploy this on Sepolia testnet using Remix IDE (remix.ethereum.org)
 */
contract DocumentVerification {
    
    struct Verification {
        bool exists;
        bool isApproved;
        string studentInfo;
        uint256 timestamp;
        address verifier;
    }
    
    // Mapping from document ID to verification details
    mapping(uint256 => Verification) public verifications;
    
    // Event emitted when a verification is recorded
    event VerificationRecorded(
        uint256 indexed docId,
        bool isApproved,
        address indexed verifier,
        uint256 timestamp
    );
    
    /**
     * @dev Record a document verification
     * @param docId The unique document ID
     * @param isApproved Whether the document was approved or rejected
     * @param studentInfo Student information (name and ID)
     */
    function recordVerification(
        uint256 docId,
        bool isApproved,
        string memory studentInfo
    ) public {
        require(!verifications[docId].exists, "Document already verified on blockchain");
        
        verifications[docId] = Verification({
            exists: true,
            isApproved: isApproved,
            studentInfo: studentInfo,
            timestamp: block.timestamp,
            verifier: msg.sender
        });
        
        emit VerificationRecorded(docId, isApproved, msg.sender, block.timestamp);
    }
    
    /**
     * @dev Get verification details for a document
     * @param docId The document ID to query
     */
    function getVerification(uint256 docId) public view returns (
        bool exists,
        bool isApproved,
        string memory studentInfo,
        uint256 timestamp,
        address verifier
    ) {
        Verification memory v = verifications[docId];
        return (v.exists, v.isApproved, v.studentInfo, v.timestamp, v.verifier);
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
