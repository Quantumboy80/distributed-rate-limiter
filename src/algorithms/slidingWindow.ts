import { RateLimitConfig, RateLimitResult, StorageAdapter } from '../types';

export class SlidingWindowAlgorithm {
  constructor(private config: RateLimitConfig, private storage: StorageAdapter) {}

  async check(key: string): Promise<RateLimitResult> {
    const storageKey = `${this.config.keyPrefix || 'sw'}:${key}`;
    const now = Math.floor(Date.now() / 1000);

    const count = (await this.storage.get(storageKey)) || 0;

    if (count < this.config.limit) {
      await this.storage.set(storageKey, count + 1, this.config.window);

      return {
        allowed: true,
        limit: this.config.limit,
        remaining: this.config.limit - count - 1,
        resetAt: now + this.config.window,
      };
    }

    return {
      allowed: false,
      limit: this.config.limit,
      remaining: 0,
      resetAt: now + this.config.window,
      retryAfter: this.config.window,
    };
  }
}