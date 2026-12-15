import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import { createServices } from '@/app/services';
import { createAppStore } from '@/app/store';
import '@/app/styles.css';

const { services, flags } = createServices();
const store = createAppStore({ services, flags });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App store={store} />
  </StrictMode>,
);
