import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './auth/AuthContext';
import { AvisoProvider } from './componentes/Aviso';
import { BASE_ROTAS } from './config';
import './estilos.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter basename={BASE_ROTAS} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AvisoProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </AvisoProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
