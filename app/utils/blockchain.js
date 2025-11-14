// app/utils/blockchain.js
// Simple blockchain utility for document verification on Sepolia testnet

import { ethers } from "ethers";

// Sepolia testnet configuration
export const SEPOLIA_CHAIN_ID = 11155111;
export const SEPOLIA_RPC_URL =
  "https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161"; // Public Infura endpoint

// Simple Document Verification Contract ABI
// This contract has a single function: recordVerification(docId, status, studentAddress)
export const CONTRACT_ABI = [
  {
    inputs: [
      { internalType: "uint256", name: "docId", type: "uint256" },
      { internalType: "bool", name: "isApproved", type: "bool" },
      { internalType: "string", name: "studentInfo", type: "string" },
    ],
    name: "recordVerification",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "docId", type: "uint256" }],
    name: "getVerification",
    outputs: [
      { internalType: "bool", name: "exists", type: "bool" },
      { internalType: "bool", name: "isApproved", type: "bool" },
      { internalType: "string", name: "studentInfo", type: "string" },
      { internalType: "uint256", name: "timestamp", type: "uint256" },
      { internalType: "address", name: "verifier", type: "address" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "uint256",
        name: "docId",
        type: "uint256",
      },
      {
        indexed: false,
        internalType: "bool",
        name: "isApproved",
        type: "bool",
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
    name: "VerificationRecorded",
    type: "event",
  },
];

// Deployed contract address on Sepolia (you'll need to deploy this or use a pre-deployed one)
// For demo purposes, I'll provide a placeholder. You can deploy your own contract easily.
export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3"; // PLACEHOLDER - Deploy your own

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
 * Record a document verification on the blockchain
 * @param {number} docId - Document ID
 * @param {boolean} isApproved - Whether the document was approved
 * @param {string} studentInfo - Student information (name, ID)
 * @returns {Promise<{success: boolean, txHash?: string, error?: string}>}
 */
export const recordVerificationOnBlockchain = async (
  docId,
  isApproved,
  studentInfo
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

    // Send transaction
    const tx = await contract.recordVerification(
      docId,
      isApproved,
      studentInfo
    );

    console.log("Transaction sent:", tx.hash);

    // Wait for confirmation (you can make this optional for better UX)
    const receipt = await tx.wait();

    console.log("Transaction confirmed:", receipt);

    return {
      success: true,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
    };
  } catch (error) {
    console.error("Blockchain error:", error);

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
 * Verify if a document exists on blockchain
 */
export const getVerificationFromBlockchain = async (docId) => {
  try {
    const provider = new ethers.providers.JsonRpcProvider(SEPOLIA_RPC_URL);
    const contract = new ethers.Contract(
      CONTRACT_ADDRESS,
      CONTRACT_ABI,
      provider
    );

    const result = await contract.getVerification(docId);

    return {
      exists: result.exists,
      isApproved: result.isApproved,
      studentInfo: result.studentInfo,
      timestamp: result.timestamp.toNumber(),
      verifier: result.verifier,
    };
  } catch (error) {
    console.error("Error reading from blockchain:", error);
    return null;
  }
};
