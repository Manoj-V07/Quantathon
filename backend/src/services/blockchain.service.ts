import { ethers } from 'ethers';
import * as fs from 'fs';
import * as path from 'path';

// Sequential Transaction Queue to prevent nonce collisions and bottlenecks
class TransactionQueue {
  private queue: (() => Promise<any>)[] = [];
  private processing = false;

  async enqueue<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      });
      this.processQueue();
    });
  }

  private async processQueue() {
    if (this.processing) return;
    this.processing = true;
    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (task) {
        try {
          await task();
        } catch (e) {
          console.error("Blockchain transaction queue error:", e);
        }
      }
    }
    this.processing = false;
  }
}

const txQueue = new TransactionQueue();

export class BlockchainService {
  private provider: ethers.JsonRpcProvider | null = null;
  private signer: ethers.Wallet | null = null;
  private contract: ethers.Contract | null = null;
  private abi: any[] = [];
  private contractAddress: string = '';
  private currentNonce: number = -1;
  public instanceId: number;

  constructor() {
    this.instanceId = Math.floor(Math.random() * 1000000);
    console.log(`[BlockchainService] Initialized new instance: ${this.instanceId}`);
    this.initialize();
  }

  private initialize() {
    try {
      const rpcUrl = process.env.RPC_URL || 'http://127.0.0.1:8545';
      const privateKey = process.env.PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
      
      let address = process.env.PROVENANCE_CONTRACT_ADDRESS || '';
      if (!address) {
        const addressFilePath = path.join(__dirname, '../../contract-address.txt');
        if (fs.existsSync(addressFilePath)) {
          address = fs.readFileSync(addressFilePath, 'utf8').trim();
        }
      }
      this.contractAddress = address;

      const artifactPath = path.join(__dirname, '../../artifacts/contracts/Provenance.sol/Provenance.json');
      if (fs.existsSync(artifactPath)) {
        const artifact = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
        this.abi = artifact.abi;
      } else {
        this.abi = [
          "function registerBatch(string memory batchId, string memory name, string memory publicKeyHex) public",
          "function registerProduct(string memory productId, string memory batchId, string memory publicKeyHex, string memory identitySignature) public",
          "function transferCustody(string memory productId, address newOwner, string memory newStatus) public",
          "function logVerification(string memory productId, string memory verificationStatus, string memory location) public",
          "function getBatch(string memory batchId) public view returns (string, string, string, address, uint256)",
          "function getProduct(string memory productId) public view returns (string, string, string, string, address, string, uint256)",
          "function getVerificationLogs(string memory productId) public view returns (tuple(string productId, string verificationStatus, string location, uint256 timestamp, address verifier)[])"
        ];
      }

      if (rpcUrl && privateKey) {
        this.provider = new ethers.JsonRpcProvider(rpcUrl);
        this.signer = new ethers.Wallet(privateKey, this.provider);
        if (this.contractAddress) {
          this.contract = new ethers.Contract(this.contractAddress, this.abi, this.signer);
        }
      }
    } catch (error) {
      console.warn("Blockchain Service failed to initialize, running in mock/offline mode:", error);
    }
  }

  public updateContractAddress(address: string) {
    this.contractAddress = address;
    if (this.signer) {
      this.contract = new ethers.Contract(address, this.abi, this.signer);
    }
  }

  private getContract(): ethers.Contract {
    if (!this.contract) {
      this.initialize();
      if (!this.contract) {
        throw new Error("Blockchain contract is not initialized. Please verify hardhat node and deploy status.");
      }
    }
    return this.contract;
  }

  private async getNextNonce(): Promise<number> {
    if (!this.signer || !this.provider) {
      throw new Error("Blockchain service signer not initialized");
    }
    if (this.currentNonce === -1) {
      const address = await this.signer.getAddress();
      this.currentNonce = await this.provider.getTransactionCount(address, "latest");
      console.log(`[BlockchainService ${this.instanceId}] Initialized currentNonce from provider: ${this.currentNonce}`);
    }
    const nonce = this.currentNonce;
    this.currentNonce++;
    return nonce;
  }

  async registerBatch(batchId: string, name: string, publicKeyHex: string): Promise<any> {
    return txQueue.enqueue(async () => {
      console.log(`[BlockchainService ${this.instanceId}] registerBatch called for ${batchId}`);
      const contract = this.getContract();
      const nonce = await this.getNextNonce();
      const tx = await contract.registerBatch(batchId, name, publicKeyHex, { nonce });
      const receipt = await tx.wait();
      return receipt;
    });
  }

  async registerProduct(productId: string, batchId: string, publicKeyHex: string, identitySignature: string): Promise<any> {
    return txQueue.enqueue(async () => {
      console.log(`[BlockchainService ${this.instanceId}] registerProduct called for ${productId}`);
      const contract = this.getContract();
      const nonce = await this.getNextNonce();
      const tx = await contract.registerProduct(productId, batchId, publicKeyHex, identitySignature, { nonce });
      const receipt = await tx.wait();
      return receipt;
    });
  }

  async transferCustody(productId: string, newOwner: string, newStatus: string): Promise<any> {
    return txQueue.enqueue(async () => {
      console.log(`[BlockchainService ${this.instanceId}] transferCustody called for ${productId}`);
      const contract = this.getContract();
      const nonce = await this.getNextNonce();
      const tx = await contract.transferCustody(productId, newOwner, newStatus, { nonce });
      const receipt = await tx.wait();
      return receipt;
    });
  }

  async logVerification(productId: string, verificationStatus: string, location: string): Promise<any> {
    return txQueue.enqueue(async () => {
      console.log(`[BlockchainService ${this.instanceId}] logVerification called for ${productId}`);
      const contract = this.getContract();
      const nonce = await this.getNextNonce();
      const tx = await contract.logVerification(productId, verificationStatus, location, { nonce });
      const receipt = await tx.wait();
      return receipt;
    });
  }

  async getProduct(productId: string): Promise<any> {
    const contract = this.getContract();
    const result = await contract.getProduct(productId);
    return {
      productId: result[0],
      batchId: result[1],
      publicKeyHex: result[2],
      identitySignature: result[3],
      currentOwner: result[4],
      status: result[5],
      registeredAt: Number(result[6])
    };
  }

  async getBatch(batchId: string): Promise<any> {
    const contract = this.getContract();
    const result = await contract.getBatch(batchId);
    return {
      batchId: result[0],
      name: result[1],
      publicKeyHex: result[2],
      manufacturer: result[3],
      registeredAt: Number(result[4])
    };
  }

  async getVerificationLogs(productId: string): Promise<any[]> {
    const contract = this.getContract();
    const logs = await contract.getVerificationLogs(productId);
    return logs.map((log: any) => ({
      productId: log.productId,
      verificationStatus: log.verificationStatus,
      location: log.location,
      timestamp: Number(log.timestamp),
      verifier: log.verifier
    }));
  }
}

export const blockchainService = new BlockchainService();
