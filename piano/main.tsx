import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { PianoApp } from './PianoApp';
import './piano.css';
import { startSync } from '../src/sync/status';

startSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PianoApp />
  </StrictMode>
);
