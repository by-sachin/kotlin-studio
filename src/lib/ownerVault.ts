const VAULT_STORAGE_KEY = 'kotlin_studio_owner_vault'
const PBKDF2_ITERATIONS = 150_000

interface StoredVault {
  v: 1
  login: string
  salt: string
  iv: string
  ciphertext: string
  createdAt: string
}

export interface VaultPayload {
  token: string
  login: string
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

function base64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(base64)
  const buffer = new ArrayBuffer(binary.length)
  const bytes = new Uint8Array(buffer)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function deriveKey(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
): Promise<CryptoKey> {
  const encoder = new TextEncoder()
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey'],
  )

  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

function readRawVault(): StoredVault | null {
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<StoredVault>
    if (
      parsed.v === 1 &&
      typeof parsed.salt === 'string' &&
      typeof parsed.iv === 'string' &&
      typeof parsed.ciphertext === 'string' &&
      typeof parsed.login === 'string'
    ) {
      return parsed as StoredVault
    }
    return null
  } catch {
    return null
  }
}

export function isWebCryptoAvailable(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.crypto !== 'undefined' &&
    typeof window.crypto.subtle !== 'undefined'
  )
}

export function hasOwnerVault(): boolean {
  return readRawVault() !== null
}

export function getOwnerVaultInfo(): { login: string; createdAt: string } | null {
  const vault = readRawVault()
  if (!vault) return null
  return { login: vault.login, createdAt: vault.createdAt }
}

export async function saveOwnerVault(
  password: string,
  token: string,
  login: string,
): Promise<void> {
  if (!isWebCryptoAvailable()) {
    throw new Error('Secure browser encryption (Web Crypto) is unavailable.')
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(16)))
  const iv = window.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(12)))
  const key = await deriveKey(password, salt)

  const payload: VaultPayload = { token, login }
  const encoded = new TextEncoder().encode(JSON.stringify(payload))

  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded,
  )

  const record: StoredVault = {
    v: 1,
    login,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(encryptedBuffer)),
    createdAt: new Date().toISOString(),
  }

  try {
    window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(record))
  } catch {
    throw new Error('Could not save encrypted password vault in browser storage.')
  }
}

export async function unlockOwnerVault(password: string): Promise<VaultPayload> {
  if (!isWebCryptoAvailable()) {
    throw new Error('Secure browser encryption (Web Crypto) is unavailable.')
  }

  const vault = readRawVault()
  if (!vault) {
    throw new Error('No password vault is configured on this browser yet.')
  }

  const salt = base64ToBytes(vault.salt)
  const iv = base64ToBytes(vault.iv)
  const ciphertext = base64ToBytes(vault.ciphertext)
  const key = await deriveKey(password, salt)

  try {
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      ciphertext,
    )
    const json = new TextDecoder().decode(decryptedBuffer)
    const parsed = JSON.parse(json) as Partial<VaultPayload>
    if (typeof parsed.token !== 'string' || typeof parsed.login !== 'string') {
      throw new Error('Vault data is invalid.')
    }
    return { token: parsed.token, login: parsed.login }
  } catch {
    throw new Error('Incorrect password. Please try again.')
  }
}

export function clearOwnerVault(): void {
  try {
    window.localStorage.removeItem(VAULT_STORAGE_KEY)
  } catch {
    // Ignore storage error
  }
}
