# Script para iniciar TODO automáticamente
# ===========================================

Write-Host "==========================================" -ForegroundColor Green
Write-Host "Inicializando Sistema Blockchain..." -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green

$projectPath = "C:\Users\byluz\Documents\Dustribuidos 6"

# 1. Iniciar Hardhat Node en una nueva ventana
Write-Host ""
Write-Host "1. Iniciando Blockchain Local (Hardhat Node)..." -ForegroundColor Cyan
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$projectPath'; npx hardhat node" -WindowStyle Normal

# Esperar a que la blockchain inicie
Start-Sleep -Seconds 5

# 2. Desplegar el contrato en una nueva ventana
Write-Host ""
Write-Host "2. Desplegando Smart Contract..." -ForegroundColor Cyan
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$projectPath'; npm run deploy:local" -WindowStyle Normal

# Esperar al despliegue
Start-Sleep -Seconds 5

# 3. Iniciar Frontend en una nueva ventana
Write-Host ""
Write-Host "3. Iniciando Frontend (Vite)..." -ForegroundColor Cyan
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd '$projectPath\frontend'; npm run dev" -WindowStyle Normal

# Esperar a que el frontend inicie
Start-Sleep -Seconds 3

# 4. Abrir navegador automáticamente
Write-Host ""
Write-Host "4. Abriendo navegador en http://localhost:5173..." -ForegroundColor Cyan
Start-Sleep -Seconds 2
Start-Process "http://localhost:5173"

# Información final
Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host "TODO LISTO!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Se abrieron 3 terminales:" -ForegroundColor Yellow
Write-Host "  1. Hardhat Node (Blockchain)" -ForegroundColor Yellow
Write-Host "  2. Deploy Script (Contrato)" -ForegroundColor Yellow
Write-Host "  3. Frontend (http://localhost:5173)" -ForegroundColor Yellow
Write-Host ""
Write-Host "El navegador se abrirá automáticamente..." -ForegroundColor Yellow
Write-Host ""
Write-Host "INSTRUCCIONES METAMASK:" -ForegroundColor Magenta
Write-Host "  1. Abre MetaMask" -ForegroundColor Magenta
Write-Host "  2. Agregar red: http://127.0.0.1:8545 (Chain ID: 31337)" -ForegroundColor Magenta
Write-Host "  3. Conecta la primera cuenta (0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266)" -ForegroundColor Magenta
Write-Host "  4. Haz click en 'Conectar MetaMask' en la app" -ForegroundColor Magenta
Write-Host ""
Write-Host "¡Listo para emitir, verificar y revocar certificados!" -ForegroundColor Green
Write-Host ""
