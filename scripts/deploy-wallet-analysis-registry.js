const hre = require('hardhat');

async function main() {
  const factory = await hre.ethers.getContractFactory('WalletAnalysisRegistry');
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  console.log('WalletAnalysisRegistry deployed to:', await contract.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
