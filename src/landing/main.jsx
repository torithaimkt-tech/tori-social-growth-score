import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import LandingPage from './LandingPage.jsx';
import { SALESPAGE_CONFIG as cfg } from '../salespageConfig';
import {
  buildQuizDestinationUrl,
  captureIncomingTrackingParams,
  dismissCookieNotice,
  initSalespagePixel,
  isCookieNoticeDismissed,
  trackClickToLine
} from '../salespageTracking';
import './landing.css';

// gclid, gbraid and wbraid identify the Google Ads click a lead came from.
const TRACKED_PARAMS = [...cfg.links.passthroughParams, 'gclid', 'gbraid', 'wbraid'];
const landingUrl = window.location.href;

async function sendContact(form) {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...form,
      consent: true,
      landingPageUrl: landingUrl,
      utm: captureIncomingTrackingParams(TRACKED_PARAMS)
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok) throw new Error('contact ' + res.status);
}

function App() {
  const [cookieDismissed, setCookieDismissed] = useState(isCookieNoticeDismissed);
  const quiz = useMemo(
    () =>
      buildQuizDestinationUrl({
        quizBaseUrl: cfg.links.quizBaseUrl,
        passthroughParams: TRACKED_PARAMS,
        refValue: cfg.links.refValue
      }),
    []
  );
  useEffect(() => initSalespagePixel(cfg.tracking.metaPixelId, cfg.tracking.cookieDomain), []);

  return (
    <>
      <LandingPage quiz={quiz} onSubmit={sendContact} onLine={trackClickToLine} />
      {!cookieDismissed && (
        <div className="lp-cookie" role="region" aria-label="การใช้คุกกี้">
          <span>{cfg.tracking.cookieNoticeText}</span>
          <button
            type="button"
            onClick={() => {
              dismissCookieNotice();
              setCookieDismissed(true);
            }}
          >
            {cfg.tracking.cookieAcceptLabel}
          </button>
        </div>
      )}
    </>
  );
}

// No StrictMode: the page starts its entrance animations and the clip once, on mount.
createRoot(document.getElementById('landing-root')).render(<App />);
