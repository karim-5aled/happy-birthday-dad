// pixel-house.jsx
// 3D rotating cube of the house. 5 faces:
//   1 Front (9am) — classic sash window
//   2 Right gable (11am) — porthole/round
//   3 Back (1pm) — wiggly/wavy window
//   4 Left gable (3pm) — tall pointed arch
//   5 Roof from above (5pm) — diamond skylight
// All SVGs use crispEdges + integer coords for pixel-art feel.

const { useState, useEffect, useMemo } = React;

// ── Hour formatting ────────────────────────────────────────────────────────
const fmtHour12 = (h) => {
  const period = h >= 12 ? 'pm' : 'am';
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}${period}`;
};
const fmtCountdownPx = (ms) => {
  if (ms <= 0) return 'soon';
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2,'0')}m`;
  const s = sec % 60;
  if (m > 0) return `${m}m ${String(s).padStart(2,'0')}s`;
  return `${s}s`;
};

// ── Window meta ────────────────────────────────────────────────────────────
// id matches face index (1..5). hour is 9, 11, 13, 15, 17 (BST).
const WIN = [
  { id: 1, hour: 9,  side: 'front', style: 'sash'    },
  { id: 2, hour: 11, side: 'right', style: 'porthole'},
  { id: 3, hour: 13, side: 'back',  style: 'wiggly'  },
  { id: 4, hour: 15, side: 'left',  style: 'arched'  },
  { id: 5, hour: 17, side: 'roof',  style: 'diamond' },
];

// ── Shared defs (gradients/patterns) — duplicated inside each face SVG ────
function FaceDefs({ id }) {
  return (
    <defs>
      <radialGradient id={`glow-${id}`} cx="50%" cy="50%" r="65%">
        <stop offset="0%"   stopColor="#fff1c4" />
        <stop offset="55%"  stopColor="#ffd07a" />
        <stop offset="100%" stopColor="#f6a64a" />
      </radialGradient>
      <pattern id={`pebble-${id}`} patternUnits="userSpaceOnUse" width="8" height="8">
        <rect width="8" height="8" fill="var(--wall)"/>
        <rect x="1" y="2" width="1" height="1" fill="var(--wall-shade)"/>
        <rect x="5" y="1" width="1" height="1" fill="var(--wall-deep)" opacity=".55"/>
        <rect x="3" y="5" width="1" height="1" fill="var(--wall-shade)"/>
        <rect x="6" y="6" width="1" height="1" fill="var(--wall-deep)" opacity=".5"/>
        <rect x="2" y="7" width="1" height="1" fill="var(--wall-hilite)"/>
        <rect x="7" y="3" width="1" height="1" fill="var(--wall-shade)" opacity=".7"/>
        <rect x="4" y="0" width="1" height="1" fill="var(--wall-hilite)" opacity=".7"/>
      </pattern>
      <pattern id={`tiles-${id}`} patternUnits="userSpaceOnUse" width="6" height="3">
        <rect width="6" height="3" fill="var(--roof)"/>
        <rect x="0" y="2" width="6" height="1" fill="var(--roof-shade)"/>
        <rect x="0" y="0" width="6" height="1" fill="var(--roof-hilite)" opacity=".4"/>
        <rect x="3" y="0" width="1" height="3" fill="var(--roof-shade)" opacity=".4"/>
      </pattern>
      <pattern id={`sky-${id}`} patternUnits="userSpaceOnUse" width="80" height="80">
        <rect width="80" height="80" fill="var(--sky-mid)"/>
        <rect width="80" height="22" fill="var(--sky-top)"/>
      </pattern>
    </defs>
  );
}

// ── Reusable window pieces ─────────────────────────────────────────────────

