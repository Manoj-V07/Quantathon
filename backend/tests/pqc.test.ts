import {
  generateDilithiumKeyPair,
  signMessage,
  verifySignature,
  encryptPrivateKey,
  decryptPrivateKey,
} from '../src/services/pqc.service';

describe('PQC Cryptographic Service (Dilithium5)', () => {
  let publicKeyHex: string;
  let privateKeyHex: string;
  const message = 'Verification Challenge: prod_1234-abcd-5678';

  beforeAll(() => {
    const keys = generateDilithiumKeyPair();
    publicKeyHex = keys.publicKeyHex;
    privateKeyHex = keys.privateKeyHex;
  });

  test('should generate valid Dilithium keypair', () => {
    expect(publicKeyHex).toBeDefined();
    expect(privateKeyHex).toBeDefined();
    expect(publicKeyHex.length).toBeGreaterThan(0);
    expect(privateKeyHex.length).toBeGreaterThan(0);
  });

  test('should sign a message and verify signature successfully', () => {
    const signature = signMessage(privateKeyHex, message);
    expect(signature).toBeDefined();
    expect(signature.length).toBeGreaterThan(0);

    const isValid = verifySignature(publicKeyHex, message, signature);
    expect(isValid).toBe(true);
  });

  test('should fail verification if message is modified', () => {
    const signature = signMessage(privateKeyHex, message);
    const modifiedMessage = message + '_tampered';
    const isValid = verifySignature(publicKeyHex, modifiedMessage, signature);
    expect(isValid).toBe(false);
  });

  test('should fail verification if signature is modified', () => {
    const signature = signMessage(privateKeyHex, message);
    const tamperedSignature = (signature[0] === 'a' ? 'b' : 'a') + signature.substring(1);
    const isValid = verifySignature(publicKeyHex, message, tamperedSignature);
    expect(isValid).toBe(false);
  });

  test('should fail verification if public key is incorrect', () => {
    const signature = signMessage(privateKeyHex, message);
    const otherKeys = generateDilithiumKeyPair();
    const isValid = verifySignature(otherKeys.publicKeyHex, message, signature);
    expect(isValid).toBe(false);
  });

  test('should encrypt and decrypt private key successfully using AES-256-GCM', () => {
    const vaultSecret = 'my-vault-encryption-secret-123!';
    const encrypted = encryptPrivateKey(privateKeyHex, vaultSecret);
    
    expect(encrypted.ivHex).toBeDefined();
    expect(encrypted.encryptedDataHex).toBeDefined();
    expect(encrypted.authTagHex).toBeDefined();

    const decrypted = decryptPrivateKey(
      encrypted.ivHex,
      encrypted.encryptedDataHex,
      encrypted.authTagHex,
      vaultSecret
    );
    expect(decrypted).toBe(privateKeyHex);
  });
});
