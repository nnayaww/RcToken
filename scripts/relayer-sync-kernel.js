const { ethers } = require('ethers');
require('dotenv').config();

// --- CONFIG ---
const SONIC_RPC_URL = process.env.SONIC_RPC_URL;
const KERNEL_RPC_URL = process.env.KERNEL_RPC_URL;
const CAMPAIGN_ADDRESS = process.env.CAMPAIGN_ADDRESS;
const CAMPAIGN_ABI = require('../artifacts/contracts/Campaign.sol/Campaign.json').abi;
const PERMISSION_CHECKER_ADDRESS = process.env.PERMISSION_CHECKER_ADDRESS;
const PERMISSION_CHECKER_ABI = [
    {
        "inputs": [
            { "name": "campaignId", "type": "uint256" },
            { "name": "donor", "type": "address" },
            { "name": "amount", "type": "uint256" }
        ],
        "name": "recordDonation",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    }
];
const KERNEL_OWNER_KEY = process.env.KERNEL_OWNER_KEY;

async function main() {
    // Connect to Sonic and Kernel
    const sonicProvider = new ethers.JsonRpcProvider(SONIC_RPC_URL);
    const kernelProvider = new ethers.JsonRpcProvider(KERNEL_RPC_URL);
    const kernelWallet = new ethers.Wallet(KERNEL_OWNER_KEY, kernelProvider);

    // Campaign contract on Sonic
    const campaign = new ethers.Contract(CAMPAIGN_ADDRESS, CAMPAIGN_ABI, sonicProvider);
    // PermissionChecker contract on Kernel
    const permissionChecker = new ethers.Contract(PERMISSION_CHECKER_ADDRESS, PERMISSION_CHECKER_ABI, kernelWallet);

    // Listen for Donation events
    campaign.on('Donation', async (campaignId, donor, amount, event) => {
        try {
            console.log(`Detected donation: campaignId=${campaignId}, donor=${donor}, amount=${amount}`);
            // Call recordDonation on Kernel
            const tx = await permissionChecker.recordDonation(campaignId, donor, amount);
            await tx.wait();
            console.log('Kernel sync successful:', tx.hash);
        } catch (err) {
            console.error('Kernel sync failed:', err);
        }
    });

    console.log('Relayer is running. Listening for donations on Sonic...');
}

main().catch(console.error); 