import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { HmsProvider } from './context/HmsContext.tsx';
import { LanguageProvider } from './i18n/LanguageContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <HmsProvider>
          <App />
        </HmsProvider>
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>
);
