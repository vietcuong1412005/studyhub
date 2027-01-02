import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GuitarApp } from './GuitarApp';
import './guitar.css';
import { startSync } from '../src/sync/status';

startSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GuitarApp />
  </StrictMode>
);
