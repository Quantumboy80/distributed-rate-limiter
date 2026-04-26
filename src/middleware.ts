import { Request, Response, NextFunction } from 'express';
import { RateLimitConfig, StorageAdapter } from './types';
import { TokenBucketAlgorithm } from './algorithms/tokenBucket';
import { SlidingWindowAlgorithm } from './algorithms/slidingWindow';
import { LeakyBucketAlgorithm } from './algorithms/leakyBucket';

export class RateLimitMiddleware {
  private algorithm: any;

  constructor(private config: RateLimitConfig, private storage: StorageAdapter) {
    switch (config.algorithm) {
      case 'token-bucket':
        this.algorithm = new TokenBucketAlgorithm(config, storage);
        break;
      case 'sliding-window':
        this.algorithm = new SlidingWindowAlgorithm(config, storage);
        break;
      case 'leaky-bucket':
        this.algorithm = new LeakyBucketAlgorithm(config, storage);
        break;
      default:
        throw new Error(`Unknown algorithm: ${config.algorithm}`);
    }
  }

  middleware = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const key = (req.query.userId || req.ip) as string;
      const result = await this.algorithm.check(key);

      res.set('X-RateLimit-Limit', result.limit.toString());
      res.set('X-RateLimit-Remaining', result.remaining.toString());
      res.set('X-RateLimit-Reset', result.resetAt.toString());

      if (!result.allowed) {
        if (result.retryAfter) {
          res.set('Retry-After', result.retryAfter.toString());
        }
        return res.status(429).json({
          error: 'Too Many Requests',
          retryAfter: result.retryAfter,
        });
      }

      next();
    } catch (error) {
      console.error('Rate limit error:', error);
      next();
    }
  };
}