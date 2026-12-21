import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { wakeServer } from './api/client.js';
import './styles.css';

wakeServer();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster position="bottom-center" richColors />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);
