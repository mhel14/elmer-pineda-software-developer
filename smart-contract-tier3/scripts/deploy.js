const hre = require("hardhat");

async function main() {
    const [deployer] = await hre.ethers.getSigners();

    if (!deployer) {
        console.error("❌ Error: No account found. Please check your .env file and ensure PRIVATE_KEY is set.");
        process.exit(1);
    }

    console.log("Deploying contracts with the account:", deployer.address);

    const initialSupply = hre.ethers.parseUnits("1000000", 18); // 1 million tokens
    const token = await hre.ethers.deployContract("TokeNiMhel", [initialSupply]);

    await token.waitForDeployment();

    console.log("TokeNiMhel deployed to:", await token.getAddress());
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
