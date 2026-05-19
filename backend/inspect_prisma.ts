import { prisma } from './src/config/db.js';
console.log('Available models on prisma object:');
console.log(Object.keys(prisma).filter(k => !k.startsWith('_') && typeof (prisma as any)[k] === 'object'));
process.exit(0);
