require("dotenv").config();
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
    solidity: {
        compilers: [
            { version: "0.8.19" },
            { version: "0.8.20" }
        ]
    },
    networks: {
        sonic: {
            url: process.env.SONIC_RPC_URL || "https://rpc.blaze.soniclabs.com",
            accounts: process.env.SONIC_PRIVATE_KEY ? [process.env.SONIC_PRIVATE_KEY] : [],
        },
    },
    etherscan: {
        customChains: [
            {
                network: "sonic",
                chainId: 57054,
                urls: {
                    apiURL: "https://testnet.soniclabs.com/api",      // Sonic explorer API endpoint
                    browserURL: "https://testnet.soniclabs.com"       // Sonic explorer browser URL
                }
            }
        ],
        apiKey: {
            sonic: process.env.SONIC_EXPLORER_API_KEY || ""      // Set this in your .env if required
        }
    }
}; 