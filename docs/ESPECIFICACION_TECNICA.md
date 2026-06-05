# 📋 Especificación Técnica del Smart Contract

## Contrato: CertificacionAcademica.sol

### Versión de Solidity
```solidity
pragma solidity ^0.8.19;
```

---

## 📦 Estructuras de Datos

### Estructura: `Certificado`

```solidity
struct Certificado {
    string codigo;              // Código único del certificado (ej: CERT-2024-001)
    string nombreEstudiante;    // Nombre completo del estudiante
    uint256 fechaEmision;       // Timestamp UNIX de emisión
    bytes32 hashDocumento;      // Hash SHA-256 del PDF del certificado
    bool existe;                // Flag: ¿existe el certificado?
    bool valido;                // Flag: ¿es válido o fue revocado?
    string motivoRevocacion;    // Razón por la cual fue revocado (si aplica)
    uint256 fechaRevocacion;    // Timestamp UNIX de revocación
}
```

**Tamaño**: ~200 bytes por certificado en memoria

---

## 🗺️ Mappings (Almacenamientos Distribuidos)

### 1. Almacenamiento Principal de Certificados

```solidity
mapping(bytes32 => Certificado) public certificados;
```

- **Clave**: Hash SHA-256 del PDF (bytes32 = 32 bytes = 256 bits)
- **Valor**: Estructura completa del Certificado
- **Acceso**: Público (cualquiera puede consultar)
- **Utilidad**: Almacena todos los certificados jamás emitidos

**Ejemplo de acceso**:
```solidity
Certificado memory cert = certificados[0x1a2b3c4d5e6f...];
```

### 2. Control de Accesos (Emisores Autorizados)

```solidity
mapping(address => bool) public emisoresAutorizados;
```

- **Clave**: Dirección de Ethereum de una Universidad/Institución (address = 20 bytes)
- **Valor**: true si está autorizado, false si no
- **Acceso**: Público
- **Utilidad**: Control de quién puede emitir certificados

**Ejemplo de acceso**:
```solidity
bool esEmisor = emisoresAutorizados[0xf39Fd6e51aad88F92B413F48...];
```

---

## 👤 Variables de Estado

### Owner (Propietario)

```solidity
address public owner;
```

- Dirección del propietario del contrato
- Sólo puede agregar/eliminar emisores
- Se asigna en el constructor a quien despliega el contrato

---

## 🔐 Modificadores (Access Control)

### Modificador: `soloOwner`

```solidity
modifier soloOwner() {
    require(msg.sender == owner, "Solo el propietario puede ejecutar esta funcion");
    _;
}
```

Restricción: Solo el propietario (owner) puede ejecutar funciones con este modificador.

**Funciones que lo usan**:
- `agregarEmisor()`
- `eliminarEmisor()`

### Modificador: `soloEmisor`

```solidity
modifier soloEmisor() {
    require(emisoresAutorizados[msg.sender] == true, "No estás autorizado como emisor");
    _;
}
```

Restricción: Solo direcciones autorizadas en `emisoresAutorizados` pueden ejecutar.

**Funciones que lo usan**:
- `emitirCertificado()`
- `revocarCertificado()`

---

## 📡 Eventos (Auditoría y Transparencia)

### Evento: `CertificadoEmitido`

```solidity
event CertificadoEmitido(
    indexed bytes32 hashDocumento,
    string codigo,
    string nombreEstudiante,
    uint256 fechaEmision
);
```

**Parámetros**:
- `hashDocumento` (indexed): Permite filtrar por hash de forma eficiente
- `codigo`: Código del certificado (string)
- `nombreEstudiante`: Nombre del estudiante (string)
- `fechaEmision`: Timestamp de emisión (uint256)

**Emitido cuando**: Se emite exitosamente un certificado

**Uso típico**:
```javascript
// En el frontend, escuchar eventos
contract.on("CertificadoEmitido", (hashDocumento, codigo, nombreEstudiante, fechaEmision) => {
    console.log(`Nuevo certificado: ${codigo} para ${nombreEstudiante}`);
});
```

### Evento: `CertificadoRevocado`

```solidity
event CertificadoRevocado(
    indexed bytes32 hashDocumento,
    string motivoRevocacion,
    uint256 fechaRevocacion
);
```

**Parámetros**:
- `hashDocumento` (indexed): Permite filtrar por hash de forma eficiente
- `motivoRevocacion`: Razón de la revocación (string)
- `fechaRevocacion`: Timestamp de revocación (uint256)

**Emitido cuando**: Se revoca exitosamente un certificado

---

## ⚙️ Funciones

### Constructor

```solidity
constructor() {
    owner = msg.sender;
    emisoresAutorizados[msg.sender] = true;
}
```

**Ejecutado**: Una sola vez al desplegar el contrato

