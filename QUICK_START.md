# ⚡ Guía Rápida (Quick Start)

## Instalación y Ejecución en 5 Minutos

### 1. Instalar Dependencias

```bash
cd "Dustribuidos 6"
npm install
cd frontend
npm install
cd ..
```

### 2. Iniciar Blockchain Local

**Abre una terminal y ejecuta**:
```bash
npx hardhat node
```

Verás:
```
Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/

Accounts:
(0) 0xf39Fd6e51aad88F92B413F48...
(1) 0x70997970C51812e339D9B73b...
...
```

**NO CIERRES ESTA TERMINAL** - Déjala corriendo.

### 3. Desplegar el Contrato

**Abre una NUEVA terminal y ejecuta**:
```bash
npm run deploy:local
```

Verás algo como:
```
CONTRATO DESPLEGADO EXITOSAMENTE
================================
Dirección del contrato: 0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
Propietario (Owner): 0xf39Fd6e51aad88F92B413F48...
```

**COPIA LA DIRECCIÓN DEL CONTRATO**

### 4. Configurar Frontend

**En `.env` (crea el archivo si no existe)**:
```env
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
```

(Reemplaza con la dirección que copiaste)

---

## 🌐 DESPLEGAR A SEPOLIA (Red Real de Prueba)

**⚠️ ANTES DE ESTO, LEE [SETUP.md](SETUP.md) COMPLETAMENTE**

Pasos rápidos:
1. **Crea `.env`** con tus credenciales (ver SETUP.md)
2. **Ejecuta**: `npm run deploy:sepolia`
3. **Copia** la dirección del contrato que te devuelva
4. **Actualiza `.env`**: `VITE_CONTRACT_ADDRESS=0x...`
5. **Inicia frontend**: `cd frontend && npm run dev`

### 5. Iniciar Frontend

**Abre una TERCERA terminal y ejecuta**:
```bash
cd frontend
npm run dev
```

Verás:
```
  VITE v4.3.9  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### 6. Abrir en Navegador

Abre: **http://localhost:5173/**

---

## 🔌 Configurar MetaMask

### En Localhost (Desarrollo)

1. Abre MetaMask
2. Click en selector de red (arriba)
3. Click en "Agregar red"
4. Llena:
   ```
   Nombre de la red: Hardhat Local
   RPC URL: http://127.0.0.1:8545
   Chain ID: 31337
   Símbolo: ETH
   ```
5. Click "Guardar"
6. Cambiar a "Hardhat Local"

### Importar Cuenta de Prueba

1. Click en ícono de usuario (arriba derecha)
2. Click en "Importar cuenta"
3. En la terminal de `hardhat node`, copia la PRIVATE_KEY de la cuenta (0):
   ```
   (0) 0xf39Fd6e51aad88F92B413F48... (private key: 0xac0974...)
   ```
4. Pega el private key (sin 0x) en MetaMask

---

## 🧪 Testear el Sistema

### Paso 1: Conectar Billetera

En el frontend: Click en "Conectar MetaMask"

Deberías ver:
```
✓ Billetera Conectada
0xf39Fd...
Red: localhost
✓ Emisor Autorizado
```

### Paso 2: Emitir Certificado

Panel: "Gestión Universitaria"

```
Nombre: Juan García
Código: CERT-2024-TEST
PDF: [carga cualquier PDF o crea uno]

Click: ✓ Emitir Certificado
```

Resultado esperado:
```
✓ Certificado emitido exitosamente. Hash: 0x3a7f9e...
```

### Paso 3: Verificar Certificado

Panel: "Verificación Pública"

```
Carga el MISMO PDF
```

Resultado esperado:
```
✅ CERTIFICADO VÁLIDO

Estudiante: Juan García
Código: CERT-2024-TEST
Fecha: [hoy]
```

### Paso 4: Cambiar a Verificación Pública (sin emisor)

En MetaMask, cambia de cuenta:
1. Click en ícono usuario
2. Selecciona cuenta (1) o cualquier otra

Ahora verás:
```
⚠️ No tienes permisos de emisor.
```

Pero puedes verificar certificados en "Verificación Pública"

---

## 🐛 Errores Comunes y Soluciones

### "MetaMask no se conecta"
```
❌ Error: MetaMask no está instalado

