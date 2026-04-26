import { StorageAdapter } from '../types';

export class MemoryStore implements StorageAdapter {
  private store = new Map<string, { value: number; expiresAt: number }>();

  async get(key: string): Promise<number | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: number, ttl: number): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttl * 1000,
    });
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async increment(key: string, amount: number): Promise<number> {
    const current = (await this.get(key)) || 0;
    const newValue = current + amount;
    await this.set(key, newValue, 3600);
    return newValue;
  }
}