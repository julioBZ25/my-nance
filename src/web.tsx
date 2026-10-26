import React from 'react';
import ReactDOM from 'react-dom/client';
import { CloudApplication } from './app/index';
import './prototype.css';
import './app/styles/web.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CloudApplication />
  </React.StrictMode>,
);
