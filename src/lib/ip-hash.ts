import { IP_HASH_SECRET } from 'astro:env/server';

import { hmacSha256Hex } from '@/utils/crypto';

/** HMAC of an IP, for rate limiting and audit without storing the address. */
export const hashIp = (ip: string) => hmacSha256Hex(IP_HASH_SECRET, ip);
