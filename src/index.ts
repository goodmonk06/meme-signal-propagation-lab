import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './lib/config';
import { connectDB, disconnectDB, prisma } from './lib/db';
import { logger } from './lib/logger';
import { metrics, recordApiCall } from './lib/metrics';
import { memeDefinitionRoutes } from './routes/meme-definitions';
import { memeOccurrenceRoutes } from './routes/meme-occurrences';
import { metricsRoutes } from './routes/metrics';
import { collectionRoutes } from './routes/collections';
import { tagRoutes } from './routes/tags';
import { relationshipRoutes } from './routes/relationships';
import { userRoutes } from './routes/users';

const fastify = Fastify({
  logger: {
    level: config.nodeEnv === 'development' ? 'info' : 'warn',
  },
  genReqId: () => {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },
});

// Register CORS
fastify.register(cors, {
  origin: true, // Allow all origins in development
});

// Request logging middleware
fastify.addHook('onRequest', async (request, _reply) => {
  logger.info('Incoming request', {
    reqId: request.id,
    method: request.method,
    url: request.url,
  });
});

// Response logging and metrics middleware
fastify.addHook('onResponse', async (request, reply) => {
  const duration = reply.getResponseTime();

  logger.info('Request completed', {
    reqId: request.id,
    method: request.method,
    url: request.url,
    statusCode: reply.statusCode,
    duration: `${duration.toFixed(2)}ms`,
  });

  recordApiCall(request.url, request.method, reply.statusCode);
});

// Health check with dependencies
fastify.get('/health', async (_request, reply) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;

    reply.send({
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      dependencies: {
        database: 'connected',
      },
    });
  } catch (error) {
    reply.code(503).send({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Database connection failed',
    });
  }
});

// Metrics endpoint
fastify.get('/metrics', async (_request, reply) => {
  const counters = Object.fromEntries(metrics.getCounters());
  const histograms: Record<string, any> = {};

  for (const [key, values] of metrics.getHistograms()) {
    histograms[key] = {
      count: values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      avg: values.reduce((a, b) => a + b, 0) / values.length,
    };
  }

  reply.send({
    counters,
    histograms,
  });
});

// API routes
fastify.register(memeDefinitionRoutes, { prefix: '/api/memes' });
fastify.register(memeOccurrenceRoutes, { prefix: '/api/occurrences' });
fastify.register(metricsRoutes, { prefix: '/api/analytics' });
fastify.register(collectionRoutes, { prefix: '/api/collections' });
fastify.register(tagRoutes, { prefix: '/api/tags' });
fastify.register(relationshipRoutes, { prefix: '/api/relationships' });
fastify.register(userRoutes, { prefix: '/api/users' });

// Error handler
fastify.setErrorHandler((error, request, reply) => {
  logger.error('Request error', error, {
    reqId: request.id,
    method: request.method,
    url: request.url,
  });

  // Zod validation errors
  if (error.name === 'ZodError') {
    reply.code(400).send({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: error.message,
    });
    return;
  }

  // Prisma errors
  if (error.name === 'PrismaClientKnownRequestError') {
    reply.code(400).send({
      error: 'Database error',
      code: 'DATABASE_ERROR',
      details: error.message,
    });
    return;
  }

  // Generic error
  reply.code(error.statusCode || 500).send({
    error: error.message || 'Internal Server Error',
    code: error.code || 'INTERNAL_ERROR',
  });
});

// Graceful shutdown
const shutdown = async () => {
  logger.info('Shutdown signal received, closing gracefully...');
  await fastify.close();
  await disconnectDB();
  logger.info('Shutdown complete');
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

// Start server
const start = async () => {
  try {
    await connectDB();

    await fastify.listen({
      port: config.port,
      host: config.host,
    });

    logger.info('Server started successfully', {
      port: config.port,
      host: config.host,
      env: config.nodeEnv,
    });

    console.log(`\n🚀 Meme Propagation Lab`);
    console.log(`   Server: http://${config.host}:${config.port}`);
    console.log(`   Health: http://${config.host}:${config.port}/health`);
    console.log(`   Metrics: http://${config.host}:${config.port}/metrics`);
    console.log(`\n📚 API Endpoints:`);
    console.log(`   /api/memes - Meme definitions`);
    console.log(`   /api/occurrences - Meme occurrences`);
    console.log(`   /api/analytics - Metrics & analytics`);
    console.log(`   /api/collections - Meme collections`);
    console.log(`   /api/tags - Tags & categorization`);
    console.log(`   /api/relationships - Meme relationships`);
    console.log(`   /api/users - User profiles & activity`);
    console.log('');
  } catch (err) {
    logger.error('Failed to start server', err as Error);
    process.exit(1);
  }
};

start();