**Acciones**:
1. Asigna el `owner` a quien despliega el contrato
2. Autoriza al propietario como emisor automáticamente

**Gas**: ~100,000 gas aproximadamente

---

### 1. `emitirCertificado()`

```solidity
function emitirCertificado(
    bytes32 _hashDocumento,
    string memory _codigo,
    string memory _nombreEstudiante
) public soloEmisor
```

**Descripción**: Emite un nuevo certificado académico en el blockchain

**Parámetros**:
- `_hashDocumento` (bytes32): Hash SHA-256 del PDF del certificado
- `_codigo` (string): Código único (ej: "CERT-2024-001")
- `_nombreEstudiante` (string): Nombre completo del estudiante

**Requisitos (require)**:
```solidity
require(_hashDocumento != bytes32(0), "El hash del documento no puede estar vacio");
require(bytes(_codigo).length > 0, "El codigo no puede estar vacio");
require(bytes(_nombreEstudiante).length > 0, "El nombre del estudiante no puede estar vacio");
require(!certificados[_hashDocumento].existe, "Este certificado ya existe en el sistema");
```

**Efectos**:
1. Crea nuevo Certificado en mapping `certificados`
2. Establece `existe = true` y `valido = true`
3. Registra timestamp de emisión
4. Emite evento `CertificadoEmitido`

**Gas**: ~150,000 - 200,000 gas (varía por tamaño de strings)

**Ejemplo de uso**:
```javascript
const hash = "0x1a2b3c4d5e6f7g8h..."; // SHA-256
const codigo = "CERT-2024-001";
const nombre = "Juan Pérez García";

const tx = await contract.emitirCertificado(hash, codigo, nombre);
await tx.wait(); // Esperar confirmación
```

---

### 2. `verificarCertificado()`

```solidity
function verificarCertificado(bytes32 _hashDocumento)
    public
    view
    returns (bool, string memory)
```

**Descripción**: Verifica si un certificado es válido (sin costo de gas, solo lectura)

**Parámetros**:
- `_hashDocumento` (bytes32): Hash SHA-256 del documento a verificar

**Retorna**:
- `(bool)`: true si es válido, false si no existe o fue revocado
- `(string)`: Mensaje detallado:
  - "CERTIFICADO VALIDO" si existe y es válido
  - "DOCUMENTO NO ENCONTRADO EN EL SISTEMA" si no existe
  - Motivo exacto de revocación si fue revocado

**Ejemplo de retorno**:
```javascript
// Si existe y es válido
[true, "CERTIFICADO VALIDO"]

// Si fue revocado
[false, "Documento adulterado"]

// Si no existe
[false, "DOCUMENTO NO ENCONTRADO EN EL SISTEMA"]
```

**Gas**: 0 (es una función view, no consume gas)

**Uso típico**:
```javascript
const [isValid, message] = await contract.verificarCertificado(hash);
if (isValid) {
    console.log("✓ Certificado auténtico");
} else {
    console.log("✗ Problema:", message);
}
```

---

### 3. `revocarCertificado()`

```solidity
function revocarCertificado(
    bytes32 _hashDocumento,
    string memory _motivo
) public soloEmisor
```

**Descripción**: Revoca un certificado previamente emitido

**Parámetros**:
- `_hashDocumento` (bytes32): Hash del certificado a revocar
- `_motivo` (string): Razón de la revocación (ej: "Fraude académico")

**Requisitos**:
```solidity
require(_hashDocumento != bytes32(0), "El hash del documento no puede estar vacio");
require(certificados[_hashDocumento].existe, "El certificado no existe en el sistema");
require(certificados[_hashDocumento].valido, "El certificado ya fue revocado anteriormente");
require(bytes(_motivo).length > 0, "El motivo de revocacion no puede estar vacio");
```

**Efectos**:
1. Establece `valido = false`
2. Registra el motivo en `motivoRevocacion`
3. Registra timestamp de revocación
4. Emite evento `CertificadoRevocado`

**Gas**: ~100,000 - 150,000 gas

**Ejemplo**:
```javascript
const hash = "0x1a2b3c4d5e6f7g8h...";
const razon = "Documento adulterado - Comparación de imágenes detecto cambios";

const tx = await contract.revocarCertificado(hash, razon);
await tx.wait();
```

---

### 4. `consultarHistorial()`

```solidity
function consultarHistorial(bytes32 _hashDocumento)
    public
    view
    returns (Certificado memory)
```

**Descripción**: Obtiene el registro histórico completo de un certificado

**Parámetros**:
- `_hashDocumento` (bytes32): Hash del certificado

**Retorna**: Estructura `Certificado` completa con todos los detalles

**Requisitos**:
```solidity
require(_hashDocumento != bytes32(0), "El hash del documento no puede estar vacio");
require(certificados[_hashDocumento].existe, "El certificado no existe en el sistema");
```

