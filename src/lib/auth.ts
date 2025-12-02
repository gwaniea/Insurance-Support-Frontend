// src/lib/auth.ts
import type { UserProfile } from '@/interfaces/auth.interface';

// Kunci LocalStorage
const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export function setLocalStorage<T>(key: string, value: T): void {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
  } catch (error) {
    console.error(`Gagal menyimpan ke localStorage "${key}":`, error);
  }
}

export function getLocalStorage<T>(key: string): T | null {
  try {
    const item = localStorage.getItem(key);
    if (!item) return null;
    return JSON.parse(item) as T;
  } catch {
    return null;
  }
}

export function removeLocalStorage(key: string): void {
  localStorage.removeItem(key);
}

export function clearLocalStorage(): void {
  localStorage.clear();
}

export function getAuthToken(): string | null {
  return getLocalStorage<string>(TOKEN_KEY);
}

export function getCurrentUser(): UserProfile | null {
  return getLocalStorage<UserProfile>(USER_KEY);
}

// Fungsi sederhana untuk decode JWT tanpa library eksternal
export function parseJwt(token: string): UserProfile | null {
  try {
    // 1. Cek apakah token string kosong
    if (!token) return null;

    // 2. Split token menjadi parts
    const parts = token.split('.');

    // 3. Validasi struktur JWT (harus ada Header.Payload.Signature)
    // Kita butuh bagian Payload (index 1)
    if (parts.length < 2) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');

    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map(function (c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        })
        .join('')
    );

    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Gagal decode token:', e);
    return null;
  }
}
