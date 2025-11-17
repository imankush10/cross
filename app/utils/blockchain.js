// app/utils/blockchain.js
// Simple blockchain utility for document verification on Sepolia testnet

import { ethers } from "ethers";

// Sepolia testnet configuration
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL =
  "https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161"; // Public Infura endpoint

// Updated Contract ABI for enhanced DocumentVerification contract
// Supports two types of verifications: Student Verification and Transfer Approval
export const CONTRACT_ABI = [
  {
    inputs: [
      { internalType: "string", name: "verificationId", type: "string" },
      { internalType: "bool", name: "isApproved", type: "bool" },
      { internalType: "string", name: "studentInfo", type: "string" },
      { internalType: "string", name: "universityInfo", type: "string" },
    ],
    name: "recordStudentVerification",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "string", name: "verificationId", type: "string" },
      { internalType: "bool", name: "isApproved", type: "bool" },
      { internalType: "string", name: "studentInfo", type: "string" },
      { internalType: "string", name: "transferInfo", type: "string" },
    ],
    name: "recordTransferApproval",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "string", name: "verificationId", type: "string" },
    ],
    name: "getVerification",
    outputs: [
      { internalType: "bool", name: "exists", type: "bool" },
      { internalType: "uint8", name: "verificationType", type: "uint8" },
      { internalType: "bool", name: "isApproved", type: "bool" },
      { internalType: "string", name: "studentInfo", type: "string" },
      { internalType: "string", name: "universityInfo", type: "string" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
      { internalType: "address", name: "verifier", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "string", name: "verificationId", type: "string" },
    ],
    name: "verificationExists",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "totalVerifications",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "verificationId",
        type: "string",
      },
      {
        indexed: false,
        internalType: "bool",
        name: "isApproved",
        type: "bool",
      },
      {
        indexed: false,
        internalType: "string",
        name: "studentInfo",
        type: "string",
      },
      {
        indexed: false,
        internalType: "string",
        name: "universityInfo",
        type: "string",
      },
      {
        indexed: true,
        internalType: "address",
        name: "verifier",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "timestamp",
        type: "uint256",
      },
    ],
    name: "StudentVerified",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "verificationId",
        type: "string",
      },
      {
        indexed: false,
        internalType: "bool",
        name: "isApproved",
        type: "bool",
      },
      {
        indexed: false,
        internalType: "string",
        name: "studentInfo",
        type: "string",
      },
      {
        indexed: false,
        internalType: "string",
        name: "transferInfo",
        type: "string",
      },
      {
        indexed: true,
        internalType: "address",
        name: "verifier",
        type: "address",
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "timestamp",
        type: "uint256",
      },
    ],
    name: "TransferApproved",
    type: "event",
  },
];

// Deployed contract address on Sepolia
// Deployed: Nov 17, 2025 | Block: 9644230 | TX: 0xd7d8953e80e6ac7d0919668c79dd312bd0f45b3fe97656b8c1faeef9df67ec39
export const CONTRACT_ADDRESS = "0xc44da5d817b283e20e193e5099848ac213f0befb";

/**
 * Check if MetaMask is installed
 */
export const isMetaMaskInstalled = () => {
  return (
    typeof window !== "undefined" &&
    typeof window.ethereum !== "undefined" &&
    window.ethereum.isMetaMask
  );
};

/**
 * Check if Phantom is installed
 */
export const isPhantomInstalled = () => {
  return (
    typeof window !== "undefined" &&
    typeof window.phantom !== "undefined" &&
    typeof window.phantom.ethereum !== "undefined"
  );
};

/**
 * Check if any compatible wallet is installed
 */
export const isWalletInstalled = () => {
  return isMetaMaskInstalled() || isPhantomInstalled();
};

/**
 * Get the appropriate provider (MetaMask or Phantom)
 */
export const getProvider = () => {
  if (typeof window === "undefined") return null;

  // Check for Phantom first (if user prefers it)
  if (isPhantomInstalled()) {
    console.log("Using Phantom wallet");
    return window.phantom.ethereum;
  }

  // Fallback to MetaMask
  if (isMetaMaskInstalled()) {
    console.log("Using MetaMask wallet");
    return window.ethereum;
  }

  return null;
};

