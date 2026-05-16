import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/**
 * Prisma 7 configuration file.
 *
 * In Prisma 7, the datasource URL is no longer defined in schema.prisma.
 * This file provides the connection URL for CLI commands (migrate, generate, studio).
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrate: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env['DATABASE_URL']!,
  },
});
