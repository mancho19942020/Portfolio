import { APPROVED_PORTFOLIO } from './portfolioRelease';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './portfolio-review-theme.css';

// Apply the approved visual identity consistently in local and production builds.
if (APPROVED_PORTFOLIO) document.documentElement.dataset.portfolioReview = 'blue';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
