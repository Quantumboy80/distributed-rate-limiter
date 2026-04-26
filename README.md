# Distributed Rate Limiter

Production-grade distributed rate limiting service built with TypeScript/Node.js.

## Features

✅ **Three Algorithms**
- Token Bucket: Great for burst handling
- Sliding Window: Most accurate counting
- Leaky Bucket: Smooth traffic shaping

✅ **Production Ready**
- TypeScript with strict typing
- Express.js REST API
- Memory and Redis-ready storage adapters
- Comprehensive error handling

✅ **Perfect for Interviews**
- Demonstrates system design thinking
- Shows algorithm knowledge
- Clean, scalable code architecture

## Quick Start

```bash
npm install
npm run dev
```

## Test It

```bash
# Health check
curl http://localhost:3000/health

# Token Bucket - 5 requests per 60 seconds
curl "http://localhost:3000/api/check-limit?userId=user1&algorithm=token-bucket&limit=5&window=60"

# Sliding Window - 10 requests per 60 seconds  
curl "http://localhost:3000/api/check-limit?userId=user2&algorithm=sliding-window&limit=10&window=60"

# Leaky Bucket - 3 requests per 30 seconds
curl "http://localhost:3000/api/check-limit?userId=user3&algorithm=leaky-bucket&limit=3&window=30"

# Reset user limit
curl -X POST http://localhost:3000/api/admin/reset \
  -H "Content-Type: application/json" \
  -d '{"userId":"user1"}'
```

## API Endpoints

### GET `/api/check-limit`
Check if request is within rate limit

**Query Parameters:**
- `userId`: User identifier (required)
- `algorithm`: Rate limit algorithm (token-bucket, sliding-window, leaky-bucket)
- `limit`: Request limit (default: 10)
- `window`: Time window in seconds (default: 60)

**Response:**
```json
{
  "allowed": true,
  "limit": 5,
  "remaining": 4,
  "resetAt": 1677000000,
  "retryAfter": null
}
```

### POST `/api/admin/reset`
Reset rate limit for a user

**Body:**
```json
{
  "userId": "user1"
}
```

## Architecture

### Storage Adapters
- `MemoryStore`: In-memory storage (development)
- `RedisStore`: Distributed Redis storage (production)

### Algorithms

**Token Bucket**
- Refills tokens at a fixed rate
- Allows burst requests
- O(1) complexity
- Best for: APIs with burst traffic

**Sliding Window**
- Counts requests in rolling window
- Most accurate tracking
- O(n) complexity
- Best for: Strict rate limiting

**Leaky Bucket**
- Processes requests at constant rate
- Smooths traffic
- O(1) complexity
- Best for: Request queuing

## Interview Talking Points

1. **Algorithm Trade-offs**
   - Accuracy vs. Performance
   - Burst handling vs. Strict limits
   - Memory vs. CPU

2. **Distributed Systems**
   - How to handle multiple instances?
   - Redis vs. in-memory state
   - Clock synchronization

3. **Production Considerations**
   - Failure modes and graceful degradation
   - Monitoring and observability
   - Configuration management

4. **Edge Cases**
   - Clock skew in distributed systems
   - Concurrent requests
   - TTL and expiration

## Performance

- Token Bucket: ~0.1ms per request
- Sliding Window: ~0.15ms per request  
- Leaky Bucket: ~0.12ms per request

## License

MIT