// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificacionAcademica {
    address public owner;

    struct Certificado {
        string codigo;               // ID interno del certificado
        string nombreEstudiante;      // Nombre completo del estudiante
        uint256 fechaEmision;         // Timestamp de emisión
        bytes32 hashDocumento;         // SHA-256 del PDF
        bool   existe;                // Indica si está almacenado
        bool   valido;                // true → activo, false → revocado
        string motivoRevocacion;      // Texto explicativo
        uint256 fechaRevocacion;      // Timestamp de revocación (0 si no revocado)
    }

    // hashDocumento => Certificado
    mapping(bytes32 => Certificado) private certificados;

    // Emisores autorizados
    mapping(address => bool) public emisoresAutorizados;

    // Eventos
    event CertificadoEmitido(address indexed emisor, bytes32 indexed hash);
    event CertificadoRevocado(address indexed emisor, bytes32 indexed hash, string motivo);
    event EmisorAgregado(address indexed owner, address indexed nuevoEmisor);
    event EmisorEliminado(address indexed owner, address indexed emisor);

    // -------------------------------------------------
    // MODIFIERS
    // -------------------------------------------------
    modifier onlyOwner() {
        require(msg.sender == owner, "Solo owner");
        _;
    }

    modifier onlyAuthorized() {
        require(
            emisoresAutorizados[msg.sender] || msg.sender == owner,
            "No autorizado"
        );
        _;
    }

    // -------------------------------------------------
    // CONSTRUCTOR
    // -------------------------------------------------
    constructor() {
        owner = msg.sender;
        emisoresAutorizados[msg.sender] = true;
    }

    // -------------------------------------------------
    // GESTIÓN DE EMISORES
    // -------------------------------------------------
    function agregarEmisor(address _emisor) external onlyOwner {
        require(_emisor != address(0), "Direccion nula");
        require(!emisoresAutorizados[_emisor], "Ya es emisor");
        emisoresAutorizados[_emisor] = true;
        emit EmisorAgregado(msg.sender, _emisor);
    }

    function eliminarEmisor(address _emisor) external onlyOwner {
        require(emisoresAutorizados[_emisor], "No es emisor");
        require(_emisor != owner, "No puede eliminar al owner");
        emisoresAutorizados[_emisor] = false;
        emit EmisorEliminado(msg.sender, _emisor);
    }

    // -------------------------------------------------
    // EMITIR CERTIFICADO
    // -------------------------------------------------
    function emitirCertificado(
        string calldata _codigo,
        string calldata _nombreEstudiante,
        bytes32 calldata _hashDocumento
    ) external onlyAuthorized {
        require(!_certificadoExiste(_hashDocumento), "Certificado ya existe");

        Certificado memory nuevo = Certificado({
            codigo: _codigo,
            nombreEstudiante: _nombreEstudiante,
            fechaEmision: block.timestamp,
            hashDocumento: _hashDocumento,
            existe: true,
            valido: true,
            motivoRevocacion: "",
            fechaRevocacion: 0
        });

        certificados[_hashDocumento] = nuevo;
        emit CertificadoEmitido(msg.sender, _hashDocumento);
    }

    // -------------------------------------------------
    // VERIFICAR CERTIFICADO
    // -------------------------------------------------
    function verificarCertificado(bytes32 _hashDocumento)
        external
        view
        returns (
            bool   existe,
            bool   valido,
            string memory motivoRevocacion,
            uint256 fechaEmision,
            uint256 fechaRevocacion,
            string memory codigo,
            string memory nombreEstudiante
        )
    {
        Certificado memory cert = certificados[_hashDocumento];
        require(cert.existe, "Certificado no encontrado");

        return (
            cert.existe,
            cert.valido,
            cert.motivoRevocacion,
            cert.fechaEmision,
            cert.fechaRevocacion,
            cert.codigo,
            cert.nombreEstudiante
        );
    }

    // -------------------------------------------------
    // REVOCAR CERTIFICADO
    // -------------------------------------------------
    function revocarCertificado(bytes32 _hashDocumento, string calldata _motivo)
        external
        onlyAuthorized
    {
        Certificado storage cert = certificados[_hashDocumento];
        require(cert.existe, "Certificado no existe");
        require(cert.valido, "Ya revocado");

        cert.valido = false;
        cert.motivoRevocacion = _motivo;
        cert.fechaRevocacion = block.timestamp;

        emit CertificadoRevocado(msg.sender, _hashDocumento, _motivo);
    }

    // -------------------------------------------------
    // CONSULTAR HISTORIAL (solo owner)
    // -------------------------------------------------
    function consultarHistorial(bytes32 _hashDocumento)
        external
        view
        onlyOwner
        returns (Certificado memory)
    {
        Certificado memory cert = certificados[_hashDocumento];
        require(cert.existe, "Certificado no encontrado");
        return cert;
    }

    // -------------------------------------------------
    // HELPERS INTERNOS
    // -------------------------------------------------
    function _certificadoExiste(bytes32 _hashDocumento) internal view returns (bool) {
        return certificados[_hashDocumento].existe;
    }
}
