import React, { useState } from 'react';
import { ethers } from 'ethers';

function VerificationPanel({ contract }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [certificateData, setCertificateData] = useState(null);

  const calculateSHA256 = async (arrayBuffer) => {
    const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    return '0x' + hashHex;
  };

  const readFileAsArrayBuffer = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        resolve(event.target.result);
      };
      reader.onerror = (error) => {
        reject(error);
      };
      reader.readAsArrayBuffer(file);
    });
  };

  const processPDF = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      setVerificationResult({
        isValid: false,
        message: 'Por favor selecciona un archivo PDF válido',
      });
      return;
    }

    try {
      setIsLoading(true);
      setVerificationResult(null);
      setCertificateData(null);

      const arrayBuffer = await readFileAsArrayBuffer(file);
      const documentHash = await calculateSHA256(arrayBuffer);

      if (!contract) {
        setVerificationResult({
          isValid: false,
          message: 'Error: Contrato no cargado. Por favor reconecta tu billetera.',
        });
        return;
      }

      const [isValid, message] = await contract.verificarCertificado(documentHash);

      if (isValid && message === 'CERTIFICADO VALIDO') {
        const certData = await contract.consultarHistorial(documentHash);
        
        setCertificateData({
          codigo: certData.codigo,
          nombreEstudiante: certData.nombreEstudiante,
          fechaEmision: new Date(Number(certData.fechaEmision) * 1000).toLocaleDateString('es-ES'),
          hashDocumento: documentHash,
          existe: certData.existe,
          valido: certData.valido,
        });

        setVerificationResult({
          isValid: true,
          message: 'CERTIFICADO VÁLIDO',
          hash: documentHash,
        });
      } else {
        setVerificationResult({
          isValid: false,
          message: message || 'El certificado no es válido',
          hash: documentHash,
        });
      }
    } catch (err) {
      console.error('Error verificando certificado:', err);
      setVerificationResult({
        isValid: false,
        message: `Error: ${err.message}`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processPDF(files[0]);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleFileInput = (e) => {
    const files = e.target.files;
    if (files && files[0]) {
      processPDF(files[0]);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">
          Verificación Pública de Certificados
        </h2>
        <p className="text-gray-600">
          Carga un PDF para verificar si el certificado es auténtico y válido en la blockchain
        </p>
      </div>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`border-4 border-dashed rounded-lg p-12 text-center transition-all ${
          isDragging
            ? 'border-blue-500 bg-blue-50'
            : 'border-gray-300 bg-gray-50 hover:border-blue-400 hover:bg-blue-25'
        } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
      >
        <input
          id="verifyPdfInput"
          type="file"
          accept=".pdf"
          onChange={handleFileInput}
          className="hidden"
          disabled={isLoading}
        />

        <label htmlFor="verifyPdfInput" className="cursor-pointer block">
          <div className="mb-4 text-6xl">📄</div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Arrastra y suelta tu PDF aquí
          </h3>
          <p className="text-gray-600 mb-4">o haz clic para seleccionar un archivo</p>
          <button
            type="button"
            onClick={() => document.getElementById('verifyPdfInput').click()}
            disabled={isLoading}
            className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Seleccionar PDF
          </button>
        </label>

        {isLoading && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="animate-spin">🔄</div>
            <p className="text-blue-600 font-semibold">Verificando certificado en blockchain...</p>
          </div>
        )}
      </div>

      {verificationResult && (
        <div
          className={`rounded-lg p-8 border-2 ${
            verificationResult.isValid
              ? 'bg-green-50 border-green-400'
              : 'bg-red-50 border-red-400'
          }`}
        >
          <div
            className={`text-center mb-6 ${
              verificationResult.isValid ? 'text-green-600' : 'text-red-600'
            }`}
          >
            <div className={`text-6xl mb-4 ${verificationResult.isValid ? '' : ''}`}>
              {verificationResult.isValid ? '✅' : '❌'}
            </div>
            <h2
              className={`text-4xl font-bold mb-2 ${
                verificationResult.isValid ? 'text-green-700' : 'text-red-700'
              }`}
            >
              {verificationResult.message}
            </h2>
          </div>

          {certificateData && (
            <div className="bg-white rounded-lg p-6 mb-6 border-l-4 border-green-500">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Datos del Certificado</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Nombre del Estudiante</p>
                  <p className="text-lg text-gray-800 font-bold">{certificateData.nombreEstudiante}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Código del Certificado</p>
                  <p className="text-lg text-gray-800 font-bold">{certificateData.codigo}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Fecha de Emisión</p>
                  <p className="text-lg text-gray-800 font-bold">{certificateData.fechaEmision}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 font-semibold">Hash SHA-256</p>
                  <p className="text-xs text-gray-700 font-mono break-all">{certificateData.hashDocumento}</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg p-4 border-l-4 border-blue-500">
            <p className="text-sm text-gray-600 font-semibold mb-2">Información Técnica</p>
            <p className="text-xs text-gray-700 font-mono break-all">
              Hash: {verificationResult.hash}
            </p>
            <p className="text-xs text-gray-600 mt-2">
              Este certificado ha sido verificado en la blockchain mediante criptografía SHA-256.
              Si el PDF se ha modificado, el hash será diferente y el certificado se mostrará como inválido.
            </p>
          </div>

          {!verificationResult.isValid && !certificateData && (
            <div className="bg-red-100 rounded-lg p-4 border-l-4 border-red-500 mt-6">
              <p className="text-red-800 font-semibold text-center">
                ⚠️ Razón de Rechazo
              </p>
              <p className="text-red-700 text-center text-sm mt-2">
                {verificationResult.message === 'Por favor selecciona un archivo PDF válido'
                  ? 'Asegúrate de cargar un archivo PDF válido. El documento podría estar corrupto o no ser un PDF.'
                  : verificationResult.message.includes('DOCUMENTO NO ENCONTRADO')
                  ? 'El documento no existe en el registro de la Universidad. Es posible que sea un certificado falsificado.'
                  : 'El certificado ha sido revocado. Consulta con la Universidad para más detalles.'}
              </p>
            </div>
          )}
        </div>
      )}

      {!verificationResult && (
        <div className="bg-blue-50 border-l-4 border-blue-500 p-6 rounded-lg">
          <p className="text-blue-800 font-semibold">💡 Cómo Funciona</p>
          <ul className="text-blue-700 text-sm mt-3 space-y-2">
            <li>✓ Carga tu archivo PDF de certificado</li>
            <li>✓ El sistema calcula el hash SHA-256 del documento localmente</li>
            <li>✓ Se consulta la blockchain para verificar su validez</li>
            <li>✓ Recibirás confirmación inmediata del estado del certificado</li>
            <li>✓ Los datos se almacenan de forma distribuida e inmutable</li>
          </ul>
        </div>
      )}
    </div>
  );
}

export default VerificationPanel;
