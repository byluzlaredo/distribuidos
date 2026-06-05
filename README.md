# 🏫 Sistema de Certificación Académica Blockchain

**Sistema Distribuido para Universidades Bolivianas**

---

## 🚀 INICIO RÁPIDO (Lee esto primero)

⏱️ **Si tienes 10 minutos:**
→ Lee [INICIO_RAPIDO_SEPOLIA.md](INICIO_RAPIDO_SEPOLIA.md)

📝 **Para obtener APIs:**
→ Lee [DONDE_PONER_CREDENCIALES.txt](DONDE_PONER_CREDENCIALES.txt)

💻 **Para copiar comandos:**
→ Lee [COMANDOS.txt](COMANDOS.txt)

🔑 **Para entender credenciales:**
→ Lee [CREDENCIALES.txt](CREDENCIALES.txt)

---

## 📋 Descripción

Este proyecto implementa un sistema completo de certificación académica basado en blockchain y Ethereum. Los certificados se registran en una red distribuida, garantizando su autenticidad, integridad e inmutabilidad mediante criptografía SHA-256 y consenso distribuido.

### Características Principales

✅ **Smart Contract en Solidity 0.8.19** - Gestión completa de ciclo de vida de certificados  
✅ **Frontend React Modern** - SPA con Tailwind CSS  
✅ **MetaMask Integration** - Conexión segura a billetera del usuario  
✅ **Web Crypto API** - Cálculo de hashes SHA-256 localmente  
✅ **Hardhat Development** - Entorno profesional de desarrollo blockchain  
✅ **Arquitectura Distribuida** - Implementa todos los conceptos de Sistemas Distribuidos  

---

## 🏗️ Estructura del Proyecto

```
Dustribuidos 6/
├── contracts/
│   └── CertificacionAcademica.sol          # Smart Contract Principal
├── scripts/
│   └── deploy.js                            # Script de Despliegue
├── frontend/
│   ├── src/
│   │   ├── App.jsx                         # Componente Principal
│   │   ├── App.css                         # Estilos
│   │   ├── main.jsx                        # Punto de entrada
│   │   ├── index.css                       # Estilos globales
│   │   └── components/
│   │       ├── ManagementPanel.jsx         # Panel de Gestión Universitaria
│   │       └── VerificationPanel.jsx       # Panel de Verificación Pública
│   ├── index.html                          # HTML principal
│   ├── vite.config.js                      # Configuración Vite
│   ├── tailwind.config.js                  # Configuración Tailwind
│   ├── postcss.config.js                   # Configuración PostCSS
│   └── package.json                        # Dependencias frontend
├── docs/
│   └── SISTEMAS_DISTRIBUIDOS.md            # Análisis técnico detallado
├── hardhat.config.js                       # Configuración Hardhat
├── package.json                            # Dependencias principales
├── .env.example                            # Variables de entorno
└── README.md                               # Este archivo
```

---

## 🚀 Guía de Instalación

### Requisitos Previos