Solución:
1. Instala MetaMask: https://metamask.io
2. Refresca la página (F5)
3. Intenta conectar de nuevo
```

### "Contrato no encontrado"
```
❌ Error: Contract address is not configured

Solución:
1. Verifica que .env tenga VITE_CONTRACT_ADDRESS
2. Compila: npm run compile
3. Despliega: npm run deploy:local
4. Copia nueva dirección a .env
```

### "Transacción rechazada"
```
❌ Revert: No estás autorizado como emisor

Solución:
1. Asegúrate de usar la cuenta (0) del hardhat node
2. En MetaMask: Verifica que estés en "Hardhat Local"
3. Si creaste una nueva cuenta, agrégala como emisor:
   
   // En consola del hardhat node:
   contract.agregarEmisor("0xDireccionNueva")
```

### "PDF muestra rojo (inválido)"
```
❌ CERTIFICADO NO VÁLIDO
Documento no encontrado en el sistema

Solución:
1. Cargaste un PDF DIFERENTE del que emitiste
2. Usa el MISMO PDF que emitiste
3. Si usaste otro PDF, emite uno nuevo y verifica ese
```

---

## 📊 Estructura de Directorios (Rápida)

```
Dustribuidos 6/
├── contracts/               ← Smart Contract Solidity
├── scripts/                 ← Scripts de despliegue
├── frontend/                ← Aplicación React
│   ├── src/
│   │   ├── App.jsx         ← Componente principal
│   │   ├── components/     ← ManagementPanel, VerificationPanel
│   │   └── index.css       ← Estilos
│   └── package.json        ← Dependencias frontend
├── docs/                    ← Documentación
├── hardhat.config.js        ← Config Hardhat
├── package.json             ← Dependencias principales
└── README.md               ← Documentación completa
```

---

## 🎯 Próximos Pasos (Desarrollo Avanzado)

### Escribir Tests Unitarios
```bash
npm test
```

### Desplegar en Sepolia (Testnet)
```bash
# Crea .env con:
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=your_private_key

# Despliega:
npm run deploy:sepolia
```

### Build para Producción
```bash
cd frontend
npm run build
npm run preview
```

---

## 🔗 URLs Útiles

- **Frontend Local**: http://localhost:5173
- **Blockchain Local RPC**: http://127.0.0.1:8545
- **Hardhat Docs**: https://hardhat.org
- **Ethers.js Docs**: https://docs.ethers.org/v6
- **Solidity Docs**: https://solidity.readthedocs.io

---

## ✅ Checklist de Verificación

- [ ] Node.js instalado (`node --version`)
- [ ] `npm install` completado en raíz
- [ ] `npm install` completado en frontend/
- [ ] `hardhat node` corriendo (Terminal 1)
- [ ] `npm run deploy:local` ejecutado (Terminal 2)
- [ ] `.env` contiene CONTRACT_ADDRESS
- [ ] `npm run dev` corriendo en frontend/ (Terminal 3)
- [ ] Frontend abierto en http://localhost:5173
- [ ] MetaMask instalado y configurado
- [ ] MetaMask conectado a "Hardhat Local"
- [ ] Billetera de prueba importada
- [ ] Botón "Conectar MetaMask" funciona
- [ ] Panel de Gestión visible (eres emisor)
- [ ] Puedes emitir certificados
- [ ] Puedes verificar certificados

**Si todos están ✅**: ¡Sistema completamente funcional!

---

## 📞 Soporte Rápido

Si algo falla:

1. **Verifica la terminal del hardhat node**
   - ¿Hay errores?
   - ¿Está recibiendo transacciones?

2. **Revisa la consola del navegador**
   - F12 → Console
   - ¿Hay errores de JavaScript?

3. **Lee los logs detallados**
   - docs/SISTEMAS_DISTRIBUIDOS.md
   - docs/ESPECIFICACION_TECNICA.md
   - docs/EJEMPLOS_USO.md

4. **Reinicia todo** (en este orden):
   ```bash
   # Terminal 1: Ctrl+C en hardhat node
   npx hardhat node
   
   # Terminal 2:
   npm run deploy:local
   
   # Terminal 3: Ctrl+C en frontend
   cd frontend && npm run dev
   ```

---

**Tiempo estimado**: 5 minutos  
**Dificultad**: Principiante  
**Requisitos**: Node.js 16+, MetaMask  

¡Listo para comenzar! 🚀