// Sash-style classic window with chunky white frame, 2x2 panes, simple shutter
function SashWindow({ x: xP, y: yP, w: wP, h: hP, hour, msLeft, id }) {
  const x = +xP, y = +yP, w = +wP, h = +hP;
  const fW = 2; // frame thickness
  return (
    <g className="win-clickable" transform={`translate(${x} ${y})`}>
      {/* flickering aura ring — only visible when unlocked but not opened */}
      <rect className="win-aura"
            x={-3} y={-3} width={w+6} height={h+6}
            fill="none" stroke="#ffd874" strokeWidth="1.4"/>
      {/* glow underneath */}
      <rect className="win-glow" x="0" y="0" width={w} height={h} fill={`url(#glow-${id})`}/>
      {/* dark interior glass when no glow */}
      <rect className="win-glass" x={fW} y={fW} width={w-2*fW} height={h-2*fW} fill="var(--glass-dark)"/>
      {/* mullions visible when opened */}
      <g className="win-interior" stroke="var(--frame)" strokeWidth="1">
        <line x1={w/2} y1={fW} x2={w/2} y2={h-fW}/>
        <line x1={fW} y1={h/2} x2={w-fW} y2={h/2}/>
      </g>
      {/* frame */}
      <rect x="0" y="0" width={w} height={fW} fill="var(--frame)"/>
      <rect x="0" y={h-fW} width={w} height={fW} fill="var(--frame)"/>
      <rect x="0" y="0" width={fW} height={h} fill="var(--frame)"/>
      <rect x={w-fW} y="0" width={fW} height={h} fill="var(--frame)"/>
      {/* sill */}
      <rect x={-1} y={h} width={w+2} height="2" fill="var(--frame-shade)"/>
      <rect x={-2} y={h+2} width={w+4} height="1" fill="var(--frame-shade)"/>

      {/* shutter / "drawn blind" — covers full window when closed */}
      <g className="win-shutter">
        <rect x={fW} y={fW} width={w-2*fW} height={h-2*fW} fill="var(--door)"/>
        {Array.from({length: Math.floor(h/3)-1}).map((_,i)=>(
          <rect key={i} x={fW} y={fW + (i+1)*3 - 1} width={w-2*fW} height="1" fill="var(--door-hilite)" opacity=".5"/>
        ))}
        <rect className="win-countdown-bg" x={fW+1} y={h/2-3} width={w-2*fW-2} height="6" fill="rgba(0,0,0,.55)"/>
        <text className="win-countdown" x={w/2} y={h/2-.5} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="3.4" fontWeight="700">
          {fmtHour12(hour)}
        </text>
        <text className="win-countdown" x={w/2} y={h/2+3} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="2.6">
          {fmtCountdownPx(msLeft)}
        </text>
      </g>
    </g>
  );
}

// Round porthole window (pixel circle approx via stacked rects)
function PortholeWindow({ cx: cxP, cy: cyP, r: rP, hour, msLeft, id }) {
  const cx = +cxP, cy = +cyP, r = +rP;
  // Build a pixel-art circle by listing per-row x-extents.
  // For r=8 (so diameter 16): symmetric rows.
  const rows = useMemo(() => {
    const out = [];
    for (let dy = -r; dy <= r; dy++) {
      const dxF = Math.floor(Math.sqrt(Math.max(0, r*r - dy*dy)));
      out.push({ y: cy + dy, x1: cx - dxF, x2: cx + dxF });
    }
    return out;
  }, [cx, cy, r]);
  const ring = useMemo(() => {
    const out = [];
    for (let dy = -r-1; dy <= r+1; dy++) {
      const outer = Math.floor(Math.sqrt(Math.max(0, (r+1)*(r+1) - dy*dy)));
      const inner = Math.floor(Math.sqrt(Math.max(0, r*r - dy*dy)));
      out.push({ y: cy + dy, outer, inner });
    }
    return out;
  }, [cx, cy, r]);
  return (
    <g className="win-clickable">
      {/* flickering aura ring */}
      <circle className="win-aura" cx={cx} cy={cy} r={r+3}
              fill="none" stroke="#ffd874" strokeWidth="1.4"/>
      {/* glow */}
      {rows.map((row, i) => (
        <rect key={`g${i}`} className="win-glow"
              x={row.x1} y={row.y} width={row.x2 - row.x1 + 1} height="1"
              fill={`url(#glow-${id})`}/>
      ))}
      {/* glass dark base */}
      {rows.map((row, i) => (
        <rect key={`b${i}`} className="win-glass"
              x={row.x1} y={row.y} width={row.x2 - row.x1 + 1} height="1"
              fill="var(--glass-dark)"/>
      ))}
      {/* iron lattice cross-bars inside (visible when open) */}
      <g className="win-interior" stroke="var(--iron)" strokeWidth=".8">
        <line x1={cx - r} y1={cy} x2={cx + r} y2={cy}/>
        <line x1={cx} y1={cy - r} x2={cx} y2={cy + r}/>
      </g>
      {/* outer frame ring */}
      {ring.map((row, i) => {
        const segs = [];
        if (row.outer > row.inner) {
          segs.push(<rect key={`L${i}`} x={cx - row.outer} y={row.y} width={row.outer - row.inner} height="1" fill="var(--frame)"/>);
          segs.push(<rect key={`R${i}`} x={cx + row.inner + 1} y={row.y} width={row.outer - row.inner} height="1" fill="var(--frame)"/>);
        } else if (row.outer > 0 && row.inner === 0) {
          segs.push(<rect key={`F${i}`} x={cx - row.outer} y={row.y} width={2*row.outer + 1} height="1" fill="var(--frame)"/>);
        }
        return <g key={i}>{segs}</g>;
      })}

      {/* shutter — a dark cover */}
      <g className="win-shutter">
        {rows.map((row, i) => (
          <rect key={i} x={row.x1+1} y={row.y} width={row.x2 - row.x1 - 1} height="1" fill="var(--door)"/>
        ))}
        <rect x={cx-r+1} y={cy-3} width={2*r-1} height="6" fill="rgba(0,0,0,.55)"/>
        <text className="win-countdown" x={cx} y={cy-.5} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="3.4" fontWeight="700">
          {fmtHour12(hour)}
        </text>
        <text className="win-countdown" x={cx} y={cy+3} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="2.6">
          {fmtCountdownPx(msLeft)}
        </text>
      </g>
    </g>
  );
}

