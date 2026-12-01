import React, { useEffect, useRef, useState } from 'react';
import FireworksCanvas from './components/FireworksCanvas';
import PasscodeGate from './components/PasscodeGate';
import CelebrationBackdrop from './components/CelebrationBackdrop';
import {
  RECIPIENT,
  QUALITIES,
  FUN_CONFESSIONS,
  MERU_METER_RESULTS,
  BLESSINGS
} from './data/content';
import { setSoundEnabled, playChime } from './utils/sound';

const TOTAL_STAGES = 5;

export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [stage, setStage] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [userToggledSound, setUserToggledSound] = useState(false);

  // Stage 2: His admirable qualities
  const [openedQualities, setOpenedQualities] = useState({});

  // Stage 3: Fun confessions & Meru meter
  const [flippedFun, setFlippedFun] = useState({});
  const [meterIdx, setMeterIdx] = useState(0);
  const [meterChecked, setMeterChecked] = useState(false);

  // Stage 4: Birthday candles
  const [candlesOut, setCandlesOut] = useState([false, false, false]);

  // Stage 5: Floating Ameen toasts
  const [toasts, setToasts] = useState([]);

  const fxRef = useRef(null);

  const burstAtEvent = (e, count = 42, power = 5.2) => {
    if (!fxRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    fxRef.current.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, count, power);
  };

  const toggleSound = () => {
    setUserToggledSound(true);
    const next = setSoundEnabled(!soundOn);
    setSoundOn(next);
  };

  const goStage = (nextStage) => {
    const clamped = Math.max(0, Math.min(TOTAL_STAGES - 1, nextStage));
    setStage(clamped);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (clamped === TOTAL_STAGES - 1) {
      setTimeout(() => fxRef.current?.celebrate(), 220);
    } else if (fxRef.current) {
      fxRef.current.burst(window.innerWidth * 0.5, window.innerHeight * 0.28, 30, 4.6);
    }
  };

  useEffect(() => {
    if (!unlocked) return;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight' && stage < TOTAL_STAGES - 1) {
        goStage(stage + 1);
      } else if (e.key === 'ArrowLeft' && stage > 0) {
        goStage(stage - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, unlocked]);

  const handleUnlock = (triggerEl) => {
    if (!userToggledSound) {
      const enabled = setSoundEnabled(true);
      setSoundOn(enabled);
    }
    if (triggerEl && fxRef.current) {
      const rect = triggerEl.getBoundingClientRect();
      fxRef.current.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 60, 6);
    }
    playChime([72, 76, 79, 84, 88]);
    setUnlocked(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStart = (e) => {
    if (!userToggledSound) {
      const enabled = setSoundEnabled(true);
      setSoundOn(enabled);
    }
    burstAtEvent(e, 55, 6);
    playChime([72, 76, 79, 84]);
    goStage(1);
  };

  const handleQualityClick = (id, e) => {
    if (!openedQualities[id]) {
      setOpenedQualities((prev) => ({ ...prev, [id]: true }));
      burstAtEvent(e, 34, 4.6);
      playChime([74, 79, 83]);
    }
  };

  const handleFunClick = (id, e) => {
    setFlippedFun((prev) => ({ ...prev, [id]: !prev[id] }));
    burstAtEvent(e, 28, 4.4);
    playChime([76, 81, 84]);
  };

  const handleMeterClick = (e) => {
    setMeterChecked(true);
    setMeterIdx((prev) => (prev + 1) % MERU_METER_RESULTS.length);
    burstAtEvent(e, 32, 4.8);
    playChime([72, 77, 81]);
  };

  const handleBlowCandle = (idx, e) => {
    if (candlesOut[idx]) return;
    const next = [...candlesOut];
    next[idx] = true;
    setCandlesOut(next);
    burstAtEvent(e, 38, 4.8);

    const remaining = next.filter((c) => !c).length;
    if (remaining === 0) {
      playChime([72, 76, 79, 84, 88]);
      fxRef.current?.celebrate();
      setTimeout(() => goStage(4), 1200);
    } else {
      playChime([79 + (3 - remaining) * 2, 84 + (3 - remaining) * 2]);
    }
  };

  const handleSayAmeen = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2 + (Math.random() - 0.5) * 80;
    const y = rect.top - 10;
    fxRef.current?.burst(rect.left + rect.width / 2, rect.top, 46, 5.5);
    playChime([76, 81, 84, 88]);

    const id = Date.now() + Math.random();
    const text = BLESSINGS[(Math.random() * BLESSINGS.length) | 0];
    setToasts((prev) => [...prev, { id, x, y, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 1900);
  };

  const handleReplay = () => {
    setOpenedQualities({});
    setFlippedFun({});
    setMeterChecked(false);
    setMeterIdx(0);
    setCandlesOut([false, false, false]);
    goStage(0);
  };

  const openedQualityCount = Object.keys(openedQualities).length;
  const flippedFunCount = Object.values(flippedFun).filter(Boolean).length;
  const candlesLeft = candlesOut.filter((c) => !c).length;
  const currentMeter = MERU_METER_RESULTS[meterIdx];

  return (
    <>
      <div className="sky-backdrop" aria-hidden="true" />
      <CelebrationBackdrop />
      <FireworksCanvas ref={fxRef} />

      <header className="topbar">
        {unlocked ? (
          <div className="pill" aria-label="Surprise progress">
            <span className="pill-label">
              {stage + 1} / {TOTAL_STAGES}
            </span>
            <div className="dots" role="tablist" aria-label="Stages">
              {Array.from({ length: TOTAL_STAGES }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === stage}
                  aria-label={`Go to page ${i + 1}`}
                  className={`dot ${i === stage ? 'active' : i < stage ? 'done' : ''}`}
                  onClick={() => goStage(i)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div />
        )}

        <button
          type="button"
          className="sound-btn"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label="Toggle gentle background music"
        >
          {soundOn ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.8 5.5a9 9 0 0 1 0 13" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              <line x1="22" y1="9" x2="16" y2="15" />
              <line x1="16" y1="9" x2="22" y2="15" />
            </svg>
          )}
          <span>{soundOn ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      <main>
        {!unlocked ? (
          <PasscodeGate onUnlock={handleUnlock} />
        ) : (
          <>
        {/* STAGE 1: OPENING — ALL ABOUT HIM */}
        {stage === 0 && (
          <section className="stage-shell" key="s0">
            <div className="emblem" aria-hidden="true">
              <svg viewBox="0 0 128 128">
                <defs>
                  <linearGradient id="moonGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff6d8" />
                    <stop offset="55%" stopColor="#f0c86d" />
                    <stop offset="100%" stopColor="#bd872a" />
                  </linearGradient>
                </defs>
                <circle cx="64" cy="64" r="54" fill="none" stroke="url(#moonGold)" strokeOpacity="0.4" strokeWidth="1" strokeDasharray="3 7" />
                <path d="M74 34a28 28 0 1 0 18 49 23 23 0 1 1-18-49z" fill="url(#moonGold)" />
                <path d="M84 36l2.3 7 7 2.3-7 2.3-2.3 7-2.3-7-7-2.3 7-2.3z" fill="#fff7dd" />
              </svg>
            </div>

            <div className="kicker">
              <span className="kicker-dot" />
              <span>A Birthday Surprise</span>
            </div>

            <h1 className="hero-title">
              Happy Birthday,
              <span className="gold-name">{RECIPIENT.displayName}</span>
            </h1>

            <div className="intro-card">
              Today is all about celebrating a rare kind of person — someone with a{' '}
              <strong>sincere heart</strong>, pure intentions, and a soul that tries to stay on{' '}
              <strong>Allah’s path</strong>.
            </div>

            <button type="button" className="btn" onClick={handleStart}>
              <span>Open Your Surprise</span>
              <span aria-hidden="true">→</span>
            </button>

            <p className="hint">Tap to begin — soft chimes will play gently.</p>
          </section>
        )}

        {/* STAGE 2: HIS BEST QUALITIES (100% ABOUT HIM) */}
        {stage === 1 && (
          <section className="stage-shell" key="s1">
            <div className="kicker">
              <span>Part One · What Makes You Rare</span>
            </div>

            <h2 className="section-title">
              The qualities that make <em>{RECIPIENT.nickname}</em> truly admirable
            </h2>

            <p className="lead">
              Tap each card below — just a few real things about your character and faith that genuinely deserve to be appreciated.
            </p>

            <div className="qualities-grid">
              {QUALITIES.map((q) => {
                const isOpen = !!openedQualities[q.id];
                return (
                  <div
                    key={q.id}
                    role="button"
                    tabIndex={0}
                    className={`quality-card ${isOpen ? 'opened' : ''}`}
                    onClick={(e) => handleQualityClick(q.id, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleQualityClick(q.id, e);
                      }
                    }}
                  >
                    <div className="quality-head">
                      <span className="quality-badge">{q.badge}</span>
                      <span className="quality-pill">{isOpen ? 'Opened ✓' : 'Tap to read'}</span>
                    </div>
                    <h3 className="quality-title">{q.title}</h3>
                    {isOpen && <p className="quality-desc">{q.description}</p>}
                  </div>
                );
              })}
            </div>

            <p className="hint">
              {openedQualityCount} of {QUALITIES.length} cards opened
            </p>

            {openedQualityCount >= 2 && (
              <button
                type="button"
                className="btn"
                onClick={(e) => {
                  burstAtEvent(e, 48, 5.5);
                  playChime([76, 79, 84]);
                  goStage(2);
                }}
              >
                <span>Now Something Funny 😄</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </section>
        )}

        {/* STAGE 3: FUN & HONEST CONFESSIONS (TO MAKE HIM LAUGH) */}
        {stage === 2 && (
          <section className="stage-shell" key="s2">
            <div className="kicker">
              <span>Part Two · Okay, Be Ready to Laugh</span>
            </div>

            <h2 className="section-title">
              A few <em>100% honest</em> confessions about {RECIPIENT.nickname} 😄
            </h2>

            <p className="lead">
              Enough being serious for a minute — tap these cards to see the completely unfiltered truth.
            </p>

            <div className="fun-grid">
              {FUN_CONFESSIONS.map((item) => {
                const flipped = !!flippedFun[item.id];
                return (
                  <div
                    key={item.id}
                    role="button"
                    tabIndex={0}
                    className={`fun-card ${flipped ? 'flipped' : ''}`}
                    onClick={(e) => handleFunClick(item.id, e)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFunClick(item.id, e);
                      }
                    }}
                  >
                    <span className="fun-tag">{item.tag}</span>
                    {!flipped ? (
                      <>
                        <h3 className="fun-front">{item.front}</h3>
                        <p className="hint">Tap to reveal the truth</p>
                      </>
                    ) : (
                      <p className="fun-back">{item.back}</p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="meter-box">
              <p className="meter-label">
                {meterChecked
                  ? currentMeter.label
                  : `Want to test the official “Meru Patience Meter”? 🎲`}
              </p>
              {meterChecked && (
                <>
                  <div className="meter-track">
                    <div className="meter-fill" style={{ width: `${currentMeter.percent}%` }} />
                  </div>
                  <p className="meter-note">{currentMeter.note}</p>
                </>
              )}
              <button type="button" className="btn btn-ghost" onClick={handleMeterClick}>
                {meterChecked ? 'Test Again 🎲' : 'Check Meru Meter 🎲'}
              </button>
            </div>

            {(flippedFunCount >= 1 || meterChecked) && (
              <button
                type="button"
                className="btn"
                onClick={(e) => {
                  burstAtEvent(e, 55, 5.8);
                  playChime([72, 76, 79, 84]);
                  goStage(3);
                }}
              >
                <span>Time for Your Birthday Cake 🎂</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </section>
        )}

        {/* STAGE 4: INTERACTIVE BIRTHDAY CAKE */}
        {stage === 3 && (
          <section className="stage-shell" key="s3">
            <div className="kicker">
              <span>Part Three · Make a Dua</span>
            </div>

            <h2 className="section-title">
              Make a quiet <em>dua</em> &amp; blow out the candles
            </h2>

            <p className="lead">
              Close your eyes for a second, ask Allah for whatever your heart truly wants this year — then tap each flame to blow it out.
            </p>

            <div className="cake-card">
              <div className="cake-wrap">
                <div className="candles-row">
                  {candlesOut.map((isOut, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`candle-btn ${isOut ? 'out' : ''}`}
                      onClick={(e) => handleBlowCandle(idx, e)}
                      aria-label={`Blow out candle ${idx + 1}`}
                    >
                      <span className="flame" />
                      <span className="candle-stick" />
                    </button>
                  ))}
                </div>
                <div className="cake-top" />
                <div className="cake-bottom">
                  <span className="cake-mono">Z · M (Meru)</span>
                </div>
                <div className="cake-plate" />
              </div>

              <p className="cake-status">
                {candlesLeft === 3 && 'Tap the 3 glowing flames one by one ✨'}
                {candlesLeft === 2 && '2 candles left — keep your dua in mind…'}
                {candlesLeft === 1 && 'Just 1 last flame ✨'}
                {candlesLeft === 0 && 'May Allah accept every dua in your heart. Ameen ✨'}
              </p>
            </div>
          </section>
        )}

        {/* STAGE 5: GRAND FINALE KEEPSAKE */}
        {stage === 4 && (
          <section className="stage-shell" key="s4">
            <article className="keepsake">
              <div className="kicker">
                <span className="kicker-dot" />
                <span>Today Belongs to You</span>
              </div>

              <h1 className="hero-title">
                Happy Birthday,
                <span className="gold-name">{RECIPIENT.displayName}</span>
              </h1>

              <div className="moon-frame-wrap">
                <div className="moon-glow-ring" aria-hidden="true" />
                <img
                  src="./our-moon.jpeg"
                  alt="Our Moon"
                  className="moon-photo"
                  loading="eager"
                />
                <span className="moon-sparkle ms-1" aria-hidden="true">✦</span>
                <span className="moon-sparkle ms-2" aria-hidden="true">✧</span>
                <span className="moon-sparkle ms-3" aria-hidden="true">✦</span>
                <p className="moon-caption">Under the same moon ✨</p>
              </div>

              <div className="divider" />

              <div className="dua-box">
                “May Allah always keep you firm on His path, fill your heart with real sukoon, protect you from every worry and harm, put barakah in everything you work for, and accept every quiet dua you carry inside. Ameen.”
              </div>

              <p className="finale-note">
                Keep being that sincere person who wants to walk on Allah’s path, love purely for His sake, and still somehow manage to annoy me and make me laugh on the very same day. Wishing you a peaceful, blessed, and truly happy year ahead, Meru.
              </p>

              <div className="sig-wrap">
                <span className="sig-pre">With lots of duas &amp; warm wishes</span>
                <span className="sig-name">— {RECIPIENT.from}</span>
              </div>
            </article>

            <div className="btn-row">
              <button type="button" className="btn" onClick={handleSayAmeen}>
                Say Ameen ✨
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  fxRef.current?.celebrate();
                  playChime([72, 76, 79, 84]);
                }}
              >
                Birthday Glow 🎆
              </button>
              <button type="button" className="btn btn-ghost" onClick={handleReplay}>
                Replay
              </button>
            </div>
          </section>
        )}

        {/* Always-accessible Previous / Next navigation for every tab */}
        <nav className="stage-nav" aria-label="Page navigation">
          <button
            type="button"
            className="nav-btn"
            disabled={stage === 0}
            onClick={() => goStage(stage - 1)}
          >
            <span aria-hidden="true">←</span>
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="nav-btn"
            disabled={stage === TOTAL_STAGES - 1}
            onClick={() => {
              playChime([74, 79]);
              goStage(stage + 1);
            }}
          >
            <span>Next</span>
            <span aria-hidden="true">→</span>
          </button>
        </nav>
          </>
        )}
      </main>

      {toasts.map((t) => (
        <div
          key={t.id}
          className="floating-toast"
          style={{ left: `${t.x}px`, top: `${t.y}px` }}
        >
          {t.text}
        </div>
      ))}
    </>
  );
}
