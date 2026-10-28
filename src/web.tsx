import React from 'react';
import { registerOffline } from './app/model/register-offline';
registerOffline();
import ReactDOM from 'react-dom/client';
import { CloudApplication } from './app/cloud';
import './prototype.css';
import './app/styles/web.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CloudApplication />
  </React.StrictMode>,
);
