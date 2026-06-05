// scripts/deploy.js
const hre = require("hardhat");

async function main() {
  const Certificacion = await hre.ethers.getContractFactory("CertificacionAcademica");
  const certificacion = await Certificacion.deploy();
  await certificacion.waitForDeployment();
  console.log("Contract deployed to:", certificacion.target);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