// Wiggly window: rectangular but with a zig-zag pixel border
function WigglyWindow({ x: xP, y: yP, w: wP, h: hP, hour, msLeft, id }) {
  const x = +xP, y = +yP, w = +wP, h = +hP;
  // The "wiggle" is built by drawing the frame as small rectangles offset in/out.
  const bumps = 5;
  const step = Math.floor(w / bumps);
  return (
    <g className="win-clickable" transform={`translate(${x} ${y})`}>
      {/* flickering aura ring */}
      <rect className="win-aura"
            x={-4} y={-4} width={w+8} height={h+8}
            fill="none" stroke="#ffd874" strokeWidth="1.4"
            rx="2"/>
      {/* glow + glass behind */}
      <rect className="win-glow" x="2" y="2" width={w-4} height={h-4} fill={`url(#glow-${id})`}/>
      <rect className="win-glass" x="2" y="2" width={w-4} height={h-4} fill="var(--glass-dark)"/>
      {/* horizontal mullion */}
      <g className="win-interior" stroke="var(--frame)" strokeWidth="1">
        <line x1="2" y1={h/2} x2={w-2} y2={h/2}/>
      </g>

      {/* WIGGLY top edge */}
      {Array.from({length: bumps}).map((_,i)=>{
        const dy = i%2===0 ? 0 : -2;
        return <rect key={`t${i}`} x={i*step} y={dy} width={step} height={2 - dy} fill="var(--frame)"/>;
      })}
      {/* WIGGLY bottom edge */}
      {Array.from({length: bumps}).map((_,i)=>{
        const dy = i%2===0 ? 0 : 2;
        return <rect key={`b${i}`} x={i*step} y={h-2} width={step} height={2 + dy} fill="var(--frame)"/>;
      })}
      {/* WIGGLY left edge */}
      {Array.from({length: bumps}).map((_,i)=>{
        const dx = i%2===0 ? 0 : -2;
        const sh = Math.floor(h / bumps);
        return <rect key={`l${i}`} x={dx} y={i*sh} width={2 - dx} height={sh} fill="var(--frame)"/>;
      })}
      {/* WIGGLY right edge */}
      {Array.from({length: bumps}).map((_,i)=>{
        const dx = i%2===0 ? 0 : 2;
        const sh = Math.floor(h / bumps);
        return <rect key={`r${i}`} x={w-2} y={i*sh} width={2 + dx} height={sh} fill="var(--frame)"/>;
      })}
      {/* outer outline of wiggle in shade */}
      <rect x="0" y="0" width={w} height="1" fill="var(--frame-shade)" opacity=".3"/>

      {/* shutter */}
      <g className="win-shutter">
        <rect x="2" y="2" width={w-4} height={h-4} fill="var(--door)"/>
        <rect x="3" y={h/2-3} width={w-6} height="6" fill="rgba(0,0,0,.55)"/>
        <text className="win-countdown" x={w/2} y={h/2-.5} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="3.4" fontWeight="700">
          {fmtHour12(hour)}
        </text>
        <text className="win-countdown" x={w/2} y={h/2+3} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="2.6">
          {fmtCountdownPx(msLeft)}
        </text>
      </g>
    </g>
  );
}

