import express, { Request, Response } from 'express';
import { TokenBucketAlgorithm } from './algorithms/tokenBucket';
import { SlidingWindowAlgorithm } from './algorithms/slidingWindow';
import { LeakyBucketAlgorithm } from './algorithms/leakyBucket';
import { MemoryStore } from './storage/memoryStore';
import { RateLimitConfig } from './types';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const storage = new MemoryStore();

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Check rate limit
app.get('/api/check-limit', async (req: Request, res: Response) => {
  try {
    const { userId, algorithm = 'token-bucket', limit = 10, window = 60 } = req.query;

    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    const config: RateLimitConfig = {
      algorithm: algorithm as any,
      limit: Number(limit),
      window: Number(window),
    };

    let algo: any;
    switch (config.algorithm) {
      case 'token-bucket':
        algo = new TokenBucketAlgorithm(config, storage);
        break;
      case 'sliding-window':
        algo = new SlidingWindowAlgorithm(config, storage);
        break;
      case 'leaky-bucket':
        algo = new LeakyBucketAlgorithm(config, storage);
        break;
      default:
        return res.status(400).json({ error: 'Invalid algorithm' });
    }

    const result = await algo.check(String(userId));
    res.status(result.allowed ? 200 : 429).json(result);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset limit
app.post('/api/admin/reset', async (req: Request, res: Response) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: 'userId is required' });
    }

    await storage.delete(`tb:${userId}`);
    await storage.delete(`sw:${userId}`);
    await storage.delete(`lb:${userId}`);

    res.json({ success: true, message: 'Rate limit reset' });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Rate Limiter Service running on port ${PORT}`);
  console.log(`📊 Try: http://localhost:${PORT}/api/check-limit?userId=test&algorithm=token-bucket&limit=5&window=60`);
});