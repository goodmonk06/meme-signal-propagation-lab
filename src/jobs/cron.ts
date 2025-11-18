import { computeMetricsForAllMemes } from './compute-metrics';
import { config } from '../lib/config';
import { connectDB } from '../lib/db';

/**
 * Cron job runner for periodic metrics computation
 * Can be run via a scheduler like node-cron or external cron
 */

const INTERVAL_MS = config.metricsIntervalHours * 60 * 60 * 1000;

async function runMetricsCron() {
  console.log(`🕐 Starting metrics cron job (interval: ${config.metricsIntervalHours}h)`);

  await connectDB();

  // Run immediately on startup
  await computeMetricsForAllMemes();

  // Then run on interval
  setInterval(async () => {
    console.log(`\n🕐 Running scheduled metrics computation...`);
    try {
      await computeMetricsForAllMemes();
    } catch (error) {
      console.error('❌ Scheduled metrics computation failed:', error);
    }
  }, INTERVAL_MS);
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n⏹️  Stopping metrics cron job...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n⏹️  Stopping metrics cron job...');
  process.exit(0);
});

runMetricsCron().catch((error) => {
  console.error('❌ Cron job failed to start:', error);
  process.exit(1);
});