// Tall arched gothic window
function ArchedWindow({ x: xP, y: yP, w: wP, h: hP, hour, msLeft, id }) {
  const x = +xP, y = +yP, w = +wP, h = +hP;
  // The top half is a pointed arch built from stacked rects.
  const archH = Math.floor(h * 0.4);  // height of arched portion
  const bodyH = h - archH;
  const cx = w / 2;

  // build arch rows: for row i from 0 (top) to archH-1, width grows from 2 to w
  const rows = useMemo(() => {
    const arr = [];
    for (let i = 0; i < archH; i++) {
      const t = i / archH;          // 0 at top, 1 at base of arch
      // pointed: width ~ sqrt(t) * w to give pointed shape
      const wHere = Math.max(2, Math.round(Math.pow(t, 0.7) * w));
      arr.push({ y: i, x1: Math.floor(cx - wHere/2), w: wHere });
    }
    return arr;
  }, [archH, w, cx]);

  return (
    <g className="win-clickable" transform={`translate(${x} ${y})`}>
      {/* flickering aura ring — arched outline */}
      <path className="win-aura"
            d={`M ${-3} ${h-1}
                L ${-3} ${archH}
                Q ${-3} ${-3} ${cx} ${-3}
                Q ${w+3} ${-3} ${w+3} ${archH}
                L ${w+3} ${h-1} Z`}
            fill="none" stroke="#ffd874" strokeWidth="1.4"/>
      {/* glass+glow body (rectangular lower) */}
      <rect className="win-glow" x="2" y={archH} width={w-4} height={bodyH-2} fill={`url(#glow-${id})`}/>
      <rect className="win-glass" x="2" y={archH} width={w-4} height={bodyH-2} fill="var(--glass-dark)"/>
      {/* glass+glow body (arched top) */}
      {rows.map((r,i)=>(
        <g key={`g${i}`}>
          <rect className="win-glow"  x={r.x1+1} y={r.y} width={r.w-2} height="1" fill={`url(#glow-${id})`}/>
          <rect className="win-glass" x={r.x1+1} y={r.y} width={r.w-2} height="1" fill="var(--glass-dark)"/>
        </g>
      ))}
      {/* tracery: vertical mullion + center quatrefoil hint */}
      <g className="win-interior" stroke="var(--frame)" strokeWidth="1">
        <line x1={cx} y1={archH/2} x2={cx} y2={h-2}/>
        <line x1="2" y1={archH + bodyH/2} x2={w-2} y2={archH + bodyH/2}/>
        <circle cx={cx} cy={archH-1} r="1.5" fill="none"/>
      </g>
      {/* frame: arch outline */}
      {rows.map((r,i) => (
        <g key={`f${i}`}>
          <rect x={r.x1} y={r.y} width="1" height="1" fill="var(--frame)"/>
          <rect x={r.x1 + r.w - 1} y={r.y} width="1" height="1" fill="var(--frame)"/>
        </g>
      ))}
      <rect x="0" y={archH} width="2" height={bodyH-2} fill="var(--frame)"/>
      <rect x={w-2} y={archH} width="2" height={bodyH-2} fill="var(--frame)"/>
      <rect x="0" y={h-2} width={w} height="2" fill="var(--frame)"/>
      {/* sill */}
      <rect x={-1} y={h} width={w+2} height="2" fill="var(--frame-shade)"/>

      {/* shutter */}
      <g className="win-shutter">
        <rect x="2" y={archH} width={w-4} height={bodyH-2} fill="var(--door)"/>
        {rows.map((r,i) => (
          <rect key={i} x={r.x1+1} y={r.y} width={r.w-2} height="1" fill="var(--door)"/>
        ))}
        <rect x="3" y={h/2-3} width={w-6} height="6" fill="rgba(0,0,0,.55)"/>
        <text className="win-countdown" x={cx} y={h/2-.5} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="3.4" fontWeight="700">
          {fmtHour12(hour)}
        </text>
        <text className="win-countdown" x={cx} y={h/2+3} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="2.6">
          {fmtCountdownPx(msLeft)}
        </text>
      </g>
    </g>
  );
}

