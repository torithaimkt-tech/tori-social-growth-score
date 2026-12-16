import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SALESPAGE_CONFIG } from './salespageConfig';
import { formatThaiPretty } from './thaiTypography';
import {
  buildQuizDestinationUrl,
  captureIncomingTrackingParams,
  dismissCookieNotice,
  initSalespagePixel,
  isCookieNoticeDismissed,
  trackClickToLine,
  trackClickToQuiz
} from './salespageTracking';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (ev) => setReduced(ev.matches);
    if (mq.addEventListener) mq.addEventListener('change', handler);
    else mq.addListener(handler);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', handler);
      else mq.removeListener(handler);
    };
  }, []);

  return reduced;
}

function usePlayOnceInView(reducedMotion, threshold = 0.3) {
  const ref = useRef(null);
  const [ready, setReady] = useState(Boolean(reducedMotion));

  useEffect(() => {
    if (reducedMotion) {
      setReady(true);
      return undefined;
    }
    const el = ref.current;
    if (!el || ready) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setReady(true);
      return undefined;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setReady(true);
            obs.disconnect();
            break;
          }
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reducedMotion, ready, threshold]);

  return [ref, ready];
}

// Clean SVG Line Icons (strictly NO platform logos per brief Section 6)
function ScopeLineIcon({ name }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': 'true'
  };
  switch (name) {
    case 'layers':
      return (
        <svg {...props}>
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 12 12 17 22 12" />
          <polyline points="2 17 12 22 22 17" />
        </svg>
      );
    case 'search':
      return (
        <svg {...props}>
          <circle cx="11" cy="11" r="7" />
          <line x1="20" y1="20" x2="16.2" y2="16.2" />
        </svg>
      );
    case 'video':
      return (
        <svg {...props}>
          <rect x="3" y="5" width="14" height="14" rx="2.5" />
          <polygon points="17 10 21 7.5 21 16.5 17 14 17 10" />
        </svg>
      );
    case 'signal':
      return (
        <svg {...props}>
          <polyline points="22 12 18 12 15 20 9 4 6 12 2 12" />
        </svg>
      );
    case 'sliders':
      return (
        <svg {...props}>
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="17" x2="20" y2="17" />
          <circle cx="9" cy="7" r="2.5" />
          <circle cx="15" cy="17" r="2.5" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...props}>
          <path d="M21 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-5 3v-5.5A7.5 7.5 0 0 1 10.5 4h3A7.5 7.5 0 0 1 21 11.5Z" />
        </svg>
      );
    case 'refresh':
      return (
        <svg {...props}>
          <polyline points="23 4 23 10 17 10" />
          <path d="M20.5 15a9 9 0 1 1-2.1-9.3L23 10" />
        </svg>
      );
    case 'bell':
    default:
      return (
        <svg {...props}>
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
      );
  }
}

// Hero Fallback Graph: 2 lines ("ยอดขายจริง" steady vs "ยอดบนจอแอด" drifting lower — never skyrocketing!)
function HeroDivergingLinesGraph({ cfg, disclaimer, reducedMotion }) {
  const [boxRef, ready] = usePlayOnceInView(reducedMotion, 0.25);

  return (
    <div ref={boxRef} className={`sp-hero-media-card ${ready ? 'sp-anim-ready' : ''}`}>
      <p className="sp-graph-title">{cfg.title}</p>
      <svg
        className="sp-svg-chart"
        viewBox="0 0 340 168"
        role="img"
        aria-label={`${cfg.title} ${disclaimer}`}
      >
        {/* Subtle Horizontal Grid */}
        <line x1="20" y1="36" x2="320" y2="36" stroke="#E2EDF7" strokeWidth="1" />
        <line x1="20" y1="80" x2="320" y2="80" stroke="#E2EDF7" strokeWidth="1" />
        <line x1="20" y1="126" x2="320" y2="126" stroke="#D5E4F2" strokeWidth="1" />

        {/* Real Sales Line (#1F6FD0, steady horizontal trajectory — NOT skyrocketing) */}
        <path
          className="sp-line-draw"
          d="M 24 54 C 95 53, 175 53, 306 52"
          fill="none"
          stroke="#1F6FD0"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Ad Screen Reported Line (starts at same point, gradually drifts down as chat/next-day orders miss) */}
        <path
          className="sp-line-draw"
          d="M 24 54 C 95 66, 180 96, 306 116"
          fill="none"
          stroke="#102B52"
          strokeWidth="2.4"
          strokeDasharray="6 5"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Shared Start Dot */}
        <circle cx="24" cy="54" r="4.5" fill="#1F6FD0" />

        {/* Focal Divergence Gap Indicator on Day 7 (Orange #EA580C strictly inside graph only) */}
        <g className="sp-gap-fade">
          <line
            x1="306"
            y1="56"
            x2="306"
            y2="112"
            stroke="#EA580C"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          <circle cx="306" cy="52" r="4.5" fill="#1F6FD0" />
          <circle cx="306" cy="116" r="5" fill="#EA580C" />

          {/* Line Labels positioned in open space with zero line collision */}
          <text x="296" y="42" textAnchor="end" fill="#1F6FD0" fontSize="12" fontWeight="700">
            {cfg.realLineLabel}
          </text>
          <text x="296" y="123" textAnchor="end" fill="#102B52" fontSize="12" fontWeight="600" opacity="0.88">
            {cfg.adLineLabel}
          </text>
          <text x="296" y="81" textAnchor="end" fill="#EA580C" fontSize="11" fontWeight="700">
            {cfg.gapCalloutLabel}
          </text>
        </g>

        {/* X Axis Day Labels */}
        <text x="24" y="150" fill="#2B456B" fontSize="12">
          {cfg.xStartLabel}
        </text>
        <text x="165" y="150" textAnchor="middle" fill="#2B456B" fontSize="12">
          {cfg.xMidLabel}
        </text>
        <text x="306" y="150" textAnchor="end" fill="#2B456B" fontSize="12">
          {cfg.xEndLabel}
        </text>
      </svg>
      <p className="sp-graph-disclaimer">{disclaimer}</p>
    </div>
  );
}

