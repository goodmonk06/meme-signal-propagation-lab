export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  metricsIntervalHours: parseInt(process.env.METRICS_INTERVAL_HOURS || '24', 10),
};
