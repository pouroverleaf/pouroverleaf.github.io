import { forwardRef } from 'react';
import disc from '../assets/ascii-disc.txt?raw';

export const DISC_COLS = 60;
export const DISC_FONT = 12;
export const DISC_PX = DISC_COLS * 0.6 * DISC_FONT;

// The artwork is sampled from Logo.png. Include it in the first render at its full grid size.
const grid = disc.trimEnd().split('\n').map(row => row.padEnd(DISC_COLS)).join('\n') + '\n';
const artwork = grid.match(/[@:]+|[%+]+|[·\s]+/g).map((run, i) => {
  const color = /[@:]/.test(run) ? 'r' : /[%+]/.test(run) ? 'l' : 'd';
  return <span key={i} className={color}>{run}</span>;
});

const AsciiDisc = forwardRef(function AsciiDisc({ className = 'disc', fluid = false }, ref) {
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <pre style={fluid ? undefined : { fontSize: DISC_FONT, lineHeight: `${DISC_FONT}px` }}>{artwork}</pre>
    </div>
  );
});

export default AsciiDisc;