/**
 * Connect to wallet (MetaMask or Phantom)
 */
export const connectWallet = async () => {
  const provider = getProvider();

  if (!provider) {
    throw new Error(
      "No compatible wallet found. Please install MetaMask or Phantom wallet."
    );
  }

  const walletName = isPhantomInstalled() ? "Phantom" : "MetaMask";

  try {
    // Request account access
    const accounts = await provider.request({
      method: "eth_requestAccounts",
    });

    console.log(`Connected to ${walletName}:`, accounts[0]);

    // Check if on Sepolia network
    const chainId = await provider.request({ method: "eth_chainId" });

    if (parseInt(chainId, 16) !== SEPOLIA_CHAIN_ID) {
      // Try to switch to Sepolia
      try {
        await provider.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}` }],
        });
        console.log(`Switched ${walletName} to Sepolia network`);
      } catch (switchError) {
        // If Sepolia is not added, add it
        if (switchError.code === 4902) {
          console.log(`Adding Sepolia network to ${walletName}...`);
          await provider.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: `0x${SEPOLIA_CHAIN_ID.toString(16)}`,
                chainName: "Sepolia Test Network",
                nativeCurrency: {
                  name: "Sepolia ETH",
                  symbol: "ETH",
                  decimals: 18,
                },
                rpcUrls: [SEPOLIA_RPC_URL],
                blockExplorerUrls: ["https://sepolia.etherscan.io/"],
              },
            ],
          });
          console.log(`Sepolia network added to ${walletName}`);
        } else {
          throw switchError;
        }
      }
    }

    return accounts[0];
  } catch (error) {
    console.error(`Error connecting to ${walletName}:`, error);
    throw error;
  }
};

/**
 * Get the current connected wallet address
 */
export const getCurrentWallet = async () => {
  const provider = getProvider();

  if (!provider) {
    return null;
  }

  try {
    const accounts = await provider.request({ method: "eth_accounts" });
    return accounts[0] || null;
  } catch (error) {
    console.error("Error getting current wallet:", error);
    return null;
  }
};

/**
 * Get the name of the connected wallet
 */
export const getWalletName = () => {
  if (isPhantomInstalled()) return "Phantom";
  if (isMetaMaskInstalled()) return "MetaMask";
  return "Unknown";
};

/**
 * Record a student verification on the blockchain (Transaction Type 1)
 * Called when university admin approves a new student registration
 * @param {string} studentId - Student UUID from database
 * @param {boolean} isApproved - Whether the student was approved
 * @param {string} studentInfo - Student information (name, email)
 * @param {string} universityInfo - University information (name, ID)
 * @returns {Promise<{success: boolean, txHash?: string, error?: string}>}
 */
export const recordStudentVerificationOnBlockchain = async (
  studentId,
  isApproved,
  studentInfo,
  universityInfo
) => {
  try {
    const walletProvider = getProvider();

    if (!walletProvider) {
      return {
        success: false,
        error:
          "No wallet installed. Verification recorded locally only. Install MetaMask or Phantom.",
      };
    }

    // Get the provider and signer
    const provider = new ethers.providers.Web3Provider(walletProvider);
    const signer = provider.getSigner();

    // Create contract instance
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      signer
    );

    console.log("Recording student verification on blockchain...", {
      studentId,
      isApproved,
      studentInfo,
      universityInfo,
    });

    // Send transaction
    const tx = await contract.recordStudentVerification(
      studentId,
      isApproved,
      studentInfo,
      universityInfo
    );

    console.log("Student verification transaction sent:", tx.hash);

    // Wait for confirmation
    const receipt = await tx.wait();

    console.log("Student verification confirmed:", receipt);

    return {
      success: true,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    };
  } catch (error) {
    console.error("Blockchain error (student verification):", error);

    // User rejected the transaction
    if (error.code === 4001 || error.code === "ACTION_REJECTED") {
      return {
        success: false,
        error:
          "Transaction rejected by user. Verification recorded locally only.",
      };
    }

    // Insufficient funds
    if (error.code === "INSUFFICIENT_FUNDS") {
      return {
        success: false,
        error:
          "Insufficient Sepolia ETH. Get free test ETH from faucet. Verification recorded locally.",
      };
    }

    return {
      success: false,
      error: `Blockchain error: ${error.message}. Verification recorded locally.`,
    };
  }
};

/**
 * Record a transfer approval on the blockchain (Transaction Type 2)
 * Called when university admin approves a transfer document
 * @param {string} documentId - Document UUID from database
 * @param {boolean} isApproved - Whether the transfer was approved
 * @param {string} studentInfo - Student information
 * @param {string} transferInfo - Transfer details (from X to Y university)
 * @returns {Promise<{success: boolean, txHash?: string, error?: string}>}
 */
export const recordTransferApprovalOnBlockchain = async (
  documentId,
  isApproved,
  studentInfo,
  transferInfo
) => {
  try {
    const walletProvider = getProvider();

    if (!walletProvider) {
      return {
        success: false,
        error:
          "No wallet installed. Verification recorded locally only. Install MetaMask or Phantom.",
      };
    }

    // Get the provider and signer
    const provider = new ethers.providers.Web3Provider(walletProvider);
    const signer = provider.getSigner();

    // Create contract instance
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      signer
    );

    console.log("Recording transfer approval on blockchain...", {
      documentId,
      isApproved,
      studentInfo,
      transferInfo,
    });

    // Send transaction
    const tx = await contract.recordTransferApproval(
      documentId,
      isApproved,
      studentInfo,
      transferInfo
    );

    console.log("Transfer approval transaction sent:", tx.hash);

    // Wait for confirmation
    const receipt = await tx.wait();

    console.log("Transfer approval confirmed:", receipt);

    return {
      success: true,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    };
  } catch (error) {
    console.error("Blockchain error (transfer approval):", error);

    // User rejected the transaction
    if (error.code === 4001 || error.code === "ACTION_REJECTED") {
      return {
        success: false,
        error:
          "Transaction rejected by user. Verification recorded locally only.",
      };
    }

    // Insufficient funds
    if (error.code === "INSUFFICIENT_FUNDS") {
      return {
        success: false,
        error:
          "Insufficient Sepolia ETH. Get free test ETH from faucet. Verification recorded locally.",
      };
    }

    return {
      success: false,
      error: `Blockchain error: ${error.message}. Verification recorded locally.`,
    };
  }
};

/**
 * @deprecated Use recordStudentVerificationOnBlockchain or recordTransferApprovalOnBlockchain instead
 * Legacy function kept for backwards compatibility
 */
export const recordVerificationOnBlockchain = async (
  docId,
  isApproved,
  studentInfo
) => {
  console.warn(
    "recordVerificationOnBlockchain is deprecated. Use recordStudentVerificationOnBlockchain or recordTransferApprovalOnBlockchain instead."
  );
  // Fallback to transfer approval for legacy code
  return recordTransferApprovalOnBlockchain(
    docId.toString(),
    isApproved,
    studentInfo,
    "Legacy verification"
  );
};

/**
 * Get Etherscan URL for a transaction
 */
export const getEtherscanUrl = (txHash) => {
  return `https://sepolia.etherscan.io/tx/${txHash}`;
};

/**
 * Get Etherscan URL for contract
 */
export const getContractUrl = () => {
  return `https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`;
};

/**
 * Verify if a verification exists on blockchain and get details
 * @param {string} verificationId - Verification ID (student ID or document ID)
 */
export const getVerificationFromBlockchain = async (verificationId) => {
  try {
    const provider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      provider
    );

    const result = await contract.getVerification(verificationId);

    return {
      exists: result.exists,
      verificationType: result.verificationType, // 0 = Student, 1 = Transfer
      isApproved: result.isApproved,
      studentInfo: result.studentInfo,
      universityInfo: result.universityInfo,
      timestamp: result.timestamp.toNumber(),
      verifier: result.verifier,
    };
  } catch (error) {
    console.error("Error reading from blockchain:", error);
    return null;
  }
};

/**
 * Check if a verification exists on blockchain
 * @param {string} verificationId - Verification ID to check
 */
export const verificationExistsOnBlockchain = async (verificationId) => {
  try {
    const provider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      provider
    );

    const exists = await contract.verificationExists(verificationId);
    return exists;
  } catch (error) {
    console.error("Error checking blockchain:", error);
    return false;
  }
};
