# Implementation Plan: Quantum-Authenticated Product Provenance Platform ("Real or Fake?")

This project establishes a next-generation product verification and supply chain provenance platform. It combines **Post-Quantum Cryptography (PQC)**, **Blockchain**, **AI Anomaly Detection**, **Digital Twins**, and **Dynamic QR Verification** to secure physical-to-digital authentication and ensure total transparency.

---

## Technical Architecture Overview

The system features a multi-tiered architecture that secures every touchpoint of a product's lifecycle:

```mermaid
graph TD
    %% Roles
    M[Manufacturer] -->|Registers / Signs| BE[Express Backend]
    L[Logistics / IoT] -->|Telemetry / Custody| BE
    C[Consumer / Inspector] -->|Scans Dynamic QR| BE
    
    %% Backend Services
    subgraph Backend Services [Express App & Microservices]
        BE -->|Verify / Sign| PQC[PQC Crypto Module: Kyber / Dilithium]
        BE -->|Log Event| BC[Blockchain Gateway: Web3 / Hyperledger]
        BE -->|Audit Scan| AI[AI Counterfeit Detection Engine: Python]
        BE -->|State / Metadata| DB[(MongoDB: Digital Twins & Audits)]
    end

    %% External Infrastructure
    subgraph Blockchain Network
        BC --> SC[Smart Contracts: Provenance Ledger]
    end
    
    subgraph AI Model Service
        AI --> INF[Anomaly Detection Inference: Isolation Forest / Autoencoder]
    end
```

### 1. Cryptographic Identity Scheme
- **Digital Twin Identity**: Each product is assigned a unique UUID.
- **PQC Verification**: 
  - During manufacturing, the backend generates a public/private keypair using **crystals-dilithium** (e.g., Dilithium5 for maximum security) for each product batch or individual item.
  - The private key is securely stored in a hardware security module (HSM) or encrypted vault, while the public key is registered on the Blockchain.
  - Every verification request utilizes **crystals-kyber** (Kyber768/1024) to establish a secure, ephemeral session key between the scanning client (or client-facing validation gateway) and the authentication server, preventing interception of scan parameters.
- **Dynamic QR Protocol**:
  1. The QR code shown on packaging/displays is not static. It points to a unique verification URL with a dynamic query token: `https://verify.realorfake.io/verify/prod_<uuid>?token=<ephemeral_token>&ts=<timestamp>`.
  2. The `<ephemeral_token>` is generated using an HMAC-SHA256 of the product ID, request timestamp, and a rotating server secret, or signed by the product's unique keys.
  3. Tokens have a strict expiration window (e.g., 60 seconds) and are single-use. If a QR code is photocopied, subsequent scans will present expired or double-spent tokens, triggering immediate AI alerts.

### 2. AI Counterfeit Detection Engine
The AI engine runs as a service (FastAPI/Python) processing verification telemetry:
- **Feature Extraction**:
  - `Delta_t`: Time difference between subsequent scans of the same product ID.
  - `Velocity`: Distance between consecutive scan geolocations divided by `Delta_t` (flags impossible travel anomalies).
  - `Geographical Density`: Historical failure rates in the scanning region.
  - `Retailer Trust Profile`: Verification rates and flags on the scanning retailer's account.
  - `Scan Frequency Counter`: Absolute number of scans for a single physical product.
- **Algorithmic Approach**:
  - **Supervised Classifier**: Logistic Regression / XGBoost trained on simulated scan patterns (normal vs. known duplicate clones).
  - **Unsupervised Anomaly Detector**: Isolation Forest or Autoencoder modeling normal scanning sequences to flag outlier requests.

### 3. Blockchain & Smart Contract Structure
- **Hyperledger Fabric or Ethereum/EVMLedger**:
  - `ProductRegistry` Contract: Stores product public keys, manufacturer metadata, and batch details.
  - `CustodyLedger` Contract: Records transit hops (Manufacturer $\rightarrow$ Distributor $\rightarrow$ Retailer $\rightarrow$ Consumer).
  - `VerificationAudit` Contract: Records hashed metadata of both successful and failed scan attempts for permanent compliance audits.

---

## User Review Required

> [!IMPORTANT]
> ### Key Architectural Decisions
> 1. **Blockchain Technology**: Hyperledger Fabric offers permissioned consensus, high throughput, and zero gas fees, making it ideal for enterprise supply chains. An Ethereum Testnet (or Arbitrum L2 testnet) is easier to implement for a public-facing pilot. We recommend starting with **Arbitrum Sepolia** (EVM) for transparency and developer velocity.
> 2. **Post-Quantum Cryptography Implementation**: True browser-side WASM execution of Kyber/Dilithium is heavy. We propose offloading the PQC key management to the backend API or dedicated crypto-microservice, using standard TLS/HTTPS for client-to-server security, with PQC signatures generated at the backend for database/blockchain storage.

---

## Open Questions

> [!WARNING]
> 1. **IoT Telemetry Hardware**: Are physical IoT sensors already in use on packaging (like smart seals with NFC/RFID and environmental logs), or should we simulate the ingestion of temperature, humidity, and seal status via mock API endpoints?
> 2. **Dynamic QR Presentation**: How will the physical product display a dynamic QR code? (e.g., is it printed on electronic-ink screens on high-value crates, generated dynamically on a retail terminal, or does the consumer scan a static QR code that redirects to a dynamic session verification process)? We assume the latter (Client-App redirect verification session) for practical deployment on consumer packages.

