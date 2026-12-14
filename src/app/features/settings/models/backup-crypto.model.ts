export type EncryptedBackupPayloadType = 'json' | 'zip';

export interface EncryptedBackupEnvelope {
  format: 'bookstack-encrypted-backup';
  version: 1 | 2;
  payloadType: EncryptedBackupPayloadType;
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  cipher: 'AES-GCM-256';
  salt: string;
  iv: string;
  ciphertext: string;
  exportedAt: string;
}
