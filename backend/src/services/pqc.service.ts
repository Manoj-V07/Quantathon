import { ml_dsa87 } from '@noble/post-quantum/ml-dsa.js';
import * as crypto from 'crypto';

const ENCRYPTION_ALGORITHM = 'aes-256-gcm';

/**
 * Generates a post-quantum Dilithium5 (ML-DSA-87) key pair.
 * Returns public and private keys encoded in hex format.
 */
export function generateDilithiumKeyPair(): { publicKeyHex: string; privateKeyHex: string } {
  const keys = ml_dsa87.keygen();
  return {
    publicKeyHex: Buffer.from(keys.publicKey).toString('hex'),
    privateKeyHex: Buffer.from(keys.secretKey).toString('hex'),
  };
}

/**
 * Signs a text message using a Dilithium5 private key.
 * Both input private key and output signature are hex-encoded.
 */
export function signMessage(privateKeyHex: string, message: string): string {
  const privateKeyBytes = Uint8Array.from(Buffer.from(privateKeyHex, 'hex'));
  const messageBytes = new TextEncoder().encode(message);
  const signatureBytes = ml_dsa87.sign(messageBytes, privateKeyBytes);
  return Buffer.from(signatureBytes).toString('hex');
}

/**
 * Verifies a Dilithium5 signature for a message and public key.
 */
export function verifySignature(publicKeyHex: string, message: string, signatureHex: string): boolean {
  try {
    const publicKeyBytes = Uint8Array.from(Buffer.from(publicKeyHex, 'hex'));
    const messageBytes = new TextEncoder().encode(message);
    const signatureBytes = Uint8Array.from(Buffer.from(signatureHex, 'hex'));
    return ml_dsa87.verify(signatureBytes, messageBytes, publicKeyBytes);
  } catch (error) {
    console.error('PQC verification error:', error);
    return false;
  }
}

/**
 * Encrypts a private key using AES-256-GCM.
 * Used for secure storage of the product's private key.
 */
export function encryptPrivateKey(privateKeyHex: string, secretKey: string): {
  ivHex: string;
  encryptedDataHex: string;
  authTagHex: string;
} {
  const key = crypto.createHash('sha256').update(secretKey).digest();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ENCRYPTION_ALGORITHM, key, iv);
  
  let encrypted = cipher.update(privateKeyHex, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  return {
    ivHex: iv.toString('hex'),
    encryptedDataHex: encrypted,
    authTagHex: authTag,
  };
}

/**
 * Decrypts a private key using AES-256-GCM.
 */
export function decryptPrivateKey(
  ivHex: string,
  encryptedDataHex: string,
  authTagHex: string,
  secretKey: string
): string {
  const key = crypto.createHash('sha256').update(secretKey).digest();
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const decipher = crypto.createDecipheriv(ENCRYPTION_ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedDataHex, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
