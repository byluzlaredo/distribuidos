import hre from "hardhat";

async function main() {
  console.log("=".repeat(60));
  console.log("Iniciando despliegue del contrato CertificacionAcademica...");
  console.log("=".repeat(60));

  const [deployer] = await hre.ethers.getSigners();
  console.log("\nCuenta de despliegue:", deployer.address);

  const balance = await deployer.provider.getBalance(deployer.address);
  console.log("Balance de la cuenta:", hre.ethers.formatEther(balance), "ETH");

  console.log("\nCompilando contrato CertificacionAcademica...");
  const CertificacionAcademica = await hre.ethers.getContractFactory("CertificacionAcademica");

  console.log("Desplegando contrato en la blockchain...");
  const certificacionAcademica = await CertificacionAcademica.deploy();

  console.log("Esperando confirmación de la transacción en la blockchain...");
  const deploymentTx = await certificacionAcademica.deploymentTransaction();
  
  if (deploymentTx) {
    const receipt = await deploymentTx.wait();
    console.log("✓ Transacción confirmada en bloque:", receipt.blockNumber);
    console.log("✓ Hash de la transacción:", receipt.hash);
    console.log("✓ Gas utilizado:", receipt.gasUsed.toString());
  }

  const contractAddress = await certificacionAcademica.getAddress();
  
  console.log("\n" + "=".repeat(60));
  console.log("CONTRATO DESPLEGADO EXITOSAMENTE");
  console.log("=".repeat(60));
  console.log("\nDirección del contrato:", contractAddress);
  console.log("Red:", hre.network.name);
  console.log("Propietario (Owner):", deployer.address);
  
  console.log("\nGuarde esta información para conectar su frontend:");
  console.log(`CONTRACT_ADDRESS=${contractAddress}`);
  console.log(`NETWORK_ID=${(await deployer.provider.getNetwork()).chainId}`);
  
  console.log("\n" + "=".repeat(60));

  return contractAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Error durante el despliegue:", error);
    process.exit(1);
  });
