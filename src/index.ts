import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './lib/config';
import { connectDB, disconnectDB } from './lib/db';
import { memeDefinitionRoutes } from './routes/meme-definitions';
import { memeOccurrenceRoutes } from './routes/meme-occurrences';
import { metricsRoutes } from './routes/metrics';

const fastify = Fastify({
  logger: {
    level: config.nodeEnv === 'development' ? 'info' : 'warn',
  },
});

// Register CORS
fastify.register(cors, {
  origin: true, // Allow all origins in development
});

// Health check
fastify.get('/health', async (_request, reply) => {
  reply.send({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
fastify.register(memeDefinitionRoutes, { prefix: '/api/memes' });
fastify.register(memeOccurrenceRoutes, { prefix: '/api/occurrences' });
fastify.register(metricsRoutes, { prefix: '/api/metrics' });

// Error handler
fastify.setErrorHandler((error, _request, reply) => {
  fastify.log.error(error);

  // Zod validation errors
  if (error.name === 'ZodError') {
    reply.code(400).send({
      error: 'Validation failed',
      details: error.message,
    });
    return;
  }

  // Generic error
  reply.code(error.statusCode || 500).send({
    error: error.message || 'Internal Server Error',
  });
});

// Graceful shutdown
const shutdown = async () => {
  console.log('\nShutting down gracefully...');
  await fastify.close();
  await disconnectDB();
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

    console.log(`🚀 Server running at http://${config.host}:${config.port}`);
    console.log(`📊 API docs available at http://${config.host}:${config.port}/api/*`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
