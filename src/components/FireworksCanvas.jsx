import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';

const COLORS = ['#fff4d4', '#f6dc9c', '#e5b961', '#82aaff', '#f2a7b8'];

// Burst-only canvas: runs requestAnimationFrame ONLY while sparks exist (0% idle CPU/GPU!)
const FireworksCanvas = forwardRef(function FireworksCanvas(_, ref) {
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const rafRef = useRef(null);

  const startLoop = () => {
    if (rafRef.current !== null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const tick = () => {
      const sparks = sparksRef.current;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += 1;
        p.vx *= 0.98;
        p.vy = p.vy * 0.98 + 0.06;
        p.x += p.vx;
        p.y += p.vy;

        if (p.life >= p.max) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = 1 - p.life / p.max;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (sparks.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useImperativeHandle(ref, () => ({
    burst(x, y, count = 42, power = 5.2) {
      const sparks = sparksRef.current;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * power;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          life: 0,
          max: 36 + Math.random() * 34,
          size: 1.4 + Math.random() * 2.2,
          color: COLORS[(Math.random() * COLORS.length) | 0]
        });
      }
      startLoop();
    },
    celebrate() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const shots = [0, 320, 680, 1080, 1520];
      shots.forEach((delay) => {
        setTimeout(() => {
          const x = w * (0.18 + Math.random() * 0.64);
          const y = h * (0.15 + Math.random() * 0.42);
          const sparks = sparksRef.current;
          for (let i = 0; i < 54; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 6.2;
            sparks.push({
              x,
              y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed - 0.9,
              life: 0,
              max: 42 + Math.random() * 36,
              size: 1.5 + Math.random() * 2.4,
              color: COLORS[(Math.random() * COLORS.length) | 0]
            });
          }
          startLoop();
        }, delay);
      });
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} className="fx-canvas" aria-hidden="true" />;
});

export default FireworksCanvas;
