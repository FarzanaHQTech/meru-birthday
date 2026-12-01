import React from 'react';

// Pure GPU-composited (transform + opacity only) glitter, glow & celebration stars on every page — zero lag!
const STARS = [
  { left: '8%', top: '14%', size: 14, delay: '0s', dur: '3.2s', kind: 'gold' },
  { left: '19%', top: '28%', size: 10, delay: '1.1s', dur: '2.8s', kind: 'white' },
  { left: '86%', top: '16%', size: 16, delay: '0.5s', dur: '3.6s', kind: 'gold' },
  { left: '92%', top: '34%', size: 11, delay: '1.7s', dur: '3.0s', kind: 'rose' },
  { left: '12%', top: '68%', size: 15, delay: '0.8s', dur: '3.4s', kind: 'gold' },
  { left: '24%', top: '84%', size: 11, delay: '2.0s', dur: '2.9s', kind: 'white' },
  { left: '78%', top: '74%', size: 16, delay: '0.3s', dur: '3.5s', kind: 'gold' },
  { left: '89%', top: '82%', size: 12, delay: '1.4s', dur: '3.1s', kind: 'sky' },
  { left: '46%', top: '10%', size: 13, delay: '0.9s', dur: '3.3s', kind: 'white' },
  { left: '63%', top: '22%', size: 12, delay: '1.8s', dur: '2.7s', kind: 'gold' },
  { left: '34%', top: '18%', size: 10, delay: '2.3s', dur: '3.2s', kind: 'sky' },
  { left: '72%', top: '48%', size: 13, delay: '0.6s', dur: '3.4s', kind: 'rose' }
];

const GLITTER = [
  { left: '6%', size: 4, delay: '0s', dur: '9s', color: '#fff3cc' },
  { left: '15%', size: 3, delay: '2.2s', dur: '11s', color: '#f5da99' },
  { left: '25%', size: 5, delay: '4.1s', dur: '10s', color: '#f2a7b8' },
  { left: '36%', size: 3, delay: '1.3s', dur: '12s', color: '#fff3cc' },
  { left: '48%', size: 4, delay: '3.4s', dur: '9.5s', color: '#82aaff' },
  { left: '58%', size: 5, delay: '0.7s', dur: '11.5s', color: '#f5da99' },
  { left: '68%', size: 3, delay: '2.8s', dur: '10.5s', color: '#fff3cc' },
  { left: '79%', size: 4, delay: '4.8s', dur: '9.2s', color: '#f2a7b8' },
  { left: '88%', size: 5, delay: '1.6s', dur: '11s', color: '#f5da99' },
  { left: '94%', size: 3, delay: '3.9s', dur: '10s', color: '#82aaff' }
];

export default function CelebrationBackdrop() {
  return (
    <div className="celebration-layer" aria-hidden="true">
      {/* Soft ambient celebration glow orbs */}
      <span className="glow-orb orb-1" />
      <span className="glow-orb orb-2" />
      <span className="glow-orb orb-3" />

      {/* Animated 4-point celebration stars */}
      {STARS.map((s, idx) => (
        <span
          key={`star-${idx}`}
          className={`cel-star cel-star-${s.kind}`}
          style={{
            left: s.left,
            top: s.top,
            fontSize: `${s.size}px`,
            animationDelay: s.delay,
            animationDuration: s.dur
          }}
        >
          ✦
        </span>
      ))}

      {/* Rising golden & pastel glitter particles */}
      {GLITTER.map((g, idx) => (
        <span
          key={`glit-${idx}`}
          className="glitter-dot"
          style={{
            left: g.left,
            width: `${g.size}px`,
            height: `${g.size}px`,
            backgroundColor: g.color,
            animationDelay: g.delay,
            animationDuration: g.dur
          }}
        />
      ))}
    </div>
  );
}
