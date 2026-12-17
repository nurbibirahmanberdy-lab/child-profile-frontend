import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { createServices } from '@/app/services';
import { createAppStore } from '@/app/store';
import '@/app/styles.css';

// VITE_MOCK_LATENCY=0 removes the artificial network delay (used by the performance experiments).
const latency = import.meta.env.VITE_MOCK_LATENCY;
const { services, flags } = createServices(latency === undefined ? {} : { latencyMs: Number(latency) });
const store = createAppStore({ services, flags });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App store={store} />
  </StrictMode>,
);