// Diamond/star skylight in the roof
function DiamondWindow({ cx: cxP, cy: cyP, r: rP, hour, msLeft, id }) {
  const cx = +cxP, cy = +cyP, r = +rP;
  // rows describing a diamond (rhombus) shape pixel-by-pixel
  const rows = useMemo(() => {
    const arr = [];
    for (let dy = -r; dy <= r; dy++) {
      const w = r - Math.abs(dy);
      arr.push({ y: cy + dy, x1: cx - w, w: 2*w + 1 });
    }
    return arr;
  }, [cx, cy, r]);
  return (
    <g className="win-clickable">
      {/* flickering aura ring — diamond outline */}
      <polygon className="win-aura"
               points={`${cx},${cy-r-3} ${cx+r+3},${cy} ${cx},${cy+r+3} ${cx-r-3},${cy}`}
               fill="none" stroke="#ffd874" strokeWidth="1.4"/>
      {rows.map((row,i)=>(
        <g key={i}>
          <rect className="win-glow"  x={row.x1} y={row.y} width={row.w} height="1" fill={`url(#glow-${id})`}/>
          <rect className="win-glass" x={row.x1} y={row.y} width={row.w} height="1" fill="var(--glass-dark)"/>
        </g>
      ))}
      {/* diamond frame outline (border pixels) */}
      {rows.map((row,i)=>(
        <g key={`f${i}`}>
          <rect x={row.x1-1} y={row.y} width="1" height="1" fill="var(--frame)"/>
          <rect x={row.x1+row.w} y={row.y} width="1" height="1" fill="var(--frame)"/>
        </g>
      ))}
      <rect x={cx-1} y={cy-r-1} width="2" height="1" fill="var(--frame)"/>
      <rect x={cx-1} y={cy+r+1} width="2" height="1" fill="var(--frame)"/>
      {/* X-cross mullion (shown when open) */}
      <g className="win-interior" stroke="var(--frame)" strokeWidth=".8">
        <line x1={cx - r} y1={cy} x2={cx + r} y2={cy}/>
        <line x1={cx} y1={cy - r} x2={cx} y2={cy + r}/>
      </g>

      {/* shutter — covers diamond */}
      <g className="win-shutter">
        {rows.map((row,i)=>(
          <rect key={i} x={row.x1} y={row.y} width={row.w} height="1" fill="var(--door)"/>
        ))}
        <rect x={cx-r+1} y={cy-2} width={2*r-1} height="5" fill="rgba(0,0,0,.55)"/>
        <text className="win-countdown" x={cx} y={cy-.2} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="2.8" fontWeight="700">
          {fmtHour12(hour)}
        </text>
        <text className="win-countdown" x={cx} y={cy+2.6} textAnchor="middle"
              fontFamily="Silkscreen, monospace" fontSize="2.2">
          {fmtCountdownPx(msLeft)}
        </text>
      </g>
    </g>
  );
}

// ── A small "regular" decorative window (no interactivity) ─────────────────
function DecorWindow({ x: xP, y: yP, w: wP, h: hP, lit=false }) {
  const x = +xP, y = +yP, w = +wP, h = +hP;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={w} height={h} fill="var(--frame)"/>
      <rect x="1" y="1" width={w-2} height={h-2} fill={lit ? "var(--glow)" : "var(--glass-dark)"}/>
      <line x1={w/2} y1="1" x2={w/2} y2={h-1} stroke="var(--frame)" strokeWidth=".6"/>
      <line x1="1" y1={h/2} x2={w-1} y2={h/2} stroke="var(--frame)" strokeWidth=".6"/>
      <rect x={-1} y={h} width={w+2} height="1" fill="var(--frame-shade)"/>
    </g>
  );
}

