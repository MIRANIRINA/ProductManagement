import * as crypto from 'crypto';
import type { JwtPayload } from '@/types';

// Simple JWT implementation without external dependencies
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key-change-in-production';

interface JwtHeader {
  alg: string;
  typ: string;
}

function base64UrlEncode(data: string): string {
  return Buffer.from(data)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

function base64UrlDecode(data: string): string {
  let base64 = data
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  
  // Add padding if needed
  const padding = 4 - (base64.length % 4);
  if (padding !== 4) {
    base64 += '='.repeat(padding);
  }
  
  return Buffer.from(base64, 'base64').toString();
}

export function signToken(payload: Omit<JwtPayload, 'iat' | 'exp'>, expiresIn: number = 7 * 24 * 60 * 60): string {
  const header: JwtHeader = {
    alg: 'HS256',
    typ: 'JWT',
  };

  const now = Math.floor(Date.now() / 1000);
  const jwtPayload: JwtPayload = {
    ...payload,
    iat: now,
    exp: now + expiresIn,
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(jwtPayload));

  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;

    // Verify signature
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '');

    if (signature !== expectedSignature) {
      return null;
    }

    // Decode and verify payload
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as JwtPayload;
    
    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// Simple bcrypt-like password hashing using native Node crypto (not as secure as bcryptjs, but suitable for demo)
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex');
  const iterations = 100000;
  const keyLength = 64;
  
  const derivedKey = crypto.pbkdf2Sync(
    password,
    salt,
    iterations,
    keyLength,
    'sha256'
  );

  return `${salt}:${derivedKey.toString('hex')}:${iterations}`;
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  try {
    const [salt, derivedKeyHex, iterations] = hash.split(':');
    
    if (!salt || !derivedKeyHex || !iterations) {
      return false;
    }

    const testKey = crypto.pbkdf2Sync(
      password,
      salt,
      parseInt(iterations),
      64,
      'sha256'
    );

    return testKey.toString('hex') === derivedKeyHex;
  } catch {
    return false;
  }
}

export function extractTokenFromHeader(authHeader: string | undefined): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.slice(7);
}
