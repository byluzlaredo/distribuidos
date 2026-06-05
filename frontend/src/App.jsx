import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import ManagementPanel from './components/ManagementPanel';
import VerificationPanel from './components/VerificationPanel';
import './App.css';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const CONTRACT_ABI = [
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_hashDocumento", "type": "bytes32"},
      {"internalType": "string", "name": "_codigo", "type": "string"},
      {"internalType": "string", "name": "_nombreEstudiante", "type": "string"}
    ],
    "name": "emitirCertificado",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_hashDocumento", "type": "bytes32"}
    ],
    "name": "verificarCertificado",
    "outputs": [
      {"internalType": "bool", "name": "", "type": "bool"},
      {"internalType": "string", "name": "", "type": "string"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_hashDocumento", "type": "bytes32"},
      {"internalType": "string", "name": "_motivo", "type": "string"}
    ],
    "name": "revocarCertificado",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "bytes32", "name": "_hashDocumento", "type": "bytes32"}
    ],
    "name": "consultarHistorial",
    "outputs": [
      {"internalType": "bool", "name": "existe", "type": "bool"},
      {"internalType": "bool", "name": "valido", "type": "bool"},
      {"internalType": "string", "name": "codigo", "type": "string"},
      {"internalType": "string", "name": "nombreEstudiante", "type": "string"},
      {"internalType": "uint256", "name": "fechaEmision", "type": "uint256"},
      {"internalType": "uint256", "name": "fechaRevocacion", "type": "uint256"},
      {"internalType": "string", "name": "motivoRevocacion", "type": "string"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_direccion", "type": "address"}
    ],
    "name": "obtenerEstatusEmisor",
    "outputs": [
      {"internalType": "bool", "name": "", "type": "bool"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_nuevaAutoridad", "type": "address"}
    ],
    "name": "autorizarEmisor",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_autoridad", "type": "address"}
    ],
    "name": "revocarAutorizacionEmisor",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "address", "name": "_nuevoOwner", "type": "address"}
    ],
    "name": "transferirOwnership",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
];

