import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import RootErrorBoundary from './components/RootErrorBoundary';
import '@fontsource-variable/anek-latin/wdth.css';
import './tailwind.css';
import './styles/index.css';
import './styles/tokens.css';
import './styles/interactions.css';
import './styles/theme-dark.css';
import './styles/shop.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RootErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </RootErrorBoundary>
  </React.StrictMode>
);
