import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { FinanceProvider } from './context/FinanceContext.jsx';
import { ToastProvider } from './components/ui/Toast.jsx';
import App from './App.jsx';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FinanceProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </FinanceProvider>
  </StrictMode>,
);
