import React from 'react';
import { createRoot } from 'react-dom/client';
import SalesPageApp from './SalesPageApp';
import { initGoogleAds } from './googleAds';
import './salespage.css';

initGoogleAds();

createRoot(document.getElementById('salespage-root')).render(
  <React.StrictMode>
    <SalesPageApp />
  </React.StrictMode>
);