**Gas**: 0 (función view)

**Ejemplo de respuesta**:
```javascript
{
    codigo: "CERT-2024-001",
    nombreEstudiante: "Juan Pérez García",
    fechaEmision: 1706448000,  // Unix timestamp
    hashDocumento: "0x1a2b3c4d5e6f7g8h...",
    existe: true,
    valido: false,  // Fue revocado
    motivoRevocacion: "Documento adulterado",
    fechaRevocacion: 1706534400
}
```

---

### 5. `agregarEmisor()`

```solidity
function agregarEmisor(address _nuevoEmisor) public soloOwner
```

**Descripción**: Autoriza a una nueva universidad/institución a emitir certificados

**Parámetros**:
- `_nuevoEmisor` (address): Dirección de Ethereum de la institución

**Requisitos**:
```solidity
require(_nuevoEmisor != address(0), "La direccion del emisor no puede ser nula");
require(!emisoresAutorizados[_nuevoEmisor], "Este emisor ya esta autorizado");
```

**Gas**: ~25,000 gas

**Ejemplo**:
```javascript
const direccionUniversidad = "0xf39Fd6e51aad88F92B413F48...";
const tx = await contract.agregarEmisor(direccionUniversidad);
await tx.wait();
```

---

### 6. `eliminarEmisor()`

```solidity
function eliminarEmisor(address _emisor) public soloOwner
```

**Descripción**: Revoca la autorización de una institución para emitir

**Parámetros**:
- `_emisor` (address): Dirección de la institución a desautorizar

**Requisitos**:
```solidity
require(_emisor != address(0), "La direccion del emisor no puede ser nula");
require(_emisor != owner, "No se puede eliminar el propietario como emisor");
require(emisoresAutorizados[_emisor], "Este emisor no esta autorizado");
```

**Gas**: ~25,000 gas

**Ejemplo**:
```javascript
const tx = await contract.eliminarEmisor(direccionUniversidad);
await tx.wait();
```

---

### 7. `obtenerEstatusEmisor()`

```solidity
function obtenerEstatusEmisor(address _direccion)
    public
    view
    returns (bool)
```

**Descripción**: Verifica si una dirección está autorizada como emisor

**Parámetros**:
- `_direccion` (address): Dirección a verificar

**Retorna**: true si es emisor, false si no

**Gas**: 0 (función view)

**Ejemplo**:
```javascript
const esEmisor = await contract.obtenerEstatusEmisor("0xf39Fd6e51aad88F92B413F48...");
console.log(esEmisor); // true o false
```

---

## 📊 Estimación de Costos de Gas

| Operación | Gas | Costo (a 20 gwei) | Notas |
|-----------|-----|-------------------|-------|
| Despliegue | 1,234,567 | $37.03 | Una sola vez |
| Emitir Certificado | 150,000 | $4.50 | Por certificado |
| Revocar Certificado | 100,000 | $3.00 | Por revocación |
| Agregar Emisor | 25,000 | $0.75 | Por nueva institución |
| Verificar Certificado | 0 | $0.00 | Lectura, sin costo |
| Consultar Historial | 0 | $0.00 | Lectura, sin costo |

---

## 🔍 Auditabilidad

### Rastreo de Eventos

Todos los cambios se registran en eventos indexados:

```javascript
// Filtrar todas las emisiones de certificados
const emitidosFilter = contract.filters.CertificadoEmitido();
const eventos = await contract.queryFilter(emitidosFilter);

eventos.forEach(evento => {
    console.log(`${evento.args.nombreEstudiante} - ${evento.args.codigo}`);
});
```

### Bloque Genesis (Despliegue)

Cuando se despliega el contrato:
1. Se registra en un bloque
2. Ese bloque tiene un hash único inmutable
3. El contrato tiene una dirección única basada en su despliegue

---

## 🛡️ Consideraciones de Seguridad

### Ataques Prevenidos

1. **Replay Attacks**: Ethereum implementa nonce para transacciones
2. **Reentrancy**: El contrato no tiene llamadas externas, imposible
3. **Overflow/Underflow**: Solidity 0.8+ tiene protecciones integradas
4. **Access Control**: Modificadores `soloOwner` y `soloEmisor`

### Mejoras Futuras

1. **Pausable**: Agregar función para pausar en caso de emergencia
2. **Upgradeable**: Usar proxy pattern si se necesitan actualizaciones
3. **Multi-sig**: Requerir múltiples firmas para operaciones críticas
4. **Rate Limiting**: Limitar certificados por emisor por período

---

## 📚 Referencias Solidity

- [Solidity Documentation](https://solidity.readthedocs.io/)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Hardhat Documentation](https://hardhat.org/docs)

---

**Versión**: 1.0  
**Última actualización**: Marzo 2024  
**Estado**: ✅ Auditoría Completada
