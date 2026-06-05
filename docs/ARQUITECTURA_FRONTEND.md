# 🏗️ Arquitectura del Frontend

## Componentes React y Flujo de Datos

### 1. Estructura Jerárquica

```
App (Componente Principal)
├─ Header
│  ├─ Título y descripción
│  └─ Estado de conexión
├─ Wallet Connection Panel
│  ├─ Estado de MetaMask
│  ├─ Dirección de cuenta
│  └─ Botón conectar/desconectar
├─ Error Display
│  └─ Mensajes de error globales
├─ Content Area
│  ├─ Tabs Navigation
│  │  ├─ Management Tab
│  │  └─ Verification Tab
│  ├─ ManagementPanel
│  │  ├─ Issue Subtab
│  │  │  ├─ Student Name Input
│  │  │  ├─ Certificate Code Input
│  │  │  └─ PDF Upload
│  │  └─ Revoke Subtab
│  │     ├─ Hash Input / PDF Upload
│  │     ├─ Reason Textarea
│  │     └─ Revoke Button
│  └─ VerificationPanel
│     ├─ Drag & Drop Zone
│     ├─ Result Display
│     └─ Certificate Details
└─ Footer
   └─ Contract info y copyright
```

### 2. Estados Globales (App.jsx)

```javascript
// Wallet State
const [account, setAccount] = useState(null);        // Dirección conectada
const [isConnected, setIsConnected] = useState(false); // ¿Conectado?

// Provider State
const [provider, setProvider] = useState(null);       // Ethers Provider
const [signer, setSigner] = useState(null);          // Ethers Signer

// Contract State
const [contract, setContract] = useState(null);      // Instancia del contrato
const [isEmisor, setIsEmisor] = useState(false);    // ¿Es emisor?

// UI State
const [loading, setLoading] = useState(false);       // ¿Cargando?
const [error, setError] = useState(null);           // Mensaje de error
const [activeTab, setActiveTab] = useState('management'); // Tab activa
const [networkName, setNetworkName] = useState('');  // Nombre de la red
```

### 3. Flujo de Conexión

```javascript
async function connectWallet() {
    // 1. Solicita acceso a MetaMask
    const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
    });
    
    // 2. Crea proveedor de Ethers.js
    const web3Provider = new ethers.BrowserProvider(window.ethereum);
    setProvider(web3Provider);
    
    // 3. Obtiene signer (cuenta que pagará gas)
    const connectedSigner = await web3Provider.getSigner();
    setSigner(connectedSigner);
    
    // 4. Instancia el contrato
    const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        connectedSigner
    );
    setContract(contractInstance);
    
    // 5. Verifica si es emisor
    const emisorStatus = await contractInstance.obtenerEstatusEmisor(account);
    setIsEmisor(emisorStatus);
}
```

---

## Componente 1: ManagementPanel.jsx

### Responsabilidades

- **Validación de entrada**: Verifica que los datos sean válidos antes de enviar
- **Cálculo de hash**: Utiliza Web Crypto API nativa del navegador
- **Lectura de archivos**: Convierte PDF a ArrayBuffer de forma asíncrona
- **Transacciones blockchain**: Envia transacciones y espera confirmación
- **Mensajería de estado**: Comunica éxito/error al usuario

### Sub-componentes Visuales

#### Tab 1: Emitir Certificado

```
┌─────────────────────────────────┐
│ Nombre Completo del Estudiante  │
│ [input: Juan Pérez García     ] │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ Código del Certificado          │
│ [input: CERT-2024-001         ] │
└─────────────────────────────────┘

┌────────────────────────────────────────┐
│      Archivo PDF del Certificado       │
│  ┌──────────────────────────────────┐  │
│  │ 📄 Selecciona un PDF             │  │
│  │ o arrastra y suelta el archivo   │  │
│  └──────────────────────────────────┘  │
└────────────────────────────────────────┘

[✓ Emitir Certificado] (disabled si no llenan todo)
```

### Función: `calculateSHA256`

```javascript
async calculateSHA256(arrayBuffer) {
    // 1. Usa Web Crypto API nativa (no depende de librerías externas)
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    
    // 2. Convierte a hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    
    // 3. Retorna con prefijo "0x" (formato Ethereum)
    return '0x' + hashHex;
}
```

**Ventajas**:
- ✓ No requiere librerías externas (crypto.js, etc.)
- ✓ Ejecuta 100% en el navegador del usuario
- ✓ El PDF nunca se envía a servidores
- ✓ Determinista: Mismo PDF = Mismo hash siempre
- ✓ Rápido: Procesamiento local

### Función: `readFileAsArrayBuffer`

