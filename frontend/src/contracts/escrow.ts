// Escrow contract ABI and address for frontend integration
export const ESCROW_ADDRESS = "0xcdD4b4ddf3b47d9c635b9a891CfE9a3D98E9cb09";

export const ESCROW_ABI = [
  {
    "inputs": [
      { "internalType": "address", "name": "_campaignContract", "type": "address" }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  { "anonymous": false, "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "indexed": true, "internalType": "uint256", "name": "milestoneId", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" }
    ], "name": "FundsReleased", "type": "event" },
  { "anonymous": false, "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "indexed": true, "internalType": "uint256", "name": "milestoneId", "type": "uint256" },
      { "indexed": true, "internalType": "address", "name": "donor", "type": "address" }
    ], "name": "MilestoneApproved", "type": "event" },
  { "anonymous": false, "inputs": [
      { "indexed": true, "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "indexed": true, "internalType": "uint256", "name": "milestoneId", "type": "uint256" },
      { "indexed": false, "internalType": "string", "name": "description", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" }
    ], "name": "MilestoneRequested", "type": "event" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "internalType": "uint256", "name": "milestoneId", "type": "uint256" }
    ], "name": "approveMilestone", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [], "name": "campaignContract", "outputs": [
      { "internalType": "address", "name": "", "type": "address" }
    ], "stateMutability": "view", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" }
    ], "name": "getDonorCount", "outputs": [
      { "internalType": "uint256", "name": "count", "type": "uint256" }
    ], "stateMutability": "view", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" }
    ], "name": "getMilestones", "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ], "stateMutability": "view", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" },
      { "internalType": "address", "name": "", "type": "address" }
    ], "name": "isDonor", "outputs": [
      { "internalType": "bool", "name": "", "type": "bool" }
    ], "stateMutability": "view", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" },
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ], "name": "milestones", "outputs": [
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "bool", "name": "requested", "type": "bool" },
      { "internalType": "bool", "name": "released", "type": "bool" },
      { "internalType": "uint256", "name": "approvals", "type": "uint256" },
      { "internalType": "uint256", "name": "requestTime", "type": "uint256" }
    ], "stateMutability": "view", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "internalType": "address", "name": "donor", "type": "address" }
    ], "name": "registerDonor", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "internalType": "uint256", "name": "milestoneId", "type": "uint256" }
    ], "name": "releaseMilestoneFunds", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "internalType": "uint256", "name": "milestoneId", "type": "uint256" }
    ], "name": "getMilestone", "outputs": [
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "bool", "name": "requested", "type": "bool" },
      { "internalType": "bool", "name": "released", "type": "bool" },
      { "internalType": "uint256", "name": "approvals", "type": "uint256" },
      { "internalType": "uint256", "name": "requestTime", "type": "uint256" }
    ], "stateMutability": "view", "type": "function" },
  { "inputs": [
      { "internalType": "uint256", "name": "campaignId", "type": "uint256" },
      { "internalType": "string", "name": "description", "type": "string" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ], "name": "requestMilestone", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [], "name": "votingPeriod", "outputs": [
      { "internalType": "uint256", "name": "", "type": "uint256" }
    ], "stateMutability": "view", "type": "function" }
]; 