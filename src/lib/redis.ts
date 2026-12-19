import { Redis } from "@upstash/redis";

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

export function getRedisClient(): Redis | null {
  if (!url || !token) {
    return null;
  }

  return new Redis({ url, token });
}
