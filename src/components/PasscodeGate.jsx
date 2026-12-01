import React, { useEffect, useRef, useState } from 'react';

const SECRET_CODE = '12113';
const CODE_LENGTH = 5;

export default function PasscodeGate({ onUnlock }) {
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const verifyCode = (nextDigits, triggerEl) => {
    const joined = nextDigits.join('');
    if (joined.length < CODE_LENGTH) return;

    if (joined === SECRET_CODE) {
      setError('');
      onUnlock(triggerEl);
    } else {
      setError('Not quite! Think about our birthday — month & date 😉');
      setShaking(true);
      setTimeout(() => {
        setShaking(false);
        setDigits(Array(CODE_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }, 480);
    }
  };

  const handleChange = (index, rawValue, el) => {
    const cleaned = rawValue.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }

    // Handle typing or pasting multiple digits
    const next = [...digits];
    let cursor = index;
    for (let i = 0; i < cleaned.length && cursor < CODE_LENGTH; i++) {
      next[cursor] = cleaned[i];
      cursor++;
    }
    setDigits(next);
    setError('');

    if (cursor < CODE_LENGTH) {
      inputRefs.current[cursor]?.focus();
    } else {
      inputRefs.current[CODE_LENGTH - 1]?.focus();
      verifyCode(next, el);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    } else if (e.key === 'Enter') {
      verifyCode(digits, e.currentTarget);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pasted) return;
    const next = Array(CODE_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    setDigits(next);
    setError('');
    if (pasted.length === CODE_LENGTH) {
      verifyCode(next, e.currentTarget);
    } else {
      inputRefs.current[pasted.length]?.focus();
    }
  };

  return (
    <section className="stage-shell gate-shell" aria-label="Secret Passcode">
      <div className="gate-card">
        <div className="gate-lock-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="3" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>

        <div className="kicker">
          <span className="kicker-dot" />
          <span>Private Surprise</span>
        </div>

        <h1 className="section-title">
          Enter the <em>secret code</em> to open
        </h1>

        <p className="gate-hint-pill">
          <strong>Hint:</strong> Our birthday (Month &amp; Date)
        </p>

        <div className={`code-boxes ${shaking ? 'shake' : ''}`} onPaste={handlePaste}>
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={CODE_LENGTH}
              value={digit}
              aria-label={`Code digit ${idx + 1}`}
              className={`code-input ${digit ? 'filled' : ''}`}
              onChange={(e) => handleChange(idx, e.target.value, e.currentTarget)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              autoComplete="off"
            />
          ))}
        </div>

        {error ? (
          <p className="gate-error" role="alert">
            {error}
          </p>
        ) : (
          <p className="hint">Type the 5-digit code to unlock your birthday surprise ✨</p>
        )}

        <button
          type="button"
          className="btn"
          onClick={(e) => verifyCode(digits, e.currentTarget)}
          disabled={digits.join('').length < CODE_LENGTH}
        >
          <span>Unlock Surprise</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  );
}
