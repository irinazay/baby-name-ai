import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';
import 'bootstrap/dist/css/bootstrap.min.css'; // Don't forget this!
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReactGA from "react-ga4";

const queryClient = new QueryClient();
ReactGA.initialize("G-WTEKV38YHW");

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    < BrowserRouter>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
        </BrowserRouter>
  </React.StrictMode>,
);