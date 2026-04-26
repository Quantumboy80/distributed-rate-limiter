import { RateLimitConfig, RateLimitResult, StorageAdapter } from '../types';

export class TokenBucketAlgorithm {
  constructor(private config: RateLimitConfig, private storage: StorageAdapter) {}

  async check(key: string): Promise<RateLimitResult> {
    const storageKey = `${this.config.keyPrefix || 'tb'}:${key}`;
    const now = Math.floor(Date.now() / 1000);

    let tokens = (await this.storage.get(storageKey)) || this.config.limit;

    if (tokens > 0) {
      tokens--;
      await this.storage.set(storageKey, tokens, this.config.window);

      return {
        allowed: true,
        limit: this.config.limit,
        remaining: Math.floor(tokens),
        resetAt: now + this.config.window,
      };
    }

    return {
      allowed: false,
      limit: this.config.limit,
      remaining: 0,
      resetAt: now + this.config.window,
      retryAfter: Math.ceil(this.config.window / this.config.limit),
    };
  }
}