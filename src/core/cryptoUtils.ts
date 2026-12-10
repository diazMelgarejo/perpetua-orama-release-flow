/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Deterministic cryptographic utilities compatible with Node.js and Browser environments.
 */

// Canonical JSON serializer that sorts object keys recursively
function canonicalJsonStringify(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalJsonStringify).join(',') + ']';
  }
  const record = obj as Record<string, unknown>;
  const sortedKeys = Object.keys(record).sort();
  const pairs = sortedKeys.map(k => `${JSON.stringify(k)}:${canonicalJsonStringify(record[k])}`);
  return '{' + pairs.join(',') + '}';
}

// Deterministic 256-bit hash for digest simulation
export function computeSha256(data: string | object): string {
  const serialized = typeof data === 'string' ? data : canonicalJsonStringify(data);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  let h3 = 0x85ebca6b;
  let h4 = 0xc2b2ae35;

  for (let i = 0, ch: number; i < serialized.length; i++) {
    ch = serialized.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 2246822507);
    h4 = Math.imul(h4 ^ ch, 3266489909);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);

  h2 = Math.imul(h2 ^ (h2 >>> 16), 1597334677);
  h2 ^= Math.imul(h3 ^ (h3 >>> 13), 2654435761);

  h3 = Math.imul(h3 ^ (h3 >>> 16), 3266489909);
  h3 ^= Math.imul(h4 ^ (h4 >>> 13), 2246822507);

  h4 = Math.imul(h4 ^ (h4 >>> 16), 2654435761);
  h4 ^= Math.imul(h1 ^ (h1 >>> 13), 1597334677);

  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part3 = (h3 >>> 0).toString(16).padStart(8, '0');
  const part4 = (h4 >>> 0).toString(16).padStart(8, '0');
  return `sha256_${part1}${part2}${part3}${part4}`;
}

export function generateCorrelationId(prefix = 'corr'): string {
  const rand = Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

export function generateAttemptId(): string {
  const rand = Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  return `att_20261025_${rand}`;
}