- **Node.js** 16+ (https://nodejs.org/)
- **npm** 8+ o **yarn**
- **MetaMask** extensión de navegador (https://metamask.io/)
- **Git** (opcional pero recomendado)

### Paso 1: Instalación del Proyecto Principal

```bash
cd "Dustribuidos 6"
npm install
```

Esto instalará:
- `hardhat` - Framework de desarrollo
- `ethers.js` - Librería de Ethereum
- `dotenv` - Manejo de variables de entorno

### Paso 2: Instalación del Frontend

```bash
cd frontend
npm install
```

Esto instalará:
- `react` - Framework UI
- `ethers.js` - Interacción blockchain (duadrado)
- `vite` - Build tool moderno
- `tailwindcss` - Framework de estilos

### Paso 3: Configuración de Variables de Entorno

En la raíz del proyecto, crea un archivo `.env`:

```bash
# Copia desde .env.example
cp .env.example .env
```

Luego edita `.env`:

```env
# Para red Sepolia (testnet)
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=tu_clave_privada_aqui

# Para frontend
VITE_CONTRACT_ADDRESS=0x... (se obtiene después del despliegue)
```

⚠️ **IMPORTANTE**: Nunca compartas tu `PRIVATE_KEY`. Úsala solo en desarrollo.

---

## 🔧 Compilación y Despliegue

### Compilar el Smart Contract

```bash
npm run compile
```

Esto genera:
- ABI del contrato
- Bytecode compilado
- Archivos en `artifacts/`

### Despliegue en Red Local (Recomendado para Desarrollo)

**Terminal 1**: Inicia un nodo local
```bash
npx hardhat node
```

Esto creará una blockchain local con 20 cuentas de prueba y saldos iniciales.

**Terminal 2**: Despliega el contrato
```bash
npm run deploy:local
```

Salida esperada:
```
============================================================
Iniciando despliegue del contrato CertificacionAcademica...
============================================================

Cuenta de despliegue: 0xf39Fd6e51aad88F92B413F48...
Balance de la cuenta: 10000.0 ETH

Compilando contrato CertificacionAcademica...
Desplegando contrato en la blockchain...
Esperando confirmación de la transacción en la blockchain...
✓ Transacción confirmada en bloque: 1
✓ Hash de la transacción: 0x123abc...
✓ Gas utilizado: 1234567

============================================================
CONTRATO DESPLEGADO EXITOSAMENTE
============================================================

Dirección del contrato: 0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
Red: localhost
Propietario (Owner): 0xf39Fd6e51aad88F92B413F48...

Guarde esta información para conectar su frontend:
CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
NETWORK_ID=31337
```

### Despliegue en Red Sepolia (Testnet)

```bash
npm run deploy:sepolia
```

Necesitarás:
1. Sepolia RPC URL (de Infura, Alchemy, etc.)
2. Clave privada de una cuenta con Sepolia ETH
3. Sepolia ETH (obtén gratis desde: https://sepoliafaucet.com/)

---

## 🌐 Ejecución del Frontend

### Modo Desarrollo

```bash
cd frontend
npm run dev
```

Accede a `http://localhost:5173`

El servidor se recargará automáticamente cuando hagas cambios en el código.

### Build para Producción

```bash
npm run build
npm run preview
```

Esto genera una versión optimizada en `frontend/dist/`

---

## ⚙️ CONFIGURACIÓN SEPOLIA (Importante)

**ANTES de desplegar a Sepolia, lee [SETUP.md](SETUP.md)**

Pasos rápidos:
1. Crea archivo `.env` en la raíz del proyecto
2. Pega tus credenciales (RPC URL + Private Key)
3. Ejecuta `npm run deploy:sepolia`
4. Copia la dirección del contrato
5. Actualiza `.env` con `VITE_CONTRACT_ADDRESS=0x...`

[📖 VER INSTRUCCIONES COMPLETAS EN SETUP.md](SETUP.md)

---

## 🌐 Ejecución del Frontend

---

## 📝 Flujo de Uso del Sistema

### 1. CONECTAR BILLETERA

1. Abre el frontend en `http://localhost:5173`
2. Haz clic en "Conectar MetaMask"
3. Aprueba la conexión en MetaMask
4. Verifica que estés en la red correcta:
   - Para desarrollo local: Cambiar a "Localhost 31337"
   - Para Sepolia: Cambiar a "Sepolia"

### 2. PANEL DE GESTIÓN (Solo para Emisores)

Si tu cuenta está autorizada como emisor, verás:

#### Emitir Certificado

```
Nombre Completo del Estudiante: Juan Pérez García
Código del Certificado: CERT-2024-001
Archivo PDF: [Seleccionar certificado.pdf]

[✓ Emitir Certificado]
```

El sistema:
1. Lee el PDF en tu navegador (asíncrono)
2. Calcula SHA-256 del PDF
3. Envía la transacción a blockchain
4. Espera 2-3 bloques de confirmación
5. Muestra éxito con el hash del certificado

#### Revocar Certificado

```
Hash SHA-256 (o carga PDF): 0x1a2b3c4d...
O Archivo PDF: [Seleccionar certificado.pdf]
Motivo de Revocación: Documento adulterado

[⚠️ Revocar Certificado]
```

### 3. PANEL DE VERIFICACIÓN (Público)

Cualquiera puede verificar certificados:

```
[Arrastra aquí tu PDF o haz clic]

Resultado:
✅ CERTIFICADO VÁLIDO

Estudiante: Juan Pérez García
Código: CERT-2024-001
Fecha de Emisión: 15/03/2024
Hash: 0x1a2b3c4d5e6f7g8h...
```

---

## 🧪 Testing (Opcional)

Para ejecutar pruebas automatizadas:

```bash
npm test
```

Esto ejecutará pruebas Hardhat predefinidas.

---

## 🔐 Seguridad

### Consideraciones Importantes

1. **Claves Privadas**
   - Nunca comparts tu PRIVATE_KEY
   - Usa solo cuentas de prueba en desarrollo
   - En producción, usa hardware wallets o gestores de claves

2. **Variables de Entorno**
   - Añade `.env` al `.gitignore`
   - Mantén `.env.example` sin información sensible

3. **Smart Contract**
   - Verificado contra vulnerabilidades conocidas
   - Implementa control de acceso (modifier `soloOwner`, `soloEmisor`)
   - Validaciones exhaustivas con `require()`

4. **Frontend**
   - Hash SHA-256 calculado localmente (sin enviar PDF a servidores)
   - Conexión HTTPS recomendada
   - MetaMask maneja las claves privadas

---

## 📊 Arquitectura de Sistemas Distribuidos

Este sistema implementa:

- **Replicación**: 340,000 nodos replicando el mismo estado
- **Consenso**: Proof of Stake (2/3 de validadores acuerdan)
- **Tolerancia a Fallos**: Soporta F < N/3 fallos simultáneos
- **Inmutabilidad**: SHA-256 + cadena de bloques
- **Disponibilidad**: 99.99%+ uptime sin punto único de fallo

Ver `docs/SISTEMAS_DISTRIBUIDOS.md` para análisis detallado.

---

## 🛠️ Troubleshooting

### "MetaMask no se conecta"
- Verifica que MetaMask esté instalado
- Asegúrate de tener la red correcta seleccionada
- Intenta recargar la página

### "Contrato no encontrado"
- Compila el contrato: `npm run compile`
- Asegúrate de copiar la dirección correcta del contrato
- Verifica que el contrato esté desplegado en esa red

### "Transacción rechazada"
- Verifica que tengas suficiente ETH en la billetera
- Comprueba que eres emisor autorizado
- Revisa que el hash del PDF sea válido

### "Error de hash"
- Asegúrate de cargar un archivo PDF válido
- El navegador debe tener acceso a Web Crypto API (HTTPS en producción)
- Intenta con un PDF diferente

---

## 📚 Recursos Educativos

- **Ethereum Docs**: https://ethereum.org/en/developers/
- **Solidity Docs**: https://solidity.readthedocs.io/
- **Hardhat Docs**: https://hardhat.org/docs
- **Ethers.js Docs**: https://docs.ethers.org/v6/
- **Web Crypto API**: https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API

---

## 📄 Licencia

MIT License - Ver LICENSE para detalles

---

## 👨‍💼 Contacto y Soporte

Para problemas técnicos o sugerencias:
- Revisa la documentación técnica en `docs/SISTEMAS_DISTRIBUIDOS.md`
- Verifica los logs de la consola del navegador
- Consulta las redes públicas de desarrolladores blockchain

---

**Última actualización**: Marzo 2024  
**Versión**: 1.0.0  
**Estado**: ✅ Producción Listo
