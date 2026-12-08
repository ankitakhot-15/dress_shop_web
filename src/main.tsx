import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent Vite dev-client WebSocket closure rejections behind reverse proxies from surfacing as unhandled rejections
window.addEventListener('unhandledrejection', (event) => {
  const msg = event.reason instanceof Error ? event.reason.message : String(event.reason || '');
  if (msg.includes('WebSocket closed without opened')) {
    event.preventDefault();
  }
});

createRoot(document.getElementById('root')!).render(<App />);