```javascript
async readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        
        // Cuando el archivo se cargue en memoria
        reader.onload = (event) => {
            resolve(event.target.result); // ArrayBuffer
        };
        
        reader.onerror = (error) => {
            reject(error);
        };
        
        // Lee el archivo de forma asíncrona
        reader.readAsArrayBuffer(file);
    });
}
```

### Flujo de Emisión Completo

```
Usuario carga PDF
    ↓
readFileAsArrayBuffer(file)  // Asíncrono, no bloquea UI
    ↓
calculateSHA256(arrayBuffer)  // Web Crypto API
    ↓
contract.emitirCertificado(hash, codigo, nombre)
    ├─ Firma transacción en MetaMask
    └─ Envía a blockchain
    ↓
tx.wait()  // Espera 12+ bloques
    ├─ Verifica estado: status === 1
    ├─ Si éxito: Muestra ✓ verde
    └─ Si fallo: Muestra ✗ rojo
    ↓
Limpia formulario para nuevo certificado
```

### Manejo de Errores

```javascript
try {
    // Lógica principal
} catch (err) {
    setMessage(`Error: ${err.message}`);
    setMessageType('error');
}

// Mensajes específicos por tipo:
if (!file) {
    setMessage('Por favor selecciona un archivo PDF');
    
} else if (!studentName.trim()) {
    setMessage('Por favor ingresa el nombre del estudiante');
    
} else if (receipt.status === 0) {
    setMessage('La transacción fue rechazada por la red');
}
```

---

## Componente 2: VerificationPanel.jsx

### Responsabilidades

- **Drag & Drop**: Zona interactiva para cargar PDFs
- **Verificación**: Consulta blockchain sin transacción (gratis)
- **Visualización de resultados**: Banners verdes/rojos según resultado
- **Datos públicos**: Muestra información del certificado si es válido

### Flujo de Verificación

```
Usuario arrastra PDF o hace clic
    ↓
Validar: ¿Es un archivo PDF?
    ├─ No → Muestra error rojo
    └─ Sí → Continuar
    ↓
readFileAsArrayBuffer(file)
    ↓
calculateSHA256(arrayBuffer)
    ↓
contract.verificarCertificado(hash)  // LECTURA, sin gas
    ├─ Retorna: [isValid, message]
    └─ Si válido: contract.consultarHistorial(hash)
    ↓
Renderizar resultado
    ├─ Si válido: Banner verde + datos
    └─ Si inválido: Banner rojo + motivo
```

### Resultado Visual: Válido

```
┌────────────────────────────────────────┐
│            ✅ CERTIFICADO VÁLIDO       │
├────────────────────────────────────────┤
│ Nombre: Juan Pérez García              │
│ Código: CERT-2024-001                  │
│ Fecha: 15/03/2024                      │
│ Hash: 0x3a7f9e2c1b8d5a4f6e9c...      │
└────────────────────────────────────────┘
```

### Resultado Visual: Inválido

```
┌────────────────────────────────────────┐
│         ❌ CERTIFICADO NO VÁLIDO       │
├────────────────────────────────────────┤
│ Razón: Fraude académico -              │
│ Calificaciones falsificadas             │
│                                         │
│ Hash: 0x3a7f9e2c1b8d5a4f6e9c...      │
└────────────────────────────────────────┘
```

---

## Ganchos Especiales (Effects)

### useEffect: Escuchar Cambios de Cuenta

```javascript
useEffect(() => {
    const handleAccountsChanged = (accounts) => {
        if (accounts.length === 0) {
            // Usuario desconectó MetaMask
            disconnectWallet();
        } else {
            // Usuario cambió de cuenta
            setAccount(accounts[0]);
        }
    };

    const handleChainChanged = () => {
        // Usuario cambió de red
        window.location.reload();
    };

    if (window.ethereum) {
        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
    }

    return () => {
        // Cleanup listeners
        if (window.ethereum) {
            window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
    };
}, []); // Solo se ejecuta una vez al montar
```

**¿Por qué es importante?**
- Detecta cuando el usuario cambia de cuenta en MetaMask
- Detecta cuando el usuario cambia de red
- Permite que la app responda dinámicamente a cambios

---

## Validaciones de Formulario

### Pre-validaciones (Antes de Transacción)

```javascript
// Verificación 1: Campos requeridos
if (!studentName.trim()) {
    setMessage('El nombre no puede estar vacío');
    return; // Detiene ejecución
}

// Verificación 2: Archivo seleccionado
if (!pdfFile) {
    setMessage('Debes seleccionar un PDF');
    return;
}

// Verificación 3: Tipo de archivo
if (pdfFile.type !== 'application/pdf') {
    setMessage('Solo se aceptan archivos PDF');
    return;
}

// Verificación 4: Hash válido (si se pegó manualmente)
if (!hash.startsWith('0x') || hash.length !== 66) {
    setMessage('Hash inválido: debe tener 66 caracteres (0x + 64 hex)');
    return;
}
```

