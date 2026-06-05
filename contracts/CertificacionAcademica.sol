// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract CertificacionAcademica {
    
    struct Certificado {
        string codigo;
        string nombreEstudiante;
        uint256 fechaEmision;
        bytes32 hashDocumento;
        bool existe;
        bool valido;
        string motivoRevocacion;
        uint256 fechaRevocacion;
    }
    
    mapping(bytes32 => Certificado) public certificados;
    mapping(address => bool) public emisoresAutorizados;
    
    address public owner;
    
    event CertificadoEmitido(
        bytes32 indexed hashDocumento,
        string codigo,
        string nombreEstudiante,
        uint256 fechaEmision
    );
    
    event CertificadoRevocado(
        bytes32 indexed hashDocumento,
        string motivoRevocacion,
        uint256 fechaRevocacion
    );
    
    modifier soloOwner() {
        require(msg.sender == owner, "Only owner can execute this function");
        _;
    }
    
    modifier soloEmisor() {
        require(emisoresAutorizados[msg.sender] == true, "Not authorized as issuer");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        emisoresAutorizados[msg.sender] = true;
    }
    
    function emitirCertificado(
        bytes32 _hashDocumento,
        string memory _codigo,
        string memory _nombreEstudiante
    ) public soloEmisor {
        require(_hashDocumento != bytes32(0), "Document hash cannot be empty");
        require(bytes(_codigo).length > 0, "Code cannot be empty");
        require(bytes(_nombreEstudiante).length > 0, "Student name cannot be empty");
        require(!certificados[_hashDocumento].existe, "Certificate already exists");
        
        certificados[_hashDocumento] = Certificado({
            codigo: _codigo,
            nombreEstudiante: _nombreEstudiante,
            fechaEmision: block.timestamp,
            hashDocumento: _hashDocumento,
            existe: true,
            valido: true,
            motivoRevocacion: "",
            fechaRevocacion: 0
        });
        
        emit CertificadoEmitido(_hashDocumento, _codigo, _nombreEstudiante, block.timestamp);
    }
    
    function verificarCertificado(bytes32 _hashDocumento)
        public
        view
        returns (bool, string memory)
    {
        require(_hashDocumento != bytes32(0), "Document hash cannot be empty");
        
        if (!certificados[_hashDocumento].existe) {
            return (false, "DOCUMENT_NOT_FOUND");
        }
        
        Certificado memory cert = certificados[_hashDocumento];
        
        if (!cert.valido) {
            return (false, cert.motivoRevocacion);
        }
        
        return (true, "VALID_CERTIFICATE");
    }
    
    function revocarCertificado(bytes32 _hashDocumento, string memory _motivo)
        public
        soloEmisor
    {
        require(_hashDocumento != bytes32(0), "Document hash cannot be empty");
        require(certificados[_hashDocumento].existe, "Certificate does not exist");
        require(certificados[_hashDocumento].valido, "Certificate already revoked");
        require(bytes(_motivo).length > 0, "Revocation reason cannot be empty");
        
        certificados[_hashDocumento].valido = false;
        certificados[_hashDocumento].motivoRevocacion = _motivo;
        certificados[_hashDocumento].fechaRevocacion = block.timestamp;
        
        emit CertificadoRevocado(_hashDocumento, _motivo, block.timestamp);
    }
    
    function consultarHistorial(bytes32 _hashDocumento)
        public
        view
        returns (
            bool existe,
            bool valido,
            string memory codigo,
            string memory nombreEstudiante,
            uint256 fechaEmision,
            uint256 fechaRevocacion,
            string memory motivoRevocacion
        )
    {
        require(_hashDocumento != bytes32(0), "Document hash cannot be empty");
        
        Certificado memory cert = certificados[_hashDocumento];
        
        return (
            cert.existe,
            cert.valido,
            cert.codigo,
            cert.nombreEstudiante,
            cert.fechaEmision,
            cert.fechaRevocacion,
            cert.motivoRevocacion
        );
    }
    
    function obtenerEstatusEmisor(address _direccion) public view returns (bool) {
        return emisoresAutorizados[_direccion];
    }
    
    function autorizarEmisor(address _nuevaAutoridad) public soloOwner {
        require(_nuevaAutoridad != address(0), "Invalid address");
        require(!emisoresAutorizados[_nuevaAutoridad], "Already authorized");
        emisoresAutorizados[_nuevaAutoridad] = true;
    }
    
    function revocarAutorizacionEmisor(address _autoridad) public soloOwner {
        require(_autoridad != address(0), "Invalid address");
        require(_autoridad != owner, "Cannot revoke owner");
        require(emisoresAutorizados[_autoridad], "Not authorized");
        emisoresAutorizados[_autoridad] = false;
    }
    
    function transferirOwnership(address _nuevoOwner) public soloOwner {
        require(_nuevoOwner != address(0), "Invalid address");
        owner = _nuevoOwner;
        emisoresAutorizados[_nuevoOwner] = true;
    }
}