// ── FRONT FACE ─────────────────────────────────────────────────────────────
function FrontFace({ winState, onOpen, msLeft, hour, onFaceClick }) {
  return (
    <div className="face front" data-unlocked={winState.unlocked?1:0} data-opened={winState.opened?1:0} data-blocked={winState.blocked?1:0}
         onClick={onFaceClick}>
      <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet">
        <FaceDefs id="1"/>
        {/* sky */}
        <rect x="0" y="0" width="80" height="80" fill="var(--sky-mid)"/>
        <rect x="0" y="0" width="80" height="22" fill="var(--sky-top)"/>
        {/* roof gable — flat eave with subtle pitch */}
        <polygon points="6,20 40,4 74,20" fill={`url(#tiles-1)`}/>
        <polygon points="6,20 40,4 74,20" fill="none" stroke="var(--roof-shade)" strokeWidth="1"/>
        {/* chimney behind */}
        <rect x="58" y="6" width="6" height="14" fill="var(--door)"/>
        <rect x="57" y="6"  width="8" height="2" fill="var(--roof-shade)"/>
        {/* eave fascia */}
        <rect x="4" y="20" width="72" height="2" fill="var(--frame)"/>
        <rect x="4" y="22" width="72" height="1" fill="var(--frame-shade)"/>
        {/* wall (pebbledash) */}
        <rect x="4" y="23" width="72" height="51" fill={`url(#pebble-1)`}/>
        {/* foundation */}
        <rect x="2" y="74" width="76" height="4" fill="var(--kerb)"/>
        <rect x="2" y="73" width="76" height="1" fill="var(--pave-shade)"/>
        {/* drainpipe right side */}
        <rect x="71" y="23" width="2" height="49" fill="var(--door-hilite)"/>
        <rect x="70" y="22" width="4" height="2" fill="var(--door-hilite)"/>
        {/* satellite dish (from the photo!) */}
        <g transform="translate(8 30)">
          <rect x="0" y="0" width="6" height="4" fill="var(--frame-shade)"/>
          <rect x="1" y="1" width="4" height="2" fill="var(--door)"/>
          <rect x="2" y="4" width="2" height="3" fill="var(--door-hilite)"/>
        </g>

        {/* ── Upper-floor row ──────────────────────────────── */}
        {/* SPECIAL: sash unlock window — left side, matches the actual house */}
        <g transform="translate(0 0)">
          <SashWindow x="10" y="28" w="20" h="14" hour={hour} msLeft={msLeft} id="1"/>
        </g>
        {/* decorative right-side upper window */}
        <DecorWindow x="50" y="28" w="20" h="14"/>

        {/* ── Ground floor row ─────────────────────────────── */}
        {/* decorative left window */}
        <DecorWindow x="10" y="54" w="14" h="14"/>
        {/* door */}
        <g transform="translate(33 50)">
          <rect x="-1" y="-1" width="16" height="24" fill="var(--frame)"/>
          <rect x="0" y="0" width="14" height="22" fill="var(--door)"/>
          {/* door panels */}
          <rect x="2" y="2" width="4" height="8" fill="none" stroke="var(--door-hilite)" strokeWidth=".6"/>
          <rect x="8" y="2" width="4" height="8" fill="none" stroke="var(--door-hilite)" strokeWidth=".6"/>
          <rect x="2" y="12" width="10" height="6" fill="none" stroke="var(--door-hilite)" strokeWidth=".6"/>
          {/* knob */}
          <rect x="11" y="11" width="1" height="1" fill="#ffd874"/>
          {/* "10" plaque */}
          <rect x="4" y="-4" width="6" height="3" fill="var(--frame)" stroke="var(--door)" strokeWidth=".4"/>
          <text x="7" y="-1.6" textAnchor="middle" fontFamily="Press Start 2P, monospace" fontSize="1.9" fill="var(--door)">10</text>
        </g>
        {/* doorstep */}
        <rect x="31" y="72" width="20" height="2" fill="var(--pave)"/>
        {/* decorative right window */}
        <DecorWindow x="56" y="54" w="14" h="14"/>
      </svg>
    </div>
  );
}

// ── RIGHT FACE (gable end) ────────────────────────────────────────────────
function RightFace({ winState, onOpen, msLeft, hour, onFaceClick }) {
  return (
    <div className="face right" data-unlocked={winState.unlocked?1:0} data-opened={winState.opened?1:0} data-blocked={winState.blocked?1:0}
         onClick={onFaceClick}>
      <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet">
        <FaceDefs id="2"/>
        <rect x="0" y="0" width="80" height="80" fill="var(--sky-mid)"/>
        <rect x="0" y="0" width="80" height="22" fill="var(--sky-top)"/>

        {/* tall gable triangle covering upper 2/3 of face */}
        <polygon points="4,46 40,4 76,46" fill={`url(#pebble-2)`}/>
        {/* roof barge (the slanted strips above the triangle, capping the gable) */}
        <polygon points="4,46 40,4 76,46 76,49 40,7 4,49"
                 fill="var(--roof)"/>
        <polygon points="2,49 40,4 78,49 76,49 40,7 4,49 4,46"
                 fill="none" stroke="var(--roof-shade)" strokeWidth="1"/>
        {/* gutters on each side */}
        <line x1="6" y1="46" x2="74" y2="46" stroke="var(--frame)" strokeWidth="1.2"/>

        {/* wall lower */}
        <rect x="4" y="46" width="72" height="28" fill={`url(#pebble-2)`}/>
        <rect x="2" y="74" width="76" height="4" fill="var(--kerb)"/>

        {/* SPECIAL: porthole window in gable triangle */}
        <PortholeWindow cx="40" cy="28" r="9" hour={hour} msLeft={msLeft} id="2"/>

        {/* decorative small window in lower wall */}
        <DecorWindow x="58" y="55" w="12" h="12"/>
        <DecorWindow x="10" y="55" w="12" h="12"/>

        {/* downspout */}
        <rect x="6" y="46" width="2" height="28" fill="var(--door-hilite)"/>
        <rect x="5" y="73" width="4" height="2" fill="var(--door-hilite)"/>
      </svg>
    </div>
  );
}