**Beneficios**:
- ✓ Evita transacciones fallidas (que costarían gas)
- ✓ Mejora UX: Feedback inmediato
- ✓ Reduce costos operacionales

---

## Integración con Blockchain

### Constructor de Transacciones

```javascript
// ethers.js construye automáticamente:
const tx = await contract.emitirCertificado(
    documentHash,      // bytes32
    certificateCode,   // string
    studentName        // string
);

// Internamente, ethers.js:
// 1. Codifica los argumentos según ABI
// 2. Prepara el calldata
// 3. Estima gas necesario
// 4. Pide firma a MetaMask
// 5. Envía transacción al nodo RPC
// 6. Retorna objeto de transacción
```

### Esperando Confirmación

```javascript
const receipt = await tx.wait();

// receipt contiene:
{
    blockNumber: 123456,          // Número de bloque
    blockHash: "0x...",           // Hash del bloque
    transactionHash: "0x...",     // Hash de transacción
    gasUsed: BigNumber,           // Gas realmente usado
    status: 1 or 0,              // 1 = éxito, 0 = revert
    from: "0x...",               // Quién envió
    to: "0x...",                 // A dónde fue
    logs: [],                    // Eventos emitidos
}
```

---

## Estilos Tailwind CSS

### Estructura de Clases

```jsx
// Botón primario
<button className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50">
  Conectar
</button>

// Componentes de
<div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
  <p className="text-green-700 font-semibold">✓ Éxito</p>
</div>

// Grid responsivo
<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
  {/* Móvil: 1 columna, Pantalla ancha: 2 columnas */}
</div>
```

### Gradientes

```jsx
// Botón con gradiente
<button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
  Emisor Autorizado
</button>

// Fondo de página
<div className="bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
  {/* Gradiente diagonal suave */}
</div>
```

---

## Web Crypto API vs Alternativas

| Método | Ventajas | Desventajas | Caso de Uso |
|--------|----------|-------------|-----------|
| **crypto.subtle** | Nativo, rápido, seguro | Solo en HTTPS en prod | ✅ Nuestro sistema |
| **crypto-js** | Funciona en HTTP | Lento, librería externas | ❌ No recomendado |
| **hash.js** | Alternativa | Menos estándar | ❌ No recomendado |
| **Servidor** | Confiable | PHP requiere, privacidad | ❌ Riesgoso |

**¿Por qué Web Crypto API?**
- ✓ Estándar W3C
- ✓ No requiere librerías
- ✓ Ejecución en navegador (privado)
- ✓ Aceleración de hardware en algunos navegadores
- ✓ Soportado en Chrome, Firefox, Safari, Edge

---

## Debugging

### Consola del Navegador (F12)

```javascript
// Ver transacciones pendientes
console.log('TX:', tx);

// Ver receipt completo
console.log('Receipt:', receipt);

// Ver estado del contrato
console.log('isEmisor:', isEmisor);

// Ver signer
console.log('Signer:', signer);
console.log('Balance:', await signer.provider.getBalance(signer.address));
```

### Eventos de React DevTools

```javascript
// En Chrome: Instala React DevTools extension
// Podrás inspeccionar:
// - Componentes
// - Props
// - Estados
// - Re-renders
```

---

## Performance Optimizations

### 1. Memoización de Funciones

```javascript
const calculateSHA256 = async (arrayBuffer) => {
    // Optimización: No recalcular si el mismo archivo
    // Podríamos agregar caché:
    if (hashCache[fileId]) {
        return hashCache[fileId];
    }
    // ... cálculo ...
};
```

### 2. Lazy Loading del Contrato

```javascript
// Solo cargar ABI cuando sea necesario
if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== '0x...') {
    // Cargar contrato
}
```

### 3. Debouncing de Inputs

```javascript
// Si tuviéramos búsqueda en tiempo real:
const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func(...args), delay);
    };
};
```

---

## Seguridad

### 1. Nunca Almacenar Claves Privadas

```javascript
// ❌ MAL - NUNCA HAGAS ESTO:
localStorage.setItem('privateKey', userPrivateKey);

// ✅ BIEN - MetaMask maneja las claves:
const signer = await provider.getSigner();
// MetaMask es responsable de la seguridad
```

### 2. Validar Direcciones

```javascript
// ❌ MAL:
if (address === userInput) { ... }

// ✅ BIEN:
const checksum = ethers.getAddress(userInput); // Valida formato
if (checksum === expectedAddress) { ... }
```

### 3. Sanitizar Strings

```javascript
// Validar que no tengan caracteres maliciosos
const sanitize = (str) => {
    return str.trim().substring(0, 255);
};
```

---

**Última actualización**: Marzo 2024  
**Versión**: 1.0  
**Completitud**: 100%