---

## Proposed Phase-by-Phase Implementation Plan

### Phase 1: Architecture, Data Modeling & PQC Layer (Weeks 1-2)
Establish the backend server, database schemas, and cryptographic library integrations.

* **Tasks**:
  * Set up Node.js Express server with TypeScript.
  * Initialize MongoDB schema for **Digital Twins**, **Users** (Manufacturers, Retailers, Consumers), **Batches**, and **ScanLogs**.
  * Integrate post-quantum cryptographic libraries (e.g., node wrappers for `oqs` - Open Quantum Safe, or pure JS WASM implementations).
  * Build scripts to generate product identity pairs: `Dilithium` private/public key pairs.
  * Create base APIs for product registration.

```
project-root/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB & Environment setup
│   │   ├── controllers/     # Authentication, Product, Scan controllers
│   │   ├── models/          # Mongoose Schemas (DigitalTwin, ScanLog)
│   │   ├── services/        # PQC signature helpers, Blockchain handlers
│   │   └── index.ts
│   └── package.json
```

---

### Phase 2: Blockchain & Provenance Layer (Weeks 3-4)
Write, compile, and deploy smart contracts to track supply chain transitions.

* **Tasks**:
  * Write Solidity smart contracts:
    * `Provenance.sol`: Handles ownership transfer (`transferCustody`), verification events, and batch registrations.
  * Set up Hardhat suite for compiling, testing, and deploying contracts.
  * Develop backend web3 gateway service (`ethers.js`) to invoke contract write/read methods.
  * Add background workers for queueing blockchain transactions to avoid API bottlenecks.

---

### Phase 3: Digital Twin & Dynamic QR Authentication (Weeks 5-6)
Develop the core authentication logic, dynamic URL validation, and telemetry logging.

* **Tasks**:
  * Implement dynamic token generator (`HMAC-SHA256` token with 1-minute TTL).
  * Create verification API endpoint `/api/verify` that checks:
    * Token expiration.
    * Replay occurrences (one-time use check via Redis cache).
    * Blockchain signature matches.
  * Design Digital Twin state updates (appending repair logs, environmental criteria, ESG metrics).

---

### Phase 4: AI Counterfeit Detection Engine (Weeks 7-8)
Build the Python-based AI microservice to rate product trust.

* **Tasks**:
  * Set up Python FastAPI microservice.
  * Write the Anomaly Detection pipeline:
    * Compute geospatial distance using Haversine formula on scan coordinates.
    * Perform frequency-count checks on identical product IDs.
  * Train an **Isolation Forest** classifier on synthetic baseline logs.
  * Expose an `/api/analyze-scan` endpoint returning an anomaly probability score ($0.0$ to $1.0$).
  * Wire backend Express API to call the AI microservice on every scan attempt to compute the dynamic **Product Trust Score**.

---

### Phase 5: Dashboard & Frontend Portals (Weeks 9-11)
Develop the rich responsive React web application.

* **Tasks**:
  * Build standard design system (`index.css`) incorporating sleek dark mode, glowing accents, and dynamic animations.
  * Implement **Consumer verification screen** (visual Trust Score meter, Digital Twin journey map, carbon/ESG reporting tracker).
  * Build **Manufacturer console**:
    * Batch registration portal.
    * **Counterfeit Heat Map**: Leaflet.js / Google Maps visualizing geographical scan locations flagged as high-risk.
    * **Smart Recall Manager**: Button to flag a batch as defective, triggering push alerts and marking records on-chain.
  * Integrate responsive navigation and interactive states.

---

### Phase 6: System Integration, Testing & Launch (Week 12)
Conduct end-to-end audits and system validations.

* **Tasks**:
  * Write unit and integration tests for PQC signature validation, smart contracts, and AI classification.
  * Run simulated attack scripts (e.g., rapid duplicate scans, out-of-order custody transfers, replay attacks).
  * Optimize database queries and setup caching layers (Redis) for high-performance scanning APIs.
  * Prepare documentation and deployment pipelines.

---

## Verification Plan

### Automated Tests
- **PQC Tests**: Run cryptography verification scripts to ensure that signatures created via Dilithium private key are correctly verified by the public key on-chain.
- **Backend API Tests**: Mocha/Chai or Jest tests simulating the verification sequence (valid vs. expired vs. replayed tokens).
- **Smart Contract Tests**: Hardhat tests checking ownership transfer access controls and state persistence.

### Manual Verification
- Generate a batch of products, print dynamic QR codes, and scan them under different scenarios:
  1. Scan within 30 seconds (Success $\rightarrow$ Trust Score 95+).
  2. Scan twice with the same QR code (Second attempt fails $\rightarrow$ Trust Score drops $\rightarrow$ Flagged on heat map).
  3. Scan the code in London, then scan a copy of it 5 minutes later in New York (Impossible velocity flagged $\rightarrow$ Trust Score drops $\rightarrow$ Heat map pins both locations).
