import React from 'react';
import { createRoot } from 'react-dom/client';
import SalesPageApp from './SalesPageApp';
import './salespage.css';

createRoot(document.getElementById('salespage-root')).render(
  <React.StrictMode>
    <SalesPageApp />
  </React.StrictMode>
);
