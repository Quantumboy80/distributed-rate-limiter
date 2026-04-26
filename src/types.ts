export interface RateLimitConfig {
  algorithm: 'token-bucket' | 'sliding-window' | 'leaky-bucket';
  limit: number;
  window: number;
  keyPrefix?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfter?: number;
}

export interface StorageAdapter {
  get(key: string): Promise<number | null>;
  set(key: string, value: number, ttl: number): Promise<void>;
  delete(key: string): Promise<void>;
  increment(key: string, amount: number): Promise<number>;
}