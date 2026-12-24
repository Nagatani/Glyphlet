import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './catalog/App';
import './catalog/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
