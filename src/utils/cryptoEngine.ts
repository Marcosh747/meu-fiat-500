// WebCrypto client-side encryption module for Google Drive Backups
// Uses AES-256-GCM with PBKDF2 key derivation for robust offline security.

const SALT_SIZE = 16;
const IV_SIZE = 12; // 96 bits for AES-GCM
const KEY_ITERATIONS = 100000;

// Helper: Convert ArrayBuffer to Base64
function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Helper: Convert Base64 to Uint8Array
function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// Derive CryptoKey from user passphrase
async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const passphraseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: KEY_ITERATIONS,
      hash: 'SHA-256',
    },
    passphraseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

// Encrypt JSON text string with passphrase
export async function encryptBackupData(dataJson: string, passphrase: string): Promise<string> {
  if (!passphrase || passphrase.trim() === '') {
    throw new Error('A senha de criptografia não pode estar em branco.');
  }

  const enc = new TextEncoder();
  const plaintext = enc.encode(dataJson);

  const salt = crypto.getRandomValues(new Uint8Array(SALT_SIZE));
  const iv = crypto.getRandomValues(new Uint8Array(IV_SIZE));

  const key = await deriveKey(passphrase, salt);

  const ciphertextBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  );

  const ciphertext = new Uint8Array(ciphertextBuffer);

  // Pack: salt (16 bytes) + iv (12 bytes) + ciphertext
  const packed = new Uint8Array(salt.length + iv.length + ciphertext.length);
  packed.set(salt, 0);
  packed.set(iv, salt.length);
  packed.set(ciphertext, salt.length + iv.length);

  return bufferToBase64(packed.buffer);
}

// Decrypt ciphertext base64 string with passphrase
export async function decryptBackupData(encryptedBase64: string, passphrase: string): Promise<string> {
  if (!passphrase || passphrase.trim() === '') {
    throw new Error('A senha de criptografia é necessária para descriptografar.');
  }

  const packed = base64ToBuffer(encryptedBase64);

  if (packed.length < SALT_SIZE + IV_SIZE) {
    throw new Error('Arquivo de backup corrompido ou formato inválido.');
  }

  const salt = packed.slice(0, SALT_SIZE);
  const iv = packed.slice(SALT_SIZE, SALT_SIZE + IV_SIZE);
  const ciphertext = packed.slice(SALT_SIZE + IV_SIZE);

  const key = await deriveKey(passphrase, salt);

  try {
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedBuffer);
  } catch (err) {
    throw new Error('Senha incorreta ou arquivo de backup adulterado.');
  }
}

// Calculate SHA-256 hash string for checksum verification
export async function calculateChecksum(dataStr: string): Promise<string> {
  const enc = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(dataStr));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
