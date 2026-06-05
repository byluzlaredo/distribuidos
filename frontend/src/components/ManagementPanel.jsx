import React, { useState } from 'react';
import { ethers } from 'ethers';

function ManagementPanel({ contract, signer }) {
  const [activeSubTab, setActiveSubTab] = useState('issue');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState('');

  const [issueForm, setIssueForm] = useState({
    studentName: '',
    certificateCode: '',
    pdfFile: null,
  });

  const [revokeForm, setRevokeForm] = useState({
    hashInput: '',
    pdfFile: null,
    revocationReason: '',
  });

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

  const handleIssueSubmit = async (e) => {
    e.preventDefault();

    if (!issueForm.studentName.trim()) {
      setMessage('Por favor ingresa el nombre del estudiante');
      setMessageType('error');
      return;
    }

    if (!issueForm.certificateCode.trim()) {
      setMessage('Por favor ingresa el código del certificado');
      setMessageType('error');
      return;
    }

    if (!issueForm.pdfFile) {
      setMessage('Por favor selecciona un archivo PDF');
      setMessageType('error');
      return;
    }

    try {
      setIsLoading(true);
      setMessage(null);

      const arrayBuffer = await readFileAsArrayBuffer(issueForm.pdfFile);
      const documentHash = await calculateSHA256(arrayBuffer);

      setMessage(`Hash calculado: ${documentHash.substring(0, 10)}...`);
      setMessageType('info');

      const tx = await contract.emitirCertificado(
        documentHash,
        issueForm.certificateCode,
        issueForm.studentName
      );

      setMessage(`Transacción enviada: ${tx.hash.substring(0, 10)}...`);
      setMessageType('info');

      const receipt = await tx.wait();

      if (receipt.status === 1) {
        setMessage(
          `✓ Certificado emitido exitosamente. Hash: ${documentHash.substring(0, 16)}...`
        );
        setMessageType('success');

        setIssueForm({
          studentName: '',
          certificateCode: '',
          pdfFile: null,
        });

        const fileInput = document.getElementById('issuePdfInput');
        if (fileInput) fileInput.value = '';
      } else {
        setMessage('La transacción fue rechazada por la red');
        setMessageType('error');
      }
    } catch (err) {
      console.error('Error emitiendo certificado:', err);
      setMessage(`Error: ${err.message}`);
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRevokeSubmit = async (e) => {
    e.preventDefault();

    if (!revokeForm.revocationReason.trim()) {
      setMessage('Por favor ingresa el motivo de revocación');
      setMessageType('error');
      return;
    }

    let documentHash = revokeForm.hashInput;

    if (revokeForm.pdfFile && !revokeForm.hashInput) {
      try {
        const arrayBuffer = await readFileAsArrayBuffer(revokeForm.pdfFile);
        documentHash = await calculateSHA256(arrayBuffer);
      } catch (err) {
        setMessage('Error al procesar el PDF');
        setMessageType('error');
        return;
      }
    }

    if (!documentHash) {
      setMessage('Por favor ingresa el hash o carga un PDF');
      setMessageType('error');
      return;
    }

    if (!documentHash.startsWith('0x') || documentHash.length !== 66) {
      setMessage('Hash inválido. Debe ser un hash SHA-256 válido');
      setMessageType('error');
      return;
    }

    try {
      setIsLoading(true);
      setMessage(null);

      const tx = await contract.revocarCertificado(documentHash, revokeForm.revocationReason);

      setMessage(`Transacción enviada: ${tx.hash.substring(0, 10)}...`);
      setMessageType('info');

      const receipt = await tx.wait();

      if (receipt.status === 1) {
        setMessage(`✓ Certificado revocado exitosamente. Motivo: ${revokeForm.revocationReason}`);
        setMessageType('success');

        setRevokeForm({
          hashInput: '',
          pdfFile: null,
          revocationReason: '',
        });

        const fileInput = document.getElementById('revokePdfInput');
        if (fileInput) fileInput.value = '';
      } else {
        setMessage('La transacción fue rechazada por la red');
        setMessageType('error');
      }
    } catch (err) {
      console.error('Error revocando certificado:', err);
      setMessage(`Error: ${err.message}`);
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex gap-4 border-b">
        <button
          onClick={() => setActiveSubTab('issue')}
          className={`px-6 py-3 font-bold transition-all ${
            activeSubTab === 'issue'
              ? 'border-b-2 border-green-600 text-green-600'
              : 'text-gray-600 hover:text-green-600'
          }`}
        >
          ➕ Emitir Certificado
        </button>
        <button
          onClick={() => setActiveSubTab('revoke')}
          className={`px-6 py-3 font-bold transition-all ${
            activeSubTab === 'revoke'
              ? 'border-b-2 border-red-600 text-red-600'
              : 'text-gray-600 hover:text-red-600'
          }`}
        >
          ❌ Revocar Certificado
        </button>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg ${
            messageType === 'success'
              ? 'bg-green-50 border-l-4 border-green-500'
              : messageType === 'error'
              ? 'bg-red-50 border-l-4 border-red-500'
              : 'bg-blue-50 border-l-4 border-blue-500'
          }`}
        >
          <p
            className={`font-semibold ${
              messageType === 'success'
                ? 'text-green-700'
                : messageType === 'error'
                ? 'text-red-700'
                : 'text-blue-700'
            }`}
          >
            {message}
          </p>
        </div>
      )}

      {activeSubTab === 'issue' && (
        <form onSubmit={handleIssueSubmit} className="space-y-6 bg-gray-50 p-8 rounded-lg">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Nombre Completo del Estudiante
            </label>
            <input
              type="text"
              value={issueForm.studentName}
              onChange={(e) => setIssueForm({ ...issueForm, studentName: e.target.value })}
              placeholder="Ej: Juan Pérez García"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Código del Certificado
            </label>
            <input
              type="text"
              value={issueForm.certificateCode}
              onChange={(e) => setIssueForm({ ...issueForm, certificateCode: e.target.value })}
              placeholder="Ej: CERT-2024-001"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Archivo PDF del Certificado
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors">
              <input
                id="issuePdfInput"
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  if (e.target.files[0]) {
                    setIssueForm({ ...issueForm, pdfFile: e.target.files[0] });
                  }
                }}
                className="hidden"
                disabled={isLoading}
              />
              <label htmlFor="issuePdfInput" className="cursor-pointer">
                <p className="text-gray-600 font-semibold">
                  {issueForm.pdfFile ? issueForm.pdfFile.name : 'Haz clic para seleccionar un PDF'}
                </p>
                <p className="text-sm text-gray-500 mt-1">o arrastra y suelta el archivo</p>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold rounded-lg hover:from-green-700 hover:to-green-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? '🔄 Procesando...' : '✓ Emitir Certificado'}
          </button>
        </form>
      )}

      {activeSubTab === 'revoke' && (
        <form onSubmit={handleRevokeSubmit} className="space-y-6 bg-gray-50 p-8 rounded-lg">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Hash SHA-256 del Documento (Opcional)
            </label>
            <input
              type="text"
              value={revokeForm.hashInput}
              onChange={(e) => setRevokeForm({ ...revokeForm, hashInput: e.target.value })}
              placeholder="0x..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              disabled={isLoading}
            />
            <p className="text-sm text-gray-600 mt-2">O carga el PDF a continuación para calcular el hash automáticamente</p>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Archivo PDF (Opcional si proporcionaste el hash)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-red-500 transition-colors">
              <input
                id="revokePdfInput"
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  if (e.target.files[0]) {
                    setRevokeForm({ ...revokeForm, pdfFile: e.target.files[0] });
                  }
                }}
                className="hidden"
                disabled={isLoading}
              />
              <label htmlFor="revokePdfInput" className="cursor-pointer">
                <p className="text-gray-600 font-semibold">
                  {revokeForm.pdfFile ? revokeForm.pdfFile.name : 'Haz clic para seleccionar un PDF'}
                </p>
                <p className="text-sm text-gray-500 mt-1">o arrastra y suelta el archivo</p>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Motivo de Revocación
            </label>
            <textarea
              value={revokeForm.revocationReason}
              onChange={(e) => setRevokeForm({ ...revokeForm, revocationReason: e.target.value })}
              placeholder="Ej: Documento adulterado o información fraudulenta"
              rows="4"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold rounded-lg hover:from-red-700 hover:to-red-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? '🔄 Procesando...' : '⚠️ Revocar Certificado'}
          </button>
        </form>
      )}
    </div>
  );
}

export default ManagementPanel;
