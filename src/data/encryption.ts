// src/data/encryption.ts
// AES-256-GCM encryption layer for all local data.
// The encryption key is stored in expo-secure-store (hardware-backed on Android).
// All data written to AsyncStorage is encrypted at rest.

import * as SecureStore from 'expo-secure-store';
import {
  AESEncryptionKey,
  AESSealedData,
  aesEncryptAsync,
  aesDecryptAsync,
} from 'expo-crypto/build/aes';

const KEY_STORAGE_KEY = '@recoverypath_encryption_key';

let cachedKey: AESEncryptionKey | null = null;

/**
 * Get or create the AES-256 encryption key.
 * The key is stored in expo-secure-store which uses the Android Keystore
 * (hardware-backed) on Android, and the iOS Keychain on iOS.
 */
async function getOrCreateKey(): Promise<AESEncryptionKey> {
  if (cachedKey) return cachedKey;

  // Try to load existing key from secure storage
  const storedKeyBase64 = await SecureStore.getItemAsync(KEY_STORAGE_KEY);

  if (storedKeyBase64) {
    cachedKey = await AESEncryptionKey.import(storedKeyBase64, 'base64');
    return cachedKey;
  }

  // First launch — generate a new AES-256 key
  const newKey = await AESEncryptionKey.generate(256);
  const keyBase64 = await newKey.encoded('base64');
  await SecureStore.setItemAsync(KEY_STORAGE_KEY, keyBase64);
  cachedKey = newKey;
  return cachedKey;
}

/**
 * Encrypt a plaintext string using AES-256-GCM.
 * Returns a base64-encoded string containing: IV + ciphertext + auth tag.
 *
 * The plaintext is first encoded to UTF-8, then encrypted.
 * The output is a single base64 string that bundles IV + ciphertext + GCM tag.
 */
export async function encrypt(plaintext: string): Promise<string> {
  const key = await getOrCreateKey();

  // Encode plaintext string to Uint8Array (UTF-8)
  const encoder = new TextEncoder();
  const plaintextBytes = encoder.encode(plaintext);

  const sealed = await aesEncryptAsync(plaintextBytes, key);

  // combined = IV (12 bytes) + ciphertext + GCM tag (16 bytes), as base64
  const combined = await sealed.combined('base64');
  return combined as string;
}

/**
 * Decrypt a base64-encoded sealed string (IV + ciphertext + tag).
 * Returns the original plaintext string.
 */
export async function decrypt(encryptedBase64: string): Promise<string> {
  const key = await getOrCreateKey();

  const sealed = AESSealedData.fromCombined(encryptedBase64);

  // Decrypt returns Uint8Array (bytes output)
  const decryptedBytes = await aesDecryptAsync(sealed, key, {
    output: 'bytes',
  });

  // Decode Uint8Array (UTF-8) back to string
  const decoder = new TextDecoder();
  return decoder.decode(decryptedBytes as Uint8Array);
}
