import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline } from '@mui/material';
import { Toaster } from 'react-hot-toast';

import { store } from '@store/index';
import { theme } from '@utils/theme';
import App from './App';
import './index.css';

// Initialize app and load persisted state
const initializeApp = async () => {
  // In a real app, you might want to:
  // 1. Load user data from localStorage
  // 2. Initialize authentication state
  // 3. Set up error reporting (Sentry)
  // 4. Load app configuration
  
  console.log('Health & Wellness App initializing...');
};

initializeApp();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#fff',
                color: '#212529',
                border: '1px solid #DEE2E6',
                borderRadius: '8px',
                fontSize: '14px',
                fontFamily: 'Inter, sans-serif',
              },
              success: {
                iconTheme: {
                  primary: '#06D6A0',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#E63946',
                  secondary: '#fff',
                },
              },
            }}
          />
        </ThemeProvider>
      </BrowserRouter>
    </Provider>
  </React.StrictMode>,
);