// ── BACK FACE ──────────────────────────────────────────────────────────────
function BackFace({ winState, onOpen, msLeft, hour, onFaceClick }) {
  return (
    <div className="face back" data-unlocked={winState.unlocked?1:0} data-opened={winState.opened?1:0} data-blocked={winState.blocked?1:0}
         onClick={onFaceClick}>
      <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet">
        <FaceDefs id="3"/>
        <rect x="0" y="0" width="80" height="80" fill="var(--sky-mid)"/>
        <rect x="0" y="0" width="80" height="22" fill="var(--sky-top)"/>
        <polygon points="6,20 40,4 74,20" fill={`url(#tiles-3)`}/>
        <polygon points="6,20 40,4 74,20" fill="none" stroke="var(--roof-shade)" strokeWidth="1"/>
        {/* chimney (other side) */}
        <rect x="16" y="6" width="6" height="14" fill="var(--door)"/>
        <rect x="15" y="6"  width="8" height="2" fill="var(--roof-shade)"/>
        {/* eave */}
        <rect x="4" y="20" width="72" height="2" fill="var(--frame)"/>
        <rect x="4" y="22" width="72" height="1" fill="var(--frame-shade)"/>
        <rect x="4" y="23" width="72" height="51" fill={`url(#pebble-3)`}/>
        <rect x="2" y="74" width="76" height="4" fill="var(--kerb)"/>

        {/* SPECIAL: wiggly window centered */}
        <WigglyWindow x="28" y="34" w="24" h="22" hour={hour} msLeft={msLeft} id="3"/>

        {/* decorative windows */}
        <DecorWindow x="8"  y="32" w="12" h="14"/>
        <DecorWindow x="60" y="32" w="12" h="14"/>
        <DecorWindow x="8"  y="58" w="14" h="12"/>
        <DecorWindow x="58" y="58" w="14" h="12"/>

        {/* back door */}
        <g transform="translate(35 58)">
          <rect x="-1" y="-1" width="12" height="14" fill="var(--frame)"/>
          <rect x="0" y="0" width="10" height="13" fill="var(--door)"/>
          <rect x="8" y="6" width="1" height="1" fill="#ffd874"/>
        </g>
      </svg>
    </div>
  );
}

// ── LEFT FACE (gable end other side) ──────────────────────────────────────
function LeftFace({ winState, onOpen, msLeft, hour, onFaceClick }) {
  return (
    <div className="face left" data-unlocked={winState.unlocked?1:0} data-opened={winState.opened?1:0} data-blocked={winState.blocked?1:0}
         onClick={onFaceClick}>
      <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet">
        <FaceDefs id="4"/>
        <rect x="0" y="0" width="80" height="80" fill="var(--sky-mid)"/>
        <rect x="0" y="0" width="80" height="22" fill="var(--sky-top)"/>

        <polygon points="4,46 40,4 76,46" fill={`url(#pebble-4)`}/>
        <polygon points="4,46 40,4 76,46 76,49 40,7 4,49"
                 fill="var(--roof)"/>
        <polygon points="2,49 40,4 78,49 76,49 40,7 4,49 4,46"
                 fill="none" stroke="var(--roof-shade)" strokeWidth="1"/>
        <line x1="6" y1="46" x2="74" y2="46" stroke="var(--frame)" strokeWidth="1.2"/>

        <rect x="4" y="46" width="72" height="28" fill={`url(#pebble-4)`}/>
        <rect x="2" y="74" width="76" height="4" fill="var(--kerb)"/>

        {/* SPECIAL: tall arched gothic window — fits in the gable */}
        <ArchedWindow x="32" y="10" w="16" h="34" hour={hour} msLeft={msLeft} id="4"/>

        {/* decorative low window */}
        <DecorWindow x="14" y="52" w="14" h="14"/>
        <DecorWindow x="52" y="52" w="14" h="14"/>

        {/* dovecote / cat-flap detail */}
        <g transform="translate(38 64)">
          <rect x="-3" y="0" width="6" height="6" fill="var(--door)"/>
          <rect x="-2" y="1" width="4" height="4" fill="var(--door-hilite)"/>
        </g>
        <rect x="6" y="46" width="2" height="28" fill="var(--door-hilite)"/>
      </svg>
    </div>
  );
}

