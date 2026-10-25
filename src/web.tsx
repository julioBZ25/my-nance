import React from 'react';
import ReactDOM from 'react-dom/client';
import { FinanceApplication } from './app/index';
import './prototype.css';
import './app/styles/web.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <FinanceApplication />
  </React.StrictMode>,
);
