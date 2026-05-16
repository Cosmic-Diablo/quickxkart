import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

/**
 * MSW browser worker. Started conditionally from src/main.tsx when
 * VITE_ENABLE_MSW=true. Logs unhandled requests as warnings (not errors)
 * so we don't accidentally swallow real backend calls during partial dev.
 */
export const worker = setupWorker(...handlers);
