import { useLayoutEffect, useRef, useState } from 'react';
import { LOG_WHEEL, NARROW } from '../lib/layout';

const HALF = 5; // maximum number of cards on each side of the selected log
const SLOTS = Array.from({ length: HALF * 2 + 1 }, (_, i) => i - HALF);
const STEP = Math.PI / 13;
const clamp01 = (n) => Math.max(0, Math.min(1, n));

export default function Roundtable({ logs, logIndex, onSelectLog }) {
  const n = logs.length;
  const [wheelPosition, setWheelPosition] = useState(logIndex);
  const current = useRef(logIndex);

  useLayoutEffect(() => {
    if (current.current === logIndex) return;
    const duration = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--item-time'));
    // Whole laps have the same layout. Only animate the remaining distance on a large jump.
    const distance = n ? (logIndex - current.current) % n : 0;
    if (!distance || !duration || innerWidth <= NARROW) {
      current.current = logIndex;
      setWheelPosition(logIndex);
      return;
    }
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const t = clamp01((now - start) / duration);
      current.current = logIndex - distance * (1 - t) ** 3;
      setWheelPosition(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [logIndex, n]);

  return (
    <div className="cards">
      {SLOTS.map((slot) => {
        if (!n || Math.abs(slot) > Math.ceil(n / 2)) return null;
        const position = Math.round(wheelPosition) + slot;
        const log = logs[((position % n) + n) % n];
        const offset = position - wheelPosition;
        const angle = offset * STEP;
        const radius = 100 * LOG_WHEEL.radius;
        const opacity = clamp01(n / 2 + 0.5 - Math.abs(offset)) * clamp01(1 - (Math.abs(angle) - 1) / 0.22);
        return (
          <button
            key={position}
            type="button"
            inert={opacity < 0.3}
            className={`log-card box${position === logIndex ? ' is-selected' : ''}`}
            style={{
              left: `${100 * LOG_WHEEL.cx}vw`,
              top: `${100 * LOG_WHEEL.cy}vh`,
              transform: `translate(-50%, -50%) translate3d(${radius * Math.cos(angle)}vh, ${radius * Math.sin(angle)}vh, 0)`,
              transition: 'box-shadow 0.3s',
              opacity,
              zIndex: 10 - Math.abs(slot),
            }}
            onClick={() => onSelectLog(position)}
          >
            <span className="meta"><b>No.{log.n}</b> {log.dotted}</span>
            <span className="title">{log.title}</span>
          </button>
        );
      })}
    </div>
  );
}
