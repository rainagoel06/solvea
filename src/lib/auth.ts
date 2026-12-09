import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hash a plain text password using scrypt with a random salt.
 */
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const passwordSalt = salt || randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, passwordSalt, 64);
  return {
    hash: derivedKey.toString("hex"),
    salt: passwordSalt,
  };
}

/**
 * Verify a plain text password against a stored hash and salt.
 */
export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  try {
    const { hash: newHash } = hashPassword(password, salt);
    const bufA = Buffer.from(newHash, "hex");
    const bufB = Buffer.from(storedHash, "hex");
    if (bufA.length !== bufB.length) return false;
    return timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

/**
 * Generate a cryptographically secure random session token.
 */
export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}
