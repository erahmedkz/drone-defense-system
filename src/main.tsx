import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import './index.css';
import App from './App.tsx';
import { store } from './store';
import { initSystemDiagnostics } from './services/systemDiagnostics';
import { initWebSocket } from './services/websocket';
import { Toaster } from 'react-hot-toast';

initSystemDiagnostics(store);
initWebSocket(store);

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Provider store={store}>
      <App />
      <Toaster />
    </Provider>
  </StrictMode>,
);
