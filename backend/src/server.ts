import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/db.js';
import { logger } from './config/logger.js';
import { runStartupChecks } from './utils/startupChecks.js';

async function main() {
  // Connect to database
  await prisma.$connect();
  logger.info('✅ Database connected');

  // Sanity-check critical infra (FULLTEXT index, payment env). Non-fatal.
  await runStartupChecks();

  // Start HTTP server
  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 QuickXKart API running on port ${env.PORT} [${env.NODE_ENV}]`);
    logger.info(`   Health: http://localhost:${env.PORT}/health`);
    logger.info(`   Ready:  http://localhost:${env.PORT}/ready`);
  });

  // ── Graceful Shutdown ───────────────────────────────────────────────────
  const shutdown = async (signal: string) => {
    logger.info(`\n${signal} received. Shutting down gracefully...`);

    server.close(async () => {
      await prisma.$disconnect();
      logger.info('✅ Database disconnected. Server closed.');
      process.exit(0);
    });

    // Force exit after 10s
    setTimeout(() => {
      logger.error('❌ Forced shutdown after timeout');
      process.exit(1);
    }, 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((err) => {
  logger.error('❌ Failed to start server:', err);
  process.exit(1);
});
