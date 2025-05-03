const hre = require("hardhat");

async function main() {
    const Campaign = await hre.ethers.getContractFactory("Campaign");
    const campaign = await Campaign.deploy();
    await campaign.waitForDeployment();
    console.log("Campaign deployed to:", await campaign.getAddress());

    const Escrow = await hre.ethers.getContractFactory("Escrow");
    const escrow = await Escrow.deploy(await campaign.getAddress());
    await escrow.waitForDeployment();
    console.log("Escrow deployed to:", await escrow.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
}); 