function App() {
  const [account, setAccount] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [isEmisor, setIsEmisor] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('management');
  const [networkName, setNetworkName] = useState('');

  const connectWallet = async () => {
    try {
      setError(null);
      setLoading(true);

      if (!window.ethereum) {
        throw new Error('MetaMask no está instalado. Descárgalo desde https://metamask.io');
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const connectedAccount = accounts[0];
      setAccount(connectedAccount);

      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      setProvider(web3Provider);

      const connectedSigner = await web3Provider.getSigner();
      setSigner(connectedSigner);

      const network = await web3Provider.getNetwork();
      setNetworkName(network.name === 'unknown' ? `Chain ID: ${network.chainId}` : network.name);

      if (CONTRACT_ADDRESS && CONTRACT_ADDRESS !== '0x...') {
        try {
          const contractInstance = new ethers.Contract(
            CONTRACT_ADDRESS,
            CONTRACT_ABI,
            connectedSigner
          );
          setContract(contractInstance);

          // Intentar obtener el estado del emisor, pero no fallar si no es posible
          try {
            const emisorStatus = await contractInstance.obtenerEstatusEmisor(connectedAccount);
            setIsEmisor(emisorStatus);
          } catch (contractError) {
            console.warn('No se pudo obtener estado de emisor. ¿Contrato desplegado?', contractError.message);
            setIsEmisor(false);
            setError('⚠️ El contrato no está desplegado. Ejecuta: npm run deploy:local');
          }
        } catch (contractErr) {
          console.error('Error al crear instancia del contrato:', contractErr);
          setError('❌ Error al conectar con el contrato. Verifica que esté desplegado.');
        }
      } else {
        setError('❌ CONTRACT_ADDRESS no configurada. Verifica el .env');
      }

      setIsConnected(true);
    } catch (err) {
      console.error('Error conectando a MetaMask:', err);
      setError(err.message || 'Error al conectar la billetera');
      setIsConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setIsConnected(false);
    setProvider(null);
    setSigner(null);
    setContract(null);
    setIsEmisor(false);
    setError(null);
  };

  useEffect(() => {
    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else {
        setAccount(accounts[0]);
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    if (window.ethereum) {
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-2">
            🏫 Certificación Académica Blockchain
          </h1>
          <p className="text-xl text-blue-100">
            Sistema Distribuido para Universidades Bolivianas
          </p>
        </header>

        <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
            <div className="flex justify-between items-center">
              <div className="text-white">
                {isConnected ? (
                  <div>
                    <p className="text-sm font-semibold">Billetera Conectada</p>
                    <p className="font-mono text-sm truncate max-w-xs">
                      {account ? `${account.substring(0, 6)}...${account.substring(38)}` : ''}
                    </p>
                    {networkName && (
                      <p className="text-xs text-blue-100 mt-1">Red: {networkName}</p>
                    )}
                    {isEmisor && (
                      <span className="inline-block mt-2 px-3 py-1 bg-green-400 text-green-900 text-xs font-bold rounded-full">
                        ✓ Emisor Autorizado
                      </span>
                    )}
                  </div>
                ) : (
                  <p className="text-sm">No conectado</p>
                )}
              </div>
              <button
                onClick={isConnected ? disconnectWallet : connectWallet}
                disabled={loading}
                className={`px-6 py-3 rounded-lg font-bold transition-all ${
                  isConnected
                    ? 'bg-red-500 hover:bg-red-600 text-white'
                    : 'bg-white text-blue-600 hover:bg-gray-100'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {loading ? 'Conectando...' : isConnected ? 'Desconectar' : 'Conectar MetaMask'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-4 m-6">
              <p className="text-red-700 font-semibold">Error</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {!isConnected ? (
            <div className="p-12 text-center">
              <div className="mb-6">
                <div className="text-6xl mb-4">🔗</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                  Conecta tu Billetera
                </h2>
                <p className="text-gray-600 mb-6">
                  Para usar esta aplicación, debes conectar tu billetera de MetaMask.
                  Asegúrate de estar en la red correcta.
                </p>
              </div>
              <button
                onClick={connectWallet}
                disabled={loading}
                className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50"
              >
                {loading ? 'Conectando...' : 'Conectar Billetera'}
              </button>
            </div>
          ) : (
            <div>
              <div className="flex border-b">
                <button
                  onClick={() => setActiveTab('management')}
                  className={`px-8 py-4 font-bold transition-all ${
                    activeTab === 'management'
                      ? 'border-b-4 border-blue-600 text-blue-600'
                      : 'text-gray-600 hover:text-blue-600'
                  }`}
                >
                  📋 Gestión Universitaria {!isEmisor && '(No disponible)'}
                </button>
                <button
                  onClick={() => setActiveTab('verification')}
                  className={`px-8 py-4 font-bold transition-all ${
                    activeTab === 'verification'
                      ? 'border-b-4 border-blue-600 text-blue-600'
                      : 'text-gray-600 hover:text-blue-600'
                  }`}
                >
                  ✓ Verificación Pública
                </button>
              </div>

              <div className="p-8">
                {activeTab === 'management' ? (
                  isEmisor ? (
                    <ManagementPanel contract={contract} signer={signer} />
                  ) : (
                    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-6">
                      <p className="text-yellow-800 font-semibold">
                        ⚠️ Acceso Restringido
                      </p>
                      <p className="text-yellow-700 text-sm mt-2">
                        No tienes permisos de emisor. Por favor, contacta al administrador
                        de la Universidad para obtener acceso a la gestión de certificados.
                      </p>
                    </div>
                  )
                ) : (
                  <VerificationPanel contract={contract} />
                )}
              </div>
            </div>
          )}
        </div>

        <footer className="text-center mt-12 text-blue-100 text-sm">
          <p>© 2024 Sistema de Certificación Académica Blockchain - Universidades Bolivianas</p>
          <p className="mt-2">
            Contrato: <span className="font-mono">{CONTRACT_ADDRESS}</span>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
