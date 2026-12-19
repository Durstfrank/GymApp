import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

const redirectKey = 'axia-spa-route';

function isSafeRelativeRoute(route) {
  if (typeof route !== 'string' || !route || route.startsWith('/') || route.includes('\\') || /%5c/i.test(route)) return false;
  const path = route.split(/[?#]/, 1)[0];
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(path);
  } catch {
    return false;
  }
  return !decodedPath.startsWith('/')
    && !decodedPath.includes('\\')
    && !/^[a-z][a-z\d+.-]*:/i.test(decodedPath)
    && !decodedPath.split('/').some((segment) => segment === '.' || segment === '..');
}

try {
  const route = sessionStorage.getItem(redirectKey);
  if (route !== null) {
    sessionStorage.removeItem(redirectKey);
    if (isSafeRelativeRoute(route)) {
      const baseUrl = import.meta.env.BASE_URL || '/';
      const basePath = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
      window.history.replaceState(null, '', `${basePath}${route}`);
    }
  }
} catch (error) {
  console.error('Impossible de restaurer la route Axia après le fallback Pages.', error);
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL || '/'}>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
