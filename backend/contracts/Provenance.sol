// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Provenance {
    address public contractOwner;

    struct Batch {
        string batchId;
        string name;
        string publicKeyHex;
        address manufacturer;
        uint256 registeredAt;
    }

    struct Product {
        string productId;
        string batchId;
        string publicKeyHex;
        string identitySignature;
        address currentOwner;
        string status; // 'registered', 'in_transit', 'delivered', 'flagged'
        uint256 registeredAt;
    }

    struct VerificationLog {
        string productId;
        string verificationStatus;
        string location;
        uint256 timestamp;
        address verifier;
    }

    mapping(string => Batch) private _batches;
    mapping(string => Product) private _products;
    mapping(string => VerificationLog[]) private _verificationLogs;

    // Events
    event BatchRegistered(string indexed batchId, string name, string publicKeyHex, address indexed manufacturer);
    event ProductRegistered(string indexed productId, string indexed batchId, string publicKeyHex, address indexed currentOwner);
    event CustodyTransferred(string indexed productId, address indexed previousOwner, address indexed newOwner, string status);
    event VerificationLogged(string indexed productId, string verificationStatus, string location, uint256 timestamp, address indexed verifier);

    modifier onlyProductOwnerOrContractOwner(string memory productId) {
        require(
            _products[productId].currentOwner == msg.sender || msg.sender == contractOwner,
            "Not authorized to transfer custody"
        );
        _;
    }

    constructor() {
        contractOwner = msg.sender;
    }

    function registerBatch(
        string memory batchId,
        string memory name,
        string memory publicKeyHex
    ) public {
        require(bytes(_batches[batchId].batchId).length == 0, "Batch already registered");
        
        _batches[batchId] = Batch({
            batchId: batchId,
            name: name,
            publicKeyHex: publicKeyHex,
            manufacturer: msg.sender,
            registeredAt: block.timestamp
        });

        emit BatchRegistered(batchId, name, publicKeyHex, msg.sender);
    }

    function registerProduct(
        string memory productId,
        string memory batchId,
        string memory publicKeyHex,
        string memory identitySignature
    ) public {
        require(bytes(_products[productId].productId).length == 0, "Product already registered");
        require(bytes(_batches[batchId].batchId).length > 0, "Batch not registered");
        require(
            _batches[batchId].manufacturer == msg.sender || msg.sender == contractOwner,
            "Only batch manufacturer or contract owner can register products"
        );

        _products[productId] = Product({
            productId: productId,
            batchId: batchId,
            publicKeyHex: publicKeyHex,
            identitySignature: identitySignature,
            currentOwner: msg.sender,
            status: "registered",
            registeredAt: block.timestamp
        });

        emit ProductRegistered(productId, batchId, publicKeyHex, msg.sender);
    }

    function transferCustody(
        string memory productId,
        address newOwner,
        string memory newStatus
    ) public onlyProductOwnerOrContractOwner(productId) {
        require(bytes(_products[productId].productId).length > 0, "Product not registered");
        require(newOwner != address(0), "Invalid new owner address");
        
        address previousOwner = _products[productId].currentOwner;
        _products[productId].currentOwner = newOwner;
        _products[productId].status = newStatus;

        emit CustodyTransferred(productId, previousOwner, newOwner, newStatus);
    }

    function logVerification(
        string memory productId,
        string memory verificationStatus,
        string memory location
    ) public {
        require(bytes(_products[productId].productId).length > 0, "Product not registered");

        VerificationLog memory newLog = VerificationLog({
            productId: productId,
            verificationStatus: verificationStatus,
            location: location,
            timestamp: block.timestamp,
            verifier: msg.sender
        });

        _verificationLogs[productId].push(newLog);

        emit VerificationLogged(productId, verificationStatus, location, block.timestamp, msg.sender);
    }

    function getBatch(string memory batchId) public view returns (
        string memory batchIdOut,
        string memory nameOut,
        string memory publicKeyHexOut,
        address manufacturerOut,
        uint256 registeredAtOut
    ) {
        Batch memory b = _batches[batchId];
        require(bytes(b.batchId).length > 0, "Batch not found");
        return (b.batchId, b.name, b.publicKeyHex, b.manufacturer, b.registeredAt);
    }

    function getProduct(string memory productId) public view returns (
        string memory productIdOut,
        string memory batchIdOut,
        string memory publicKeyHexOut,
        string memory identitySignatureOut,
        address currentOwnerOut,
        string memory statusOut,
        uint256 registeredAtOut
    ) {
        Product memory p = _products[productId];
        require(bytes(p.productId).length > 0, "Product not found");
        return (p.productId, p.batchId, p.publicKeyHex, p.identitySignature, p.currentOwner, p.status, p.registeredAt);
    }

    function getVerificationLogs(string memory productId) public view returns (VerificationLog[] memory) {
        return _verificationLogs[productId];
    }
}
