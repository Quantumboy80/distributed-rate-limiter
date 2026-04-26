import { RateLimitConfig, RateLimitResult, StorageAdapter } from '../types';

export class LeakyBucketAlgorithm {
  constructor(private config: RateLimitConfig, private storage: StorageAdapter) {}

  async check(key: string): Promise<RateLimitResult> {
    const storageKey = `${this.config.keyPrefix || 'lb'}:${key}`;
    const now = Math.floor(Date.now() / 1000);
    const leakRate = this.config.limit / this.config.window;

    let currentLoad = (await this.storage.get(storageKey)) || 0;

    const leaked = Math.floor(leakRate * (Date.now() / 1000));
    currentLoad = Math.max(0, currentLoad - leaked);

    if (currentLoad < this.config.limit) {
      currentLoad++;
      await this.storage.set(storageKey, currentLoad, this.config.window);

      return {
        allowed: true,
        limit: this.config.limit,
        remaining: Math.floor(this.config.limit - currentLoad),
        resetAt: now + this.config.window,
      };
    }

    return {
      allowed: false,
      limit: this.config.limit,
      remaining: 0,
      resetAt: now + this.config.window,
      retryAfter: Math.ceil(1 / leakRate),
    };
  }
}