// ── ROOF FACE (top-down) ──────────────────────────────────────────────────
function RoofFace({ winState, onOpen, msLeft, hour, onFaceClick }) {
  return (
    <div className="face roof" data-unlocked={winState.unlocked?1:0} data-opened={winState.opened?1:0} data-blocked={winState.blocked?1:0}
         onClick={onFaceClick}>
      <svg viewBox="0 0 80 80" preserveAspectRatio="xMidYMid meet">
        <FaceDefs id="5"/>
        {/* base — tile field */}
        <rect x="0" y="0" width="80" height="80" fill={`url(#tiles-5)`}/>
        {/* ridge line (center horizontal — peak of the roof seen from above) */}
        <rect x="0" y="39" width="80" height="2" fill="var(--roof-shade)"/>
        <rect x="0" y="38" width="80" height="1" fill="var(--roof-hilite)" opacity=".5"/>
        {/* gable peaks at left and right sides */}
        <rect x="0" y="38" width="2" height="4" fill="var(--roof-shade)"/>
        <rect x="78" y="38" width="2" height="4" fill="var(--roof-shade)"/>
        {/* gutters around edge */}
        <rect x="0" y="0"  width="80" height="2" fill="var(--frame)"/>
        <rect x="0" y="78" width="80" height="2" fill="var(--frame)"/>
        <rect x="0" y="0"  width="2"  height="80" fill="var(--frame)"/>
        <rect x="78" y="0" width="2"  height="80" fill="var(--frame)"/>

        {/* chimneys (two, one per end on the ridge) */}
        <rect x="14" y="33" width="6" height="14" fill="var(--door)"/>
        <rect x="13" y="32" width="8" height="2"  fill="var(--roof-shade)"/>
        <rect x="13" y="46" width="8" height="2"  fill="var(--roof-shade)"/>
        <rect x="58" y="33" width="6" height="14" fill="var(--door)"/>
        <rect x="57" y="32" width="8" height="2"  fill="var(--roof-shade)"/>
        <rect x="57" y="46" width="8" height="2"  fill="var(--roof-shade)"/>

        {/* SPECIAL: diamond skylight in center of roof */}
        <DiamondWindow cx="40" cy="40" r="10" hour={hour} msLeft={msLeft} id="5"/>

        {/* mossy patches on the tiles (nice detail) */}
        <rect x="6" y="6" width="3" height="2" fill="#6a8a48" opacity=".55"/>
        <rect x="68" y="10" width="2" height="3" fill="#6a8a48" opacity=".55"/>
        <rect x="30" y="68" width="4" height="2" fill="#6a8a48" opacity=".55"/>
      </svg>
    </div>
  );
}

// ── Click handler delegation: applied directly to each .face div
// (no wrapper, so .cube's preserve-3d chain stays intact)
function makeFaceClickHandler(winState, onOpen, onBlocked) {
  return (e) => {
    if (!winState?.unlocked) return;
    let el = e.target;
    while (el && el !== e.currentTarget) {
      if (el.classList && el.classList.contains('win-clickable')) {
        if (winState.blocked) {
          onBlocked && onBlocked();
        } else {
          onOpen();
        }
        return;
      }
      el = el.parentNode;
    }
  };
}

// ── House component — flat crossfade between 5 face slides ─────────────────
function House({ view, windowStates, onOpenWindow, onBlockedWindow, countdowns, hoursById }) {
  return (
    <div className="scene3d">
      <div className="cube-wrap">
        <div className={`cube v-${view}`}>
          <FrontFace winState={windowStates[1]} msLeft={countdowns[1]} hour={hoursById[1]}
                     onFaceClick={makeFaceClickHandler(windowStates[1], () => onOpenWindow(WIN[0]), () => onBlockedWindow(WIN[0]))} />
          <RightFace winState={windowStates[2]} msLeft={countdowns[2]} hour={hoursById[2]}
                     onFaceClick={makeFaceClickHandler(windowStates[2], () => onOpenWindow(WIN[1]), () => onBlockedWindow(WIN[1]))} />
          <BackFace  winState={windowStates[3]} msLeft={countdowns[3]} hour={hoursById[3]}
                     onFaceClick={makeFaceClickHandler(windowStates[3], () => onOpenWindow(WIN[2]), () => onBlockedWindow(WIN[2]))} />
          <LeftFace  winState={windowStates[4]} msLeft={countdowns[4]} hour={hoursById[4]}
                     onFaceClick={makeFaceClickHandler(windowStates[4], () => onOpenWindow(WIN[3]), () => onBlockedWindow(WIN[3]))} />
          <RoofFace  winState={windowStates[5]} msLeft={countdowns[5]} hour={hoursById[5]}
                     onFaceClick={makeFaceClickHandler(windowStates[5], () => onOpenWindow(WIN[4]), () => onBlockedWindow(WIN[4]))} />
        </div>
      </div>
      <div className="cube-shadow"></div>
    </div>
  );
}

Object.assign(window, {
  House, WIN, fmtHour12, fmtCountdownPx,
});
