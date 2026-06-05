# ⚙️ CONFIGURACIÓN PARA SEPOLIA (5 PASOS)

## Paso 1: Crear el archivo `.env`

En la **raíz del proyecto** (misma carpeta que `package.json`), crea un archivo llamado `.env` (sin extensión):

```bash
# Windows PowerShell
New-Item -Path ".env" -ItemType File

# O simplemente abre un editor y guarda como .env
```

---

## Paso 2: Copiar y pegar TUS CREDENCIALES

Abre el archivo `.env` que acabas de crear y **pega exactamente esto**, reemplazando los valores con los TUYOS:

### OPCIÓN A: Con Alchemy (RECOMENDADO)

```env
VITE_CONTRACT_ADDRESS=0x...

SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/nqE1OvUgW7_JlFA_-RRul
PRIVATE_KEY=434c2ef066f7b1ee059797ffdec0bb76989342ebcef50440d7dca0ea6eb58dc4
```

**Reemplaza:**
- `nqE1OvUgW7_JlFA_-RRul` → Tu API Key de Alchemy
- `434c2ef066f7b1ee059797ffdec0bb76989342ebcef50440d7dca0ea6eb58dc4` → Tu Private Key

### OPCIÓN B: Con Infura

```env
VITE_CONTRACT_ADDRESS=0x...

SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID
PRIVATE_KEY=434c2ef066f7b1ee059797ffdec0bb76989342ebcef50440d7dca0ea6eb58dc4
```

**Reemplaza:**
- `YOUR_PROJECT_ID` → Tu Project ID de Infura
- `434c2ef...` → Tu Private Key

---

## Paso 3: Obtener tu RPC URL y Private Key

### 📌 Si usas ALCHEMY:

1. Abre https://www.alchemy.com/
2. Regístrate / Inicia sesión
3. Click en "Create App"
4. Selecciona red "Sepolia"
5. Copia la API Key (empieza con números/letras)
6. Pega en `.env` después de `v2/`

### 📌 Si usas INFURA:

1. Abre https://infura.io/
2. Regístrate / Inicia sesión
3. Crea un proyecto (Sepolia)
4. Copia el Project ID
5. Pega en `.env` después de `/v3/`

### 📌 Para tu PRIVATE KEY:

**En MetaMask:**
1. Click en el ícono de la cuenta (arriba derecha)
2. Account details → Export Private Key
3. Copia sin el "0x" al inicio (o mantenlo, ambos funcionan)
4. Pega en `.env`

---

## Paso 4: Obtener Sepolia ETH (GRATIS)

Tu dirección de billetera necesita ETH para pagar gas. Consigue gratis aquí:

- https://sepoliafaucet.com/ ← **MEJOR**
- https://www.alchemy.com/faucets/ethereum-sepolia
- https://faucets.chain.link/sepolia

Pega tu dirección de billetera (0x...) y espera a que te den ETH.

---

## Paso 5: Desplegar a Sepolia

### 📦 Instalar dependencias (si no lo hiciste):

```bash
npm install
cd frontend
npm install
cd ..
```

### 🚀 Desplegar el contrato:

```bash
npm run deploy:sepolia
```

### ✅ Resultado esperado:

```
Cuenta de despliegue: 0xf39Fd6e51aad88F92B413F48...
Balance de la cuenta: 0.5 ETH

Compilando contrato CertificacionAcademica...
Desplegando contrato en la blockchain...
Esperando confirmación...

✓ Transacción confirmada en bloque: 123456
✓ Hash: 0x123abc...

============================================================
CONTRATO DESPLEGADO EXITOSAMENTE
============================================================

Dirección del contrato: 0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
Red: sepolia
```

**COPIA LA DIRECCIÓN DEL CONTRATO** (empieza con 0x)

---

## Paso 6: Actualizar el Frontend

En el mismo archivo `.env`, reemplaza `VITE_CONTRACT_ADDRESS`:

**ANTES:**
```env
VITE_CONTRACT_ADDRESS=0x...
```

**DESPUÉS:**
```env
VITE_CONTRACT_ADDRESS=0x5FbDB2315678afccb333f8432F3C15FA8c0d4Ck0
```

---

## Paso 7: Ejecutar el Frontend (Ahora en Sepolia)

```bash
cd frontend
npm run dev
```

Abre http://localhost:5173

**Importante en MetaMask:**
- Cambia a red "Sepolia"
- Asegúrate de tener ETH en esa red

---

## ✅ Checklist de Verificación

- [ ] Archivo `.env` creado (sin extensión)
- [ ] `SEPOLIA_RPC_URL` llenado con tu API
- [ ] `PRIVATE_KEY` llenado con tu clave privada
- [ ] Billetera tiene Sepolia ETH
- [ ] `npm run deploy:sepolia` funciona
- [ ] Contrato desplegado (tienes la dirección 0x...)
- [ ] `VITE_CONTRACT_ADDRESS` actualizado en `.env`
- [ ] Frontend corre en `http://localhost:5173`
- [ ] MetaMask conectado a Sepolia

---

## 🔒 SEGURIDAD IMPORTANTE

```
⚠️ NUNCA subes el archivo .env a GitHub
✅ El .gitignore ya lo protege automáticamente
✅ Las credenciales están SOLO en tu computadora local
```

Verifica que `.gitignore` contenga `.env`:

```bash
cat .gitignore | grep ".env"
```

Debe mostrar: `.env`

---

## 🐛 Troubleshooting

### "Error: insufficient funds"
→ No tienes ETH en Sepolia. Usa el faucet arriba.

### "Error: invalid private key"
→ Verifica que la clave privada sea correcta (64 caracteres hex)

### "Error: Cannot read property 'ethereum' of undefined"
→ MetaMask no está instalado o no conectado

### "Contract address 0x... not found"
→ El contrato aún no fue desplegado. Ejecuta `npm run deploy:sepolia`

---

## 📞 Comandos Rápidos

```bash
# Ver si .env está configurado correctamente
cat .env

# Compilar el contrato
npm run compile

# Desplegar a LOCALHOST (desarrollo)
npx hardhat node
npm run deploy:local

# Desplegar a SEPOLIA (producción de prueba)
npm run deploy:sepolia

# Ver balance de tu cuenta
npx hardhat run scripts/deploy.js --network sepolia
```

---

**¡Listo! Sigue estos 7 pasos y tu blockchain estará conectada a Sepolia.** 🚀
