import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { env } from './env';
import { queryClient } from './lib/queryClient';
import './styles/globals.css';
import App from './App';

async function enableMockingIfRequested(): Promise<void> {
  if (!env.VITE_ENABLE_MSW) return;
  if (import.meta.env.PROD) {
    // eslint-disable-next-line no-console
    console.warn('[MSW] disabled in production builds');
    return;
  }
  const { worker } = await import('./mocks/browser');
  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: '/mockServiceWorker.js' },
  });
  // eslint-disable-next-line no-console
  console.info('[MSW] Mock service worker active — backend bypassed.');
}

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root element #root not found in index.html');
}

void enableMockingIfRequested().then(() => {
  createRoot(rootEl).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>
  );
});
