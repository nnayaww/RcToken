const hre = require("hardhat");

async function main() {
    const campaignAddress = process.env.CAMPAIGN_ADDRESS;
    const escrowAddress = process.env.ESCROW_ADDRESS;
    if (!campaignAddress || !escrowAddress) {
        throw new Error("Set CAMPAIGN_ADDRESS and ESCROW_ADDRESS in your .env file");
    }
    // Verify Campaign
    await hre.run("verify:verify", {
        address: campaignAddress,
        constructorArguments: [],
    });
    // Verify Escrow
    await hre.run("verify:verify", {
        address: escrowAddress,
        constructorArguments: [campaignAddress],
    });
    console.log("Verification complete.");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
}); 