import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import './styles.css';

const dark = matchMedia('(prefers-color-scheme: dark)').matches;
document.documentElement.dataset.theme = localStorage.getItem('tema') ?? (dark ? 'dark' : 'light');

// Solo en la versión publicada: guarda la app para usarla sin internet.
if (import.meta.env.PROD) void navigator.serviceWorker?.register('./sw.js');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
