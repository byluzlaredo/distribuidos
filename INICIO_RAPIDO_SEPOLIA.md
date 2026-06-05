╔════════════════════════════════════════════════════════════════════════════╗
║                        INICIO RÁPIDO SEPOLIA                               ║
║                   (Lee esto primero, 10 minutos)                           ║
╚════════════════════════════════════════════════════════════════════════════╝


QUÉ NECESITAS:
════════════════════════════════════════════════════════════════════════════

1. Node.js instalado: https://nodejs.org/
2. MetaMask extensión: https://metamask.io/
3. Sepolia ETH gratis: https://sepoliafaucet.com/
4. API de Alchemy o Infura (gratis): https://www.alchemy.com/ o https://infura.io/


PASO A PASO:
════════════════════════════════════════════════════════════════════════════

┌─ PASO 1: OBTENER APIs
│
│  Alchemy:
│  ───────
│  1. Ve a https://www.alchemy.com/
│  2. Crea cuenta (gratis)
│  3. Click "Create App"
│  4. Network: Ethereum → Sepolia
│  5. Click "View Details"
│  6. Copia la URL bajo "HTTPS"
│     (Debe verse así: https://eth-sepolia.g.alchemy.com/v2/TU_API_KEY)
│
│  Guárdala, la necesitarás en el .env
│
├─ PASO 2: OBTENER PRIVATE KEY
│
│  MetaMask:
│  ─────────
│  1. Abre MetaMask en tu navegador
│  2. Click en ícono de cuenta (arriba derecha)
│  3. Click "Account Details"
│  4. Click "Show Private Key"
│  5. Copia el texto (64 caracteres)
│
│  Guárdalo, lo necesitarás en el .env
│
├─ PASO 3: CREAR ARCHIVO .env
│
│  1. En la carpeta del proyecto, abre Notepad
│  2. Copia ESTO:
│     
│     VITE_CONTRACT_ADDRESS=0x...
│     SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/TU_API_AQUI
│     PRIVATE_KEY=TU_PRIVATE_KEY_AQUI
│
│  3. Reemplaza:
│     - TU_API_AQUI → Lo que copiaste de Alchemy
│     - TU_PRIVATE_KEY_AQUI → Lo que copiaste de MetaMask
│
│  4. Guarda como ".env" (sin extensión)
│     En la misma carpeta que "package.json"
│
├─ PASO 4: INSTALAR DEPENDENCIAS
│
│  En PowerShell (en la carpeta del proyecto):
│  
│  npm install
│  cd frontend && npm install && cd ..
│
│  (Espera a que termine)
│
├─ PASO 5: DESPLEGAR CONTRATO
│
│  En PowerShell:
│  
│  npm run deploy:sepolia
│
│  IMPORTANTE: Espera a que termine
│  Verás algo como:
│  
│    Dirección del contrato: 0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
│
│  COPIA ESA DIRECCIÓN (sin el ":" al final)
│
├─ PASO 6: ACTUALIZAR .env
│
│  Abre el archivo .env de nuevo:
│  
│  Cambio:
│    VITE_CONTRACT_ADDRESS=0x...
│  
│  Por:
│    VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
│
│  (Usa la dirección que copiaste en PASO 5)
│
│  Guarda el archivo
│
├─ PASO 7: CONSEGUIR SEPOLIA ETH
│
│  Necesitas ETH para pagar el gas del despliegue
│
│  Opción 1: sepoliafaucet.com (MEJOR)
│  ──────────
│  1. Ve a https://sepoliafaucet.com/
│  2. Pega tu dirección de MetaMask (0x...)
│  3. Haz clic en el botón
│  4. Espera 1-2 minutos
│  5. Verás el ETH en MetaMask
│
│  Opción 2: Alchemy faucet
│  ────────────────────────
│  1. Ve a https://www.alchemy.com/faucets/ethereum-sepolia
│  2. Pega tu dirección
│  3. Haz clic en "Send me ETH"
│
├─ PASO 8: INICIAR FRONTEND
│
│  En PowerShell:
│  
│  cd frontend
│  npm run dev
│
│  Verás algo como:
│  
│    ➜  Local:   http://localhost:5173/
│
│  Abre esa URL en tu navegador
│
└─ PASO 9: CONECTAR METAMASK
│
│  En la página:
│  
│  1. Haz click en "Conectar MetaMask"
│  2. Confirma en el popup de MetaMask
│  3. Verás tu dirección: 0xf39Fd6...
│  4. Ves "✓ Emisor Autorizado"
│
│  ¡Listo! Ahora puedes:
│  • Emitir certificados
│  • Verificar certificados
│  • Revocar certificados


RESUMEN DE ARCHIVOS IMPORTANTES:
════════════════════════════════════════════════════════════════════════════

.env                    → Tus credenciales (SECRETO, no subir a GitHub)
.env.template           → Plantilla de referencia
.env.example            → Otro ejemplo
hardhat.config.js       → Configuración (automática)
COMANDOS.txt            → Comandos exactos para copy-paste
CREDENCIALES.txt        → Dónde obtener APIs
SETUP.md                → Guía detallada


TROUBLESHOOTING:
════════════════════════════════════════════════════════════════════════════

P: "Error: SEPOLIA_RPC_URL not configured"
R: Verifica que .env esté en la carpeta raíz (misma que package.json)
   Verifica que SEPOLIA_RPC_URL tenga una URL real (no "https://eth-sepolia...")

P: "Error: insufficient funds"
R: Ve a sepoliafaucet.com y consigue Sepolia ETH gratis

P: "Error: Cannot read ethereum from window"
R: MetaMask no está instalado o no está conectado al navegador

P: "Contract address 0x... not found"
R: Ejecuta npm run deploy:sepolia primero
   Copia la dirección que te devuelva
   Actualiza VITE_CONTRACT_ADDRESS en .env

P: "MetaMask no se conecta"
R: Recarga la página (F5)
   Asegúrate de estar en red "Sepolia"
   Verifica que tengas MetaMask instalado


PRUEBA QUE FUNCIONA:
════════════════════════════════════════════════════════════════════════════

✓ Frontend abre en http://localhost:5173
✓ Puedes clickear "Conectar MetaMask"
✓ Ves tu dirección de billetera
✓ Ves "✓ Emisor Autorizado"
✓ Panel "Gestión Universitaria" visible
✓ Panel "Verificación Pública" funciona


SIGUIENTES PASOS:
════════════════════════════════════════════════════════════════════════════

1. Emite un certificado (Panel Gestión)
   → Llenan: Nombre, Código, PDF
   → Click: "Emitir Certificado"

2. Verifica el certificado (Panel Verificación)
   → Carga el mismo PDF
   → Debe aparecer banner VERDE

3. Revoca un certificado (Panel Gestión)
   → Cargas PDF o pegas hash
   → Escribes motivo
   → Click: "Revocar"

4. Verifica que ahora está revocado
   → Panel Verificación
   → Banner ROJO con motivo


DOCUMENTACIÓN COMPLETA:
════════════════════════════════════════════════════════════════════════════

Este archivo:           INICIO_RAPIDO_SEPOLIA.md (estás aquí)
Guía de credenciales:   CREDENCIALES.txt
Comandos copy-paste:    COMANDOS.txt
Guía detallada:         SETUP.md
Documentación completa: README.md
Arquitectura:           docs/SISTEMAS_DISTRIBUIDOS.md


¿LISTO?
════════════════════════════════════════════════════════════════════════════

Sigue los 9 pasos de arriba y en 10-15 minutos tendrás todo funcionando.

¿Dudas? Lee CREDENCIALES.txt o COMANDOS.txt

¡A codificar! 🚀

