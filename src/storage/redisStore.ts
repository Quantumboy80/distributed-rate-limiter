import Redis from 'ioredis';
import { StorageAdapter } from '../types';
import { Logger } from 'winston';

export class RedisStore implements StorageAdapter {
  constructor(private redis: Redis, private logger: Logger) {}

  async get(key: string): Promise<number | null> {
    try {
      const value = await this.redis.get(key);
      return value ? parseInt(value) : null;
    } catch (error) {
      this.logger.error('Redis get error', { key, error });
      throw error;
    }
  }

  async set(key: string, value: number, ttl: number): Promise<void> {
    try {
      await this.redis.setex(key, ttl, value.toString());
    } catch (error) {
      this.logger.error('Redis set error', { key, value, ttl, error });
      throw error;
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await this.redis.del(key);
    } catch (error) {
      this.logger.error('Redis delete error', { key, error });
      throw error;
    }
  }

  async increment(key: string, amount: number): Promise<number> {
    try {
      return await this.redis.incrby(key, amount);
    } catch (error) {
      this.logger.error('Redis increment error', { key, amount, error });
      throw error;
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      return (await this.redis.exists(key)) > 0;
    } catch (error) {
      this.logger.error('Redis exists error', { key, error });
      throw error;
    }
  }
}