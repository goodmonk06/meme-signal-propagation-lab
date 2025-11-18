// Metrics instrumentation abstraction

export interface MetricLabels {
  [key: string]: string | number;
}

interface MetricEntry {
  name: string;
  value: number;
  labels?: MetricLabels;
  timestamp: Date;
}

class MetricsCollector {
  private counters: Map<string, number> = new Map();
  private histograms: Map<string, number[]> = new Map();

  private getKey(name: string, labels?: MetricLabels): string {
    if (!labels || Object.keys(labels).length === 0) {
      return name;
    }
    const labelStr = Object.entries(labels)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    return `${name}{${labelStr}}`;
  }

  incrementCounter(name: string, labels?: MetricLabels, value = 1): void {
    const key = this.getKey(name, labels);
    const current = this.counters.get(key) || 0;
    this.counters.set(key, current + value);
  }

  recordHistogram(name: string, value: number, labels?: MetricLabels): void {
    const key = this.getKey(name, labels);
    const existing = this.histograms.get(key) || [];
    existing.push(value);
    this.histograms.set(key, existing);
  }

  recordGauge(name: string, value: number, labels?: MetricLabels): void {
    // For now, just increment counter
    // In production, you'd distinguish gauges from counters
    const key = this.getKey(name, labels);
    this.counters.set(key, value);
  }

  getCounters(): Map<string, number> {
    return new Map(this.counters);
  }

  getHistograms(): Map<string, number[]> {
    return new Map(this.histograms);
  }

  reset(): void {
    this.counters.clear();
    this.histograms.clear();
  }

  // Helper for timing operations
  async time<T>(name: string, fn: () => Promise<T>, labels?: MetricLabels): Promise<T> {
    const start = Date.now();
    try {
      const result = await fn();
      const duration = Date.now() - start;
      this.recordHistogram(`${name}_duration_ms`, duration, labels);
      this.incrementCounter(`${name}_total`, labels);
      this.incrementCounter(`${name}_success`, labels);
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      this.recordHistogram(`${name}_duration_ms`, duration, labels);
      this.incrementCounter(`${name}_total`, labels);
      this.incrementCounter(`${name}_error`, labels);
      throw error;
    }
  }
}

// Singleton metrics collector
export const metrics = new MetricsCollector();

// Convenience functions
export const recordApiCall = (endpoint: string, method: string, statusCode: number) => {
  metrics.incrementCounter('api_requests_total', { endpoint, method, status: statusCode });
};

export const recordDbQuery = (operation: string, duration: number) => {
  metrics.recordHistogram('db_query_duration_ms', duration, { operation });
  metrics.incrementCounter('db_queries_total', { operation });
};

export const recordMemeOccurrence = (memeKey: string, sourceType: string) => {
  metrics.incrementCounter('meme_occurrences_logged', { meme: memeKey, source: sourceType });
};
