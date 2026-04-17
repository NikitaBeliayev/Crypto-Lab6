const hre = require("hardhat");

async function main() {
  if (hre.network.name === "mantleSepolia") {
    if (!process.env.PRIVATE_KEY) {
      throw new Error("Set PRIVATE_KEY in .env (see .env.example)");
    }
  }

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contract with account:", deployer.address);

  const MyToken = await hre.ethers.getContractFactory("MyToken");
  const myToken = await MyToken.deploy(hre.ethers.parseEther("1000000"));
  await myToken.waitForDeployment();

  const address = await myToken.getAddress();
  console.log("MyToken deployed to:", address);
  console.log("MantleScan (testnet):", `https://sepolia.mantlescan.xyz/address/${address}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
