const { ethers } = require("hardhat");

async function main() {
    // Get the ContractFactory
    const PermissionChecker = await ethers.getContractFactory("PermissionChecker");

    // Deploy the contract
    const permissionChecker = await PermissionChecker.deploy();

    // Wait for deployment to complete
    await permissionChecker.deployed();

    console.log("PermissionChecker deployed to Kernel at:", permissionChecker.address);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    }); 