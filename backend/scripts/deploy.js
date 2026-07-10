const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const Provenance = await ethers.getContractFactory("Provenance");
  const provenance = await Provenance.deploy();

  await provenance.waitForDeployment();

  const address = await provenance.getAddress();
  console.log(`Provenance contract deployed to: ${address}`);

  // Save the address to a file so backend can read it during tests
  const addressFilePath = path.join(__dirname, "../contract-address.txt");
  fs.writeFileSync(addressFilePath, address);
  console.log(`Address saved to ${addressFilePath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
