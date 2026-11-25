'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  driftX: number;
  scale: number;
}

const COOKING_EMOJIS = ['🌶️', '🌿', '✨', '🍛', '🧄', '🍲', '🫚', '⭐'];

export default function CookingCursorEffect() {
  const [cursor, setCursor] = useState<{ x: number; y: number; visible: boolean }>({
    x: -200,
    y: -200,
    visible: false,
  });
  const [particles, setParticles] = useState<Particle[]>([]);
  const lastSpawnRef = useRef<number>(0);
  const idRef = useRef<number>(0);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setCursor({ x: e.clientX, y: e.clientY, visible: true });

      const now = Date.now();
      if (now - lastSpawnRef.current > 95) {
        lastSpawnRef.current = now;
        const id = ++idRef.current;
        const emoji = COOKING_EMOJIS[id % COOKING_EMOJIS.length];
        const driftX = (Math.random() - 0.5) * 36;
        const scale = 0.75 + Math.random() * 0.45;

        setParticles((prev) => [...prev.slice(-14), { id, x: e.clientX, y: e.clientY, emoji, driftX, scale }]);

        setTimeout(() => {
          setParticles((prev) => prev.filter((p) => p.id !== id));
        }, 900);
      }
    };

    const handleMouseLeave = () => {
      setCursor((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <>
      <style jsx global>{`
        @keyframes cooking-aroma-float {
          0% {
            opacity: 0.85;
            transform: translate(-50%, -50%) translateY(0px) scale(0.75) rotate(0deg);
          }
          100% {
            opacity: 0;
            transform: translate(-50%, -50%) translateY(-48px) translateX(var(--drift-x, 0px)) scale(1.25) rotate(18deg);
          }
        }
      `}</style>

      <div
        className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
        aria-hidden="true"
      >
        {/* Warm spice & kitchen glow following the cursor */}
        {cursor.visible && (
          <div
            className="absolute w-72 h-72 rounded-full transition-transform duration-150 ease-out"
            style={{
              left: cursor.x,
              top: cursor.y,
              transform: 'translate(-50%, -50%)',
              background:
                'radial-gradient(circle, rgba(245, 158, 11, 0.16) 0%, rgba(234, 88, 12, 0.08) 45%, rgba(255, 255, 255, 0) 72%)',
            }}
          />
        )}

        {/* Rising cooking/spice aroma particles */}
        {particles.map((p) => (
          <span
            key={p.id}
            className="absolute select-none text-base will-change-transform"
            style={
              {
                left: p.x,
                top: p.y,
                fontSize: `${Math.round(16 * p.scale)}px`,
                '--drift-x': `${p.driftX}px`,
                animation: 'cooking-aroma-float 900ms ease-out forwards',
              } as React.CSSProperties
            }
          >
            {p.emoji}
          </span>
        ))}
      </div>
    </>
  );
}
