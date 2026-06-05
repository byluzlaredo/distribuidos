@echo off
REM Script para iniciar TODO automáticamente
REM ==========================================

echo.
echo ==========================================
echo Inicializando Sistema Blockchain
echo ==========================================
echo.

cd /d "C:\Users\byluz\Documents\Dustribuidos 6"

REM 1. Iniciar Hardhat Node
echo 1. Iniciando Blockchain Local...
start /d "C:\Users\byluz\Documents\Dustribuidos 6" powershell -NoExit -Command "npx hardhat node"

REM Esperar 5 segundos
timeout /t 5 /nobreak

REM 2. Desplegar Contrato
echo 2. Desplegando Smart Contract...
start /d "C:\Users\byluz\Documents\Dustribuidos 6" powershell -NoExit -Command "npm run deploy:local"

REM Esperar 5 segundos
timeout /t 5 /nobreak

REM 3. Iniciar Frontend
echo 3. Iniciando Frontend...
start /d "C:\Users\byluz\Documents\Dustribuidos 6\frontend" powershell -NoExit -Command "npm run dev"

REM Esperar 3 segundos
timeout /t 3 /nobreak

REM 4. Abrir navegador
echo 4. Abriendo navegador...
timeout /t 2 /nobreak
start http://localhost:5173

echo.
echo ==========================================
echo TODO LISTO!
echo ==========================================
echo.
echo Se abrieron 3 ventanas:
echo   1. Hardhat Node (Blockchain en 8545)
echo   2. Deploy Script (Contrato)
echo   3. Frontend (http://localhost:5173)
echo.
echo PROXIMOS PASOS:
echo   - MetaMask: Agregar red http://127.0.0.1:8545
echo   - Chain ID: 31337
echo   - Conectar primera cuenta
echo   - Haz click en "Conectar MetaMask"
echo.
pause
