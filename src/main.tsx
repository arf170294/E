import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { AutonomousExecutionProvider } from './runtime/model-routing/AutonomousExecutionProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AutonomousExecutionProvider>
      <App />
    </AutonomousExecutionProvider>
  </StrictMode>,
);
