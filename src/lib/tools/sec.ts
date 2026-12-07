// 03 // SEC — JWT Decoder, UUID v4/v7, ULID, NanoID, Secrets/Senhas, Base64/URL/HTML UTF-8, Web Crypto Hash/HMAC

// Base64 UTF-8 safe
export function encodeBase64Utf8(text: string, urlSafe = false): string {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    const b64 = btoa(binary);
    return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

export function decodeBase64Utf8(b64: string): string {
    const normalized = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 ? '='.repeat(4 - (normalized.length % 4)) : '';
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
}

export function encodeHtmlEntities(text: string): string {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function decodeHtmlEntities(text: string): string {
    return text
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
}

// JWT Decoder
export interface DecodedJwt {
    header: Record<string, unknown>;
    payload: Record<string, unknown>;
    signature: string;
    status: 'valid-time' | 'expired' | 'not-yet' | 'no-exp';
    statusLabel: string;
    dates: Array<{ claim: string; label: string; brDate: string; relative: string }>;
}

function formatBrDate(unixSeconds: number): string {
    return new Intl.DateTimeFormat('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        dateStyle: 'short',
        timeStyle: 'medium',
    }).format(new Date(unixSeconds * 1000));
}

function formatRelativeSeconds(diffSec: number): string {
    const abs = Math.abs(Math.round(diffSec));
    const prefix = diffSec >= 0 ? 'em ' : 'há ';
    if (abs < 60) return `${prefix}${abs}s`;
    if (abs < 3600) return `${prefix}${Math.floor(abs / 60)} min`;
    if (abs < 86400) return `${prefix}${Math.floor(abs / 3600)}h`;
    return `${prefix}${Math.floor(abs / 86400)} dia(s)`;
}

export function decodeJwt(rawToken: string): DecodedJwt {
    const token = rawToken.trim().replace(/^Bearer\s+/i, '');
    const parts = token.split('.');
    if (parts.length !== 3) {
        throw new Error('JWT inválido: precisa conter 3 partes separadas por ponto (header.payload.signature).');
    }
    const header = JSON.parse(decodeBase64Utf8(parts[0])) as Record<string, unknown>;
    const payload = JSON.parse(decodeBase64Utf8(parts[1])) as Record<string, unknown>;
    const nowSec = Math.floor(Date.now() / 1000);

    const dates: DecodedJwt['dates'] = [];
    const dateClaims: Array<[string, string]> = [
        ['iat', 'Emitido em (iat)'],
        ['nbf', 'Válido a partir de (nbf)'],
        ['exp', 'Expira em (exp)'],
    ];
    for (const [claim, label] of dateClaims) {
        const val = payload[claim];
        if (typeof val === 'number') {
            dates.push({
                claim,
                label,
                brDate: `${formatBrDate(val)} (BRT)`,
                relative: formatRelativeSeconds(val - nowSec),
            });
        }
    }

    let status: DecodedJwt['status'] = 'no-exp';
    let statusLabel = 'Sem claim de expiração (exp)';
    if (typeof payload.nbf === 'number' && payload.nbf > nowSec) {
        status = 'not-yet';
        statusLabel = `Ainda não ativo (${formatRelativeSeconds(payload.nbf - nowSec)})`;
    } else if (typeof payload.exp === 'number') {
        if (payload.exp < nowSec) {
            status = 'expired';
            statusLabel = `Expirado ${formatRelativeSeconds(payload.exp - nowSec)}`;
        } else {
            status = 'valid-time';
            statusLabel = `Ativo (expira ${formatRelativeSeconds(payload.exp - nowSec)})`;
        }
    }

    return { header, payload, signature: parts[2], status, statusLabel, dates };
}

// IDs & Secrets
function randomBytes(length: number): Uint8Array {
    const arr = new Uint8Array(length);
    crypto.getRandomValues(arr);
    return arr;
}

export function generateUuidV4(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
        return crypto.randomUUID();
    }
    const b = randomBytes(16);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuidV7(): string {
    const b = randomBytes(16);
    const now = BigInt(Date.now());
    b[0] = Number((now >> 40n) & 0xffn);
    b[1] = Number((now >> 32n) & 0xffn);
    b[2] = Number((now >> 24n) & 0xffn);
    b[3] = Number((now >> 16n) & 0xffn);
    b[4] = Number((now >> 8n) & 0xffn);
    b[5] = Number(now & 0xffn);
    b[6] = (b[6] & 0x0f) | 0x70; // version 7
    b[8] = (b[8] & 0x3f) | 0x80; // variant RFC 4122
    const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const CROCKFORD = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function generateUlid(): string {
    let time = Date.now();
    let timeStr = '';
    for (let i = 0; i < 10; i++) {
        timeStr = CROCKFORD[time % 32] + timeStr;
        time = Math.floor(time / 32);
    }
    const rand = randomBytes(16);
    let randStr = '';
    for (let i = 0; i < 16; i++) {
        randStr += CROCKFORD[rand[i] % 32];
    }
    return timeStr + randStr;
}

const NANO_ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-';

export function generateNanoId(size = 21): string {
    const bytes = randomBytes(size);
    let out = '';
    for (let i = 0; i < size; i++) {
        out += NANO_ALPHABET[bytes[i] & 63];
    }
    return out;
}

export function generateSecretKey(bytesLen = 32, encoding: 'hex' | 'base64url' = 'hex'): string {
    const bytes = randomBytes(bytesLen);
    if (encoding === 'hex') {
        return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generatePassword(opts: {
    length: number;
    upper: boolean;
    lower: boolean;
    digits: boolean;
    symbols: boolean;
}): { password: string; entropyBits: number } {
    let charset = '';
    if (opts.lower) charset += 'abcdefghijkmnopqrstuvwxyz';
    if (opts.upper) charset += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    if (opts.digits) charset += '23456789';
    if (opts.symbols) charset += '!@#$%&*()-_=+[]{}';
    if (!charset) charset = 'abcdefghijkmnopqrstuvwxyz23456789';

    const bytes = randomBytes(opts.length);
    let password = '';
    for (let i = 0; i < opts.length; i++) {
        password += charset[bytes[i] % charset.length];
    }
    const entropyBits = Math.round(opts.length * Math.log2(charset.length));
    return { password, entropyBits };
}

// Web Crypto Hash & HMAC
export type HashAlgorithm = 'SHA-256' | 'SHA-512' | 'SHA-1';

function bufferToHex(buf: ArrayBuffer): string {
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function computeHash(
    data: string | ArrayBuffer,
    algorithm: HashAlgorithm,
): Promise<string> {
    const bytes =
        typeof data === 'string' ? new TextEncoder().encode(data) : data;
    const digest = await crypto.subtle.digest(algorithm, bytes);
    return bufferToHex(digest);
}

export async function computeHmac(
    message: string,
    secret: string,
    algorithm: HashAlgorithm,
): Promise<string> {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
        'raw',
        enc.encode(secret),
        { name: 'HMAC', hash: algorithm },
        false,
        ['sign'],
    );
    const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
    return bufferToHex(sig);
}
