import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Replace blocking browser alerts with an in-app message
window.alert = (message?: unknown) => {
  const el = document.createElement('div');
  el.setAttribute('role', 'alert');
  el.textContent = String(message);
  el.style.cssText = 'position:fixed;left:16px;right:16px;bottom:16px;margin:auto;max-width:28rem;z-index:9999;padding:12px 16px;border-radius:12px;background:#0f172a;color:#fff;font-size:14px;white-space:pre-line';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 6000);
};