// Hero 60s Video Component (loads AFTER CTA button mounts, respects reduced motion)
function HeroIntroVideo({ videoCfg, reducedMotion }) {
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [muted, setMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const videoRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setShouldLoadVideo(true), 120);
    return () => clearTimeout(timer);
  }, []);

  const activeSub = useMemo(() => {
    const found = videoCfg.subtitles.find((s) => currentTime >= s.start && currentTime < s.end);
    return found ? found.text : videoCfg.subtitles[0]?.text || '';
  }, [currentTime, videoCfg.subtitles]);

  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    if (muted) {
      el.muted = false;
      el.currentTime = 0;
      el.play().catch(() => {});
      setMuted(false);
    } else {
      el.muted = true;
      setMuted(true);
    }
  };

  return (
    <div className="sp-hero-media-card">
      {videoCfg.topPromptBar && (
        <div className="sp-vsl-top-bar">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a10 10 0 0 1 0 14" />
          </svg>
          <span>{formatThaiPretty(videoCfg.topPromptBar)}</span>
        </div>
      )}
      <div
        className="sp-video-box"
        onClick={() => {
          if (muted) toggleSound();
        }}
      >
        <button
          type="button"
          className="sp-video-floating-unmute"
          onClick={(e) => {
            e.stopPropagation();
            toggleSound();
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {muted ? (
              <>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </>
            ) : (
              <>
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              </>
            )}
          </svg>
          <span>{muted ? videoCfg.unmuteButtonLabel : videoCfg.muteButtonLabel}</span>
        </button>

        {shouldLoadVideo && (
          <video
            ref={videoRef}
            className="sp-video-el"
            src={videoCfg.src}
            poster={videoCfg.poster}
            playsInline
            muted={muted}
            controls={!muted}
            autoPlay={!reducedMotion}
            preload="metadata"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          />
        )}
      </div>
      <p className="sp-video-sub" aria-live="polite">
        {formatThaiPretty(activeSub)}
      </p>
    </div>
  );
}

// Story 1 Graph: Order Dots Moving Back to Ad (some stop mid-way in #EA580C)
function Story1OrderDotsGraph({ graph, disclaimer, reducedMotion }) {
  const [boxRef, ready] = usePlayOnceInView(reducedMotion, 0.35);
  const laneYs = [82, 108, 134, 160, 186];

  return (
    <div ref={boxRef} className={`sp-story-graph-box ${ready ? 'sp-anim-ready' : ''}`}>
      <svg
        className="sp-svg-chart"
        viewBox="0 0 340 202"
        role="img"
        aria-label={`แผนภาพออเดอร์วิ่งกลับไประบบแอด ${disclaimer}`}
      >
        {/* Left Target Box: ระบบแอด */}
        <rect
          x="6"
          y="14"
          width="76"
          height="180"
          rx="12"
          fill="#FFFFFF"
          stroke="#1F6FD0"
          strokeWidth="1.8"
        />
        <text x="44" y="35" textAnchor="middle" fill="#102B52" fontSize="12" fontWeight="700">
          {graph.adBoxTitle}
        </text>
        <text x="44" y="50" textAnchor="middle" fill="#2B456B" fontSize="10">
          {graph.adBoxSub}
        </text>

        {/* Right Origin Box: ออเดอร์หลังบ้าน */}
        <rect
          x="246"
          y="14"
          width="88"
          height="180"
          rx="12"
          fill="#FFFFFF"
          stroke="#CBD8E6"
          strokeWidth="1.4"
        />
        <text x="290" y="35" textAnchor="middle" fill="#102B52" fontSize="11.5" fontWeight="700">
          {graph.realBoxTitle}
        </text>
        <text x="290" y="50" textAnchor="middle" fill="#2B456B" fontSize="10">
          {graph.realBoxSub}
        </text>

        {/* 5 Horizontal Signal Tracks (Right x=246 -> Left x=82) */}
        {graph.lanes.map((lane, idx) => {
          const y = laneYs[idx];
          return (
            <g key={lane.id}>
              <line
                x1="82"
                y1={y}
                x2="246"
                y2={y}
                stroke={lane.counted ? '#BFD7F2' : '#E2E8F0'}
                strokeWidth="2"
                strokeDasharray={lane.counted ? 'none' : '4 4'}
              />
              <text
                x="164"
                y={y - 6}
                textAnchor="middle"
                fill={lane.counted ? '#2B456B' : '#102B52'}
                fontSize="10"
                fontWeight={lane.counted ? '500' : '600'}
              >
                {lane.label}
              </text>

              {lane.counted ? (
                <g className="sp-order-dot-counted">
                  <circle cx="246" cy={y} r="5.2" fill="#1F6FD0" />
                </g>
              ) : (
                <>
                  {/* Mid-way Stop Marker at x=164 */}
                  <g className="sp-missed-marker">
                    <circle
                      cx="164"
                      cy={y}
                      r="8.5"
                      fill="none"
                      stroke="#EA580C"
                      strokeWidth="1.4"
                      opacity="0.45"
                    />
                  </g>
                  <g className="sp-order-dot-missed">
                    <circle cx="246" cy={y} r="5.6" fill="#EA580C" />
                  </g>
                </>
              )}
            </g>
          );
        })}
      </svg>

      <div className="sp-graph-legend">
        <span className="sp-legend-item">
          <i className="sp-legend-dot" style={{ background: '#1F6FD0' }} />
          {graph.legendCounted}
        </span>
        <span className="sp-legend-item">
          <i className="sp-legend-dot" style={{ background: '#EA580C' }} />
          {graph.legendMissed}
        </span>
      </div>
      <p className="sp-graph-disclaimer">{disclaimer}</p>
    </div>
  );
}

// Story 2 Graph: Clip Ranking Reorders When Switching from Views -> Sales
function Story2ClipRankGraph({ graph, disclaimer, reducedMotion }) {
  const [boxRef, ready] = usePlayOnceInView(reducedMotion, 0.35);
  const rowOffsets = [12, 54, 96];

  return (
    <div ref={boxRef} className={`sp-story-graph-box ${ready ? 'sp-anim-ready' : ''}`}>
      <p className="sp-graph-title">{ready ? graph.salesLabel : graph.viewLabel}</p>
      <svg className="sp-svg-chart" viewBox="0 0 340 142" role="img" aria-label={disclaimer}>
        {graph.clips.map((clip) => {
          const rankIdx = (ready ? clip.salesRank : clip.viewRank) - 1;
          const y = rowOffsets[rankIdx];
          return (
            <g
              key={clip.id}
              className="sp-rank-row"
              style={{ transform: `translateY(${y}px)` }}
            >
              <rect
                x="6"
                y="0"
                width="328"
                height="34"
                rx="9"
                fill="#FFFFFF"
                stroke={clip.highlight && ready ? '#EA580C' : '#CBD8E6'}
                strokeWidth={clip.highlight && ready ? '1.8' : '1.2'}
              />
              <circle
                cx="24"
                cy="17"
                r="10"
                fill={clip.highlight && ready ? '#EA580C' : '#1F6FD0'}
              />
              <text x="24" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="700">
                {ready ? clip.salesRank : clip.viewRank}
              </text>
              <text x="44" y="21" fill="#102B52" fontSize="12.5" fontWeight="600">
                {clip.name}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="sp-graph-disclaimer">{disclaimer}</p>
    </div>
  );
}

// Story 3 Graph: Chat -> Continued -> Purchased Narrowing Funnel
function Story3ChatFunnelGraph({ graph, disclaimer, reducedMotion }) {
  const [boxRef, ready] = usePlayOnceInView(reducedMotion, 0.35);

  return (
    <div ref={boxRef} className={`sp-story-graph-box ${ready ? 'sp-anim-ready' : ''}`}>
      <svg className="sp-svg-chart" viewBox="0 0 340 148" role="img" aria-label={disclaimer}>
        {graph.stages.map((st, idx) => {
          const y = 14 + idx * 44;
          const maxBarW = 210;
          const barW = Math.round((st.widthPct / 100) * maxBarW);
          return (
            <g key={st.id}>
              <text x="8" y={y + 18} fill="#102B52" fontSize="12" fontWeight="600">
                {st.label}
              </text>
              <rect x="122" y={y + 4} width={maxBarW} height="20" rx="10" fill="#E6EFF8" />
              <rect
                className="sp-funnel-bar-fill"
                x="122"
                y={y + 4}
                width={barW}
                height="20"
                rx="10"
                fill={st.highlight ? '#EA580C' : '#1F6FD0'}
              />
              {st.dropNote && (
                <text x="122" y={y + 37} fill="#EA580C" fontSize="10.8" fontWeight="600">
                  {st.dropNote}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="sp-graph-disclaimer">{disclaimer}</p>
    </div>
  );
}

// Story 4 Graph: 3-Channel Budget Bars Shifting by Cost-per-Order
function Story4ChannelBarsGraph({ graph, disclaimer, reducedMotion }) {
  const [boxRef, ready] = usePlayOnceInView(reducedMotion, 0.35);

  return (
    <div ref={boxRef} className={`sp-story-graph-box ${ready ? 'sp-anim-ready' : ''}`}>
      <p className="sp-graph-title">{graph.captionNote}</p>
      <svg className="sp-svg-chart" viewBox="0 0 340 138" role="img" aria-label={disclaimer}>
        {graph.channels.map((ch, idx) => {
          const y = 12 + idx * 42;
          const pct = ready ? ch.afterPct : ch.beforePct;
          const barW = Math.round((pct / 75) * 195);
          return (
            <g key={ch.id}>
              <text x="8" y={y + 14} fill="#102B52" fontSize="12" fontWeight="700">
                {ch.name}
              </text>
              <text x="8" y={y + 28} fill="#2B456B" fontSize="10.5">
                {ch.cpoLabel}
              </text>
              <rect x="132" y={y + 7} width="198" height="18" rx="9" fill="#E6EFF8" />
              <rect
                x="132"
                y={y + 7}
                width={barW}
                height="18"
                rx="9"
                fill={ch.highlight ? '#EA580C' : '#1F6FD0'}
                style={{ transition: reducedMotion ? 'none' : 'width 0.9s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
            </g>
          );
        })}
      </svg>
      <p className="sp-graph-disclaimer">{disclaimer}</p>
    </div>
  );
}

// Helper to highlight 1 key takeaway phrase in ice-blue without altering wording
function renderHighlightedTeach(teach, highlightPhrase) {
  if (!highlightPhrase || !teach.includes(highlightPhrase)) {
    return formatThaiPretty(teach);
  }
  const idx = teach.indexOf(highlightPhrase);
  const pre = teach.slice(0, idx);
  const post = teach.slice(idx + highlightPhrase.length);
  return (
    <>
      {formatThaiPretty(pre)}
      <mark className="sp-blue-mark">{formatThaiPretty(highlightPhrase)}</mark>
      {formatThaiPretty(post)}
    </>
  );
}

// Interactive Local Calculators (100% in-browser, zero tracking, zero judgement copy + subtle micro-CTA after calculation)
function InteractiveCheckWidget({ cfg, privacyNote, quizHref, microCtaLabel, storyId }) {
  const [valA, setValA] = useState('');
  const [valB, setValB] = useState('');

  const sanitizeDigits = (raw) => String(raw || '').replace(/[^\d]/g, '').slice(0, 7);

  if (cfg.type === 'missing_orders') {
    const adNum = valA !== '' ? Number(valA) : null;
    const realNum = valB !== '' ? Number(valB) : null;
    const hasBoth = adNum !== null && realNum !== null && realNum > 0;
    const missingPct =
      hasBoth && realNum > adNum ? Math.round(((realNum - adNum) / realNum) * 100) : 0;

    return (
      <div className="sp-calc-box">
        <div className="sp-calc-grid">
          <label className="sp-calc-field">
            <span className="sp-calc-label">{cfg.adInputLabel}</span>
            <input
              className="sp-calc-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={cfg.adPlaceholder}
              value={valA}
              onChange={(e) => setValA(sanitizeDigits(e.target.value))}
            />
          </label>
          <label className="sp-calc-field">
            <span className="sp-calc-label">{cfg.realInputLabel}</span>
            <input
              className="sp-calc-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={cfg.realPlaceholder}
              value={valB}
              onChange={(e) => setValB(sanitizeDigits(e.target.value))}
            />
          </label>
        </div>

        {hasBoth && (
          <div className="sp-calc-result" role="status" aria-live="polite">
            <div>
              {cfg.resultPrefix} <strong>{missingPct}%</strong>
            </div>
            {microCtaLabel && (
              <a
                className="sp-calc-micro-cta"
                href={quizHref}
                data-cta-placement={`${storyId}_calc`}
                onClick={() => trackClickToQuiz(`${storyId}_calc`)}
              >
                {formatThaiPretty(microCtaLabel)}
              </a>
            )}
          </div>
        )}
        <p className="sp-calc-note">{privacyNote}</p>
      </div>
    );
  }

  if (cfg.type === 'close_rate') {
    const chatsNum = valA !== '' ? Number(valA) : null;
    const ordersNum = valB !== '' ? Number(valB) : null;
    const hasBoth = chatsNum !== null && ordersNum !== null && chatsNum > 0;
    const closePct = hasBoth
      ? Math.min(100, Math.round((ordersNum / chatsNum) * 1000) / 10)
      : null;

    return (
      <div className="sp-calc-box">
        <div className="sp-calc-grid">
          <label className="sp-calc-field">
            <span className="sp-calc-label">{cfg.chatsInputLabel}</span>
            <input
              className="sp-calc-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={cfg.chatsPlaceholder}
              value={valA}
              onChange={(e) => setValA(sanitizeDigits(e.target.value))}
            />
          </label>
          <label className="sp-calc-field">
            <span className="sp-calc-label">{cfg.ordersInputLabel}</span>
            <input
              className="sp-calc-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder={cfg.ordersPlaceholder}
              value={valB}
              onChange={(e) => setValB(sanitizeDigits(e.target.value))}
            />
          </label>
        </div>

        {closePct !== null && (
          <div className="sp-calc-result" role="status" aria-live="polite">
            <div>
              {cfg.resultPrefix} <strong>{closePct}%</strong>
            </div>
            {microCtaLabel && (
              <a
                className="sp-calc-micro-cta"
                href={quizHref}
                data-cta-placement={`${storyId}_calc`}
                onClick={() => trackClickToQuiz(`${storyId}_calc`)}
              >
                {formatThaiPretty(microCtaLabel)}
              </a>
            )}
          </div>
        )}
        <p className="sp-calc-note">{privacyNote}</p>
      </div>
    );
  }

  return null;
}

// Section 5.5 HTML/SVG Phone Result Mockup (Matches TORI Ads Health Score v2 Result Screen)
function SampleResultPhoneMockup({ previewCfg }) {
  const sr = previewCfg.sampleResult;
  const radius = 84;
  const cx = 115;
  const cy = 104;
  const circumference = Math.PI * radius;
  const scoreLen = (sr.totalScore / 100) * circumference;
  const pointAt = (pct) => {
    const angle = Math.PI * (1 - pct / 100);
    return { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) };
  };
  const startPt = pointAt(sr.totalScore);
  const endPt = pointAt(sr.potentialScore);

  const barColor = (v) => (v < 50 ? '#D92D20' : v < 70 ? '#E9A100' : '#12A150');

  return (
    <div className="sp-phone-mockup" role="img" aria-label="ตัวอย่างหน้าจอผลประเมินคะแนน 5 ด้าน">
      <span className="sp-sample-badge">{previewCfg.sampleBadge}</span>
      <div className="sp-phone-inner">
        <p style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 600, textAlign: 'center' }}>
          {sr.ownerTitle}
        </p>
        <svg viewBox="0 0 230 124" style={{ width: '100%', maxWidth: 220, margin: '0 auto', display: 'block' }}>
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#E5ECF3"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d={`M ${startPt.x.toFixed(1)} ${startPt.y.toFixed(1)} A ${radius} ${radius} 0 0 1 ${endPt.x.toFixed(1)} ${endPt.y.toFixed(1)}`}
            fill="none"
            stroke="#12A150"
            strokeWidth="15"
            strokeDasharray="4 5"
          />
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#E9A100"
            strokeWidth="15"
            strokeLinecap="round"
            strokeDasharray={`${scoreLen} ${circumference + 20}`}
          />
          <text x={cx} y="88" textAnchor="middle" fill="#102B52" fontSize="30" fontWeight="700">
            {sr.totalScore}
          </text>
          <text x={cx} y="106" textAnchor="middle" fill="#2B456B" fontSize="11.5">
            เต็ม 100
          </text>
        </svg>

        <p style={{ margin: '4px 0 12px', textAlign: 'center', fontSize: 16 }}>
          {sr.potentialCaptionPrefix} <b>{sr.potentialScore}</b> {sr.potentialCaptionSuffix}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {sr.facets.map((f) => (
            <div
              key={f.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '98px 1fr 30px',
                alignItems: 'center',
                gap: 8,
                fontSize: 16
              }}
            >
              <span>{f.name}</span>
              <div style={{ height: 8, background: '#E5ECF3', borderRadius: 99, overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${f.value}%`,
                    height: '100%',
                    background: barColor(f.value),
                    borderRadius: 99
                  }}
                />
              </div>
              <b style={{ textAlign: 'right', color: f.value < 50 ? '#D92D20' : '#102B52' }}>{f.value}</b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SalesPageApp() {
  const cfg = SALESPAGE_CONFIG;
  const reducedMotion = usePrefersReducedMotion();
  const [logoSrc, setLogoSrc] = useState(cfg.brand.logoUrl);
  const [missingImages, setMissingImages] = useState({});
  const [heroPast, setHeroPast] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(isCookieNoticeDismissed);
  const [reachedStep, setReachedStep] = useState(1);

  const heroRef = useRef(null);
  const milestoneRefs = useRef([]);

  // Sync SEO title, description & noindex from single config file
  useEffect(() => {
    document.title = cfg.seo.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) descMeta.setAttribute('content', cfg.seo.description);

    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (cfg.switches.noindex) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', 'noindex, nofollow');
    } else if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [cfg.seo.description, cfg.seo.title, cfg.switches.noindex]);

  // Initialize incoming UTM capture + .digisthub.com cookies + Meta Pixel PageView
  useEffect(() => {
    captureIncomingTrackingParams(cfg.links.passthroughParams);
    initSalespagePixel(cfg.tracking.metaPixelId, cfg.tracking.cookieDomain);
  }, [cfg.links.passthroughParams, cfg.tracking.cookieDomain, cfg.tracking.metaPixelId]);

  const quizHref = useMemo(
    () =>
      buildQuizDestinationUrl({
        quizBaseUrl: cfg.links.quizBaseUrl,
        passthroughParams: cfg.links.passthroughParams,
        refValue: cfg.links.refValue
      }),
    [cfg.links.passthroughParams, cfg.links.quizBaseUrl, cfg.links.refValue]
  );

  // Watch Hero visibility via IntersectionObserver for Sticky Bottom CTA
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setHeroPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Watch Story Milestones via IntersectionObserver (drives the single thin connecting spine without scroll listeners)
  const visibleStories = cfg.switches.round1PreviewOnly ? cfg.stories.slice(0, 1) : cfg.stories;
  const totalMilestones = cfg.switches.round1PreviewOnly ? 1 : visibleStories.length + 1;

  useEffect(() => {
    if (reducedMotion) {
      setReachedStep(totalMilestones);
      return undefined;
    }
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-milestone-idx') || '1');
            setReachedStep((prev) => Math.max(prev, idx));
          }
        }
      },
      { threshold: 0.25 }
    );
    for (const node of milestoneRefs.current) {
      if (node) obs.observe(node);
    }
    return () => obs.disconnect();
  }, [reducedMotion, totalMilestones]);

  const spineProgress = reducedMotion
    ? 1
    : Math.min(1, Math.max(0.25, reachedStep / Math.max(1, totalMilestones)));

  const renderStoryGraph = (story) => {
    const d = cfg.commonLabels.graphDisclaimer;
    switch (story.graph.type) {
      case 'order_dots':
        return <Story1OrderDotsGraph graph={story.graph} disclaimer={d} reducedMotion={reducedMotion} />;
      case 'clip_rank_swap':
        return <Story2ClipRankGraph graph={story.graph} disclaimer={d} reducedMotion={reducedMotion} />;
      case 'chat_funnel':
        return <Story3ChatFunnelGraph graph={story.graph} disclaimer={d} reducedMotion={reducedMotion} />;
      case 'channel_budget_bars':
        return <Story4ChannelBarsGraph graph={story.graph} disclaimer={d} reducedMotion={reducedMotion} />;
      default:
        return null;
    }
  };

  const pageClasses = [
    'sp-page',
    heroPast ? 'has-sticky-space' : '',
    !cookieDismissed ? 'has-cookie-space' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={pageClasses}>
      <main className="sp-container">
        {/* ================= [ส่วนที่ 1: เปิดหน้า] โลโก้ > หัวข้อ > ข้อความ > ปุ่ม > วิดีโอ ================= */}
        <header ref={heroRef} className="sp-hero">
          <div className="sp-brand-bar">
            <img
              className="sp-brand-logo"
              src={logoSrc}
              alt={cfg.brand.logoAlt}
              width="72"
              height="24"
              onError={() => {
                if (logoSrc !== cfg.brand.logoFallbackUrl) {
                  setLogoSrc(cfg.brand.logoFallbackUrl);
                }
              }}
            />
            <span className="sp-brand-label">{cfg.brand.logoHeaderLabel}</span>
          </div>

          <h1 className="sp-hero-title">{formatThaiPretty(cfg.hero.headline)}</h1>
          <p className="sp-hero-subtext">{formatThaiPretty(cfg.hero.subtext)}</p>

          <div className="sp-cta-wrap">
            <a
              className="sp-btn-primary"
              href={quizHref}
              data-cta-placement="hero"
              onClick={() => trackClickToQuiz('hero')}
            >
              {cfg.hero.ctaLabel}
            </a>
            <p className="sp-under-cta">{formatThaiPretty(cfg.hero.underCta)}</p>
          </div>

          {cfg.switches.showHeroVideo ? (
            <HeroIntroVideo videoCfg={cfg.hero.video} reducedMotion={reducedMotion} />
          ) : (
            <HeroDivergingLinesGraph
              cfg={cfg.hero.fallbackGraph}
              disclaimer={cfg.commonLabels.graphDisclaimer}
              reducedMotion={reducedMotion}
            />
          )}
        </header>

        {/* ================= เส้นบางเส้นเดียวเชื่อมเรื่องที่ 1..4 ไปจบที่ปุ่มท้ายหน้า ================= */}
        <div className="sp-spine-stream" style={{ '--spine-progress': spineProgress }}>
          <div className="sp-spine-track" aria-hidden="true">
            <div className="sp-spine-fill" />
          </div>

          {visibleStories.map((story, idx) => {
            const stepNo = idx + 1;
            const isReached = reachedStep >= stepNo;
            return (
              <section
                key={story.id}
                id={story.id}
                ref={(el) => {
                  milestoneRefs.current[idx] = el;
                }}
                data-milestone-idx={stepNo}
                className="sp-story-section"
              >
                <span
                  className={`sp-story-dot ${isReached ? 'is-reached' : ''}`}
                  aria-hidden="true"
                />

                <article className="sp-story-card">
                  {/* 1. คำถาม */}
                  <p className="sp-story-eyebrow">{story.numberLabel}</p>
                  <h2 className="sp-story-question">{formatThaiPretty(story.question)}</h2>

                  {/* 2. ภาพเล็กประกอบ */}
                  <div className="sp-story-photo-wrap">
                    {missingImages[story.id] ? (
                      <div className="sp-story-photo-pending" role="img" aria-label={story.image.alt}>
                        {story.image.alt}
                      </div>
                    ) : (
                      <img
                        className="sp-story-photo"
                        src={story.image.src}
                        alt={story.image.alt}
                        loading="lazy"
                        decoding="async"
                        width="640"
                        height="360"
                        onError={() =>
                          setMissingImages((prev) => ({ ...prev, [story.id]: true }))
                        }
                      />
                    )}
                  </div>

                  {/* 3. กราฟขยับ */}
                  {renderStoryGraph(story)}

                  {/* 4. สอนไม่เกิน 3 บรรทัด */}
                  <p className="sp-teach-text">
                    {renderHighlightedTeach(story.teach, story.teachHighlight)}
                  </p>

                  {/* 5. ลองเช็ก (เด่นรองจากหัวข้อ) + ลองเช็กแบบกรอกได้ */}
                  <div className="sp-check-callout">
                    <p className="sp-check-heading">{cfg.commonLabels.checkHeading}</p>
                    <p className="sp-check-prompt">{formatThaiPretty(story.checkPrompt)}</p>

                    {cfg.switches.showInteractiveChecks && story.interactiveCheck && (
                      <InteractiveCheckWidget
                        cfg={story.interactiveCheck}
                        privacyNote={cfg.commonLabels.localCalcPrivacyNote}
                        quizHref={quizHref}
                        microCtaLabel={cfg.commonLabels.calcMicroCta}
                        storyId={story.id}
                      />
                    )}
                  </div>

                  {/* 6. ที่ TORI ทำ */}
                  <div className="sp-tori-does">
                    <span className="sp-tori-does-label">{cfg.commonLabels.toriDoesHeading}:</span>
                    {story.toriDoes.useSalesSignalFirstExplain ? (
                      <span>
                        <b>{cfg.commonLabels.salesSignalTerm}</b>{' '}
                        <span className="sp-term-explain">
                          ({formatThaiPretty(cfg.commonLabels.salesSignalFirstExplain)})
                        </span>{' '}
                        {formatThaiPretty(story.toriDoes.textAfterTerm)}
                      </span>
                    ) : (
                      <span>{formatThaiPretty(story.toriDoes.text)}</span>
                    )}
                  </div>

                  {story.ctaPlacement && (
                    <div className="sp-story-cta-gap">
                      <a
                        className="sp-btn-primary"
                        href={quizHref}
                        data-cta-placement={story.ctaPlacement}
                        onClick={() => trackClickToQuiz(story.ctaPlacement)}
                      >
                        {cfg.commonLabels.primaryCta}
                      </a>
                    </div>
                  )}
                </article>
              </section>
            );
          })}

          {!cfg.switches.round1PreviewOnly && (
            <>
              {/* [ส่วนที่ 5.5: ทำแบบประเมินแล้วได้อะไร] */}
              <section className="sp-section-card">
                <h2 className="sp-section-title">{cfg.resultPreview.headline}</h2>
                <ul className="sp-clean-bullets">
                  {cfg.resultPreview.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>

                <SampleResultPhoneMockup previewCfg={cfg.resultPreview} />

                <a
                  className="sp-btn-primary"
                  href={quizHref}
                  data-cta-placement={cfg.resultPreview.ctaPlacement}
                  onClick={() => trackClickToQuiz(cfg.resultPreview.ctaPlacement)}
                >
                  {cfg.commonLabels.primaryCta}
                </a>
                <p className="sp-mapping-note">{cfg.resultPreview.mappingNote}</p>
              </section>

              {/* [ส่วนที่ 6: งานที่ TORI ดูแลให้] */}
              <section className="sp-section-card">
                <h2 className="sp-section-title">{cfg.scopeSection.headline}</h2>
                <div className="sp-scope-grid">
                  {cfg.scopeSection.items.map((item) => (
                    <div key={item.id} className="sp-scope-item">
                      <span className="sp-scope-icon">
                        <ScopeLineIcon name={item.icon} />
                      </span>
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
                <p className="sp-teach-text" style={{ marginBottom: 8 }}>
                  {cfg.scopeSection.description}
                </p>
                <p className="sp-budget-note">{cfg.scopeSection.budgetNote}</p>
              </section>

              {/* [ส่วนที่ 7: ตัวอย่างรายงานจริง] ซ่อนทั้งส่วนจนกว่าจะได้ภาพจริง */}
              {cfg.switches.showRealReportsSection && (
                <section className="sp-section-card">
                  <h2 className="sp-section-title">{cfg.realReportsSection.headline}</h2>
                  <div style={{ display: 'grid', gap: 14 }}>
                    {cfg.realReportsSection.items.map((rep) => (
                      <figure key={rep.id} style={{ margin: 0 }}>
                        <img
                          src={rep.src}
                          alt={rep.alt}
                          loading="lazy"
                          style={{ width: '100%', borderRadius: 12, border: '1px solid var(--sp-border)' }}
                        />
                        <figcaption style={{ marginTop: 6, fontSize: 16 }}>{rep.caption}</figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* [ส่วนที่ 8: ปิดหน้า + ปุ่มท้ายหน้า (จุดจบเส้นเชื่อม) + FAQ] */}
              <section
                ref={(el) => {
                  milestoneRefs.current[visibleStories.length] = el;
                }}
                data-milestone-idx={visibleStories.length + 1}
                className="sp-story-section"
                style={{ marginBottom: 12 }}
              >
                <span
                  className={`sp-story-dot ${reachedStep >= totalMilestones ? 'is-reached' : ''}`}
                  aria-hidden="true"
                />
                <div className="sp-section-card" style={{ marginBottom: 0 }}>
                  <h2 className="sp-section-title">{cfg.closingSection.headline}</h2>
                  <p className="sp-teach-text">{cfg.closingSection.subtext}</p>

                  <a
                    className="sp-btn-primary"
                    href={quizHref}
                    data-cta-placement={cfg.closingSection.ctaPlacement}
                    onClick={() => trackClickToQuiz(cfg.closingSection.ctaPlacement)}
                  >
                    {cfg.commonLabels.primaryCta}
                  </a>

                  <a
                    className="sp-line-secondary-link"
                    href={cfg.links.lineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackClickToLine()}
                  >
                    {cfg.closingSection.secondaryLineText}
                  </a>

                  <div className="sp-faq-list">
                    <h3 style={{ margin: '10px 0 2px', fontSize: 19 }}>{cfg.closingSection.faqHeading}</h3>
                    {cfg.closingSection.faqs.map((faq) => (
                      <details key={faq.q} className="sp-faq-item">
                        <summary>{faq.q}</summary>
                        <p className="sp-faq-answer">{faq.a}</p>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}
        </div>

        {/* ท้ายหน้า: บริษัท ดิจิสท์ ฮับ จำกัด และลิงก์ /privacy กับ /terms */}
        <footer className="sp-footer">
          <span>{cfg.brand.companyLegalName}</span>
          <nav className="sp-footer-links" aria-label="ข้อมูลกฎหมาย">
            <a href={cfg.links.privacyUrl}>{cfg.closingSection.footerPrivacyLabel}</a>
            <a href={cfg.links.termsUrl}>{cfg.closingSection.footerTermsLabel}</a>
          </nav>
        </footer>
      </main>

      {/* ปุ่มติดล่างจอมือถือ เริ่มแสดงหลังเลื่อนพ้นจอแรก ห้ามบังเนื้อหา */}
      {heroPast && (
        <div className="sp-sticky-bar" role="region" aria-label="ทางลัดไปหน้าแบบประเมิน">
          <div className="sp-sticky-inner">
            <a
              className="sp-btn-primary"
              href={quizHref}
              data-cta-placement="sticky"
              onClick={() => trackClickToQuiz('sticky')}
            >
              {cfg.commonLabels.stickyCta}
            </a>
          </div>
        </div>
      )}

      {/* แจ้งคุกกี้แบบเดียวกับหน้าแบบประเมิน */}
      {!cookieDismissed && (
        <div
          className={`sp-cookie-bar ${heroPast ? 'above-sticky' : ''}`}
          role="region"
          aria-label="การใช้คุกกี้"
        >
          <p>{cfg.tracking.cookieNoticeText}</p>
          <button
            type="button"
            className="sp-cookie-btn"
            onClick={() => {
              dismissCookieNotice();
              setCookieDismissed(true);
            }}
          >
            {cfg.tracking.cookieAcceptLabel}
          </button>
        </div>
      )}
    </div>
  );
}
