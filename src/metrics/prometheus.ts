import * as prometheus from 'prom-client';

export class Metrics {
  private requestsTotal: prometheus.Counter;
  private requestDuration: prometheus.Histogram;
  private rateLimitHits: prometheus.Counter;
  private activeConnections: prometheus.Gauge;

  constructor() {
    this.requestsTotal = new prometheus.Counter({
      name: 'rate_limiter_requests_total',
      help: 'Total number of requests',
      labelNames: ['algorithm', 'status'],
    });

    this.requestDuration = new prometheus.Histogram({
      name: 'rate_limiter_request_duration_ms',
      help: 'Request duration in milliseconds',
      labelNames: ['algorithm'],
      buckets: [1, 5, 10, 25, 50, 100, 250, 500, 1000],
    });

    this.rateLimitHits = new prometheus.Counter({
      name: 'rate_limiter_hits_total',
      help: 'Total rate limit hits',
      labelNames: ['algorithm', 'user'],
    });

    this.activeConnections = new prometheus.Gauge({
      name: 'rate_limiter_active_connections',
      help: 'Number of active connections',
    });
  }

  recordRequest(algorithm: string, status: 'allowed' | 'rejected', duration: number) {
    this.requestsTotal.labels(algorithm, status).inc();
    this.requestDuration.labels(algorithm).observe(duration);
  }

  recordRateLimitHit(algorithm: string, userId: string) {
    this.rateLimitHits.labels(algorithm, userId).inc();
  }

  setActiveConnections(count: number) {
    this.activeConnections.set(count);
  }

  getMetrics() {
    return prometheus.register.metrics();
  }
}