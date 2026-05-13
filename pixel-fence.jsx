// pixel-fence.jsx
// Black cast-iron fence in the foreground, with a circular CM Hutton emblem
// on the gate, surmounted by a "Fabricated" banner (in-joke: the videos are fakes).

// Scrollwork pattern unit — repeats across the fence
function FenceScroll({ x, y, scale = 1 }) {
  // a single panel's scrollwork: pixel S-curves
  const I = 'var(--iron)';
  const H = 'var(--iron-hi)';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* top decorative S-curve — built from chunky pixel segments */}
      <rect x="6" y="2" width="2" height="2" fill={I}/>
      <rect x="4" y="3" width="2" height="2" fill={I}/>
      <rect x="2" y="5" width="2" height="3" fill={I}/>
      <rect x="2" y="8" width="3" height="2" fill={I}/>
      <rect x="4" y="10" width="3" height="2" fill={I}/>
      <rect x="7" y="11" width="3" height="2" fill={I}/>
      <rect x="9" y="13" width="2" height="2" fill={I}/>
      <rect x="9" y="15" width="2" height="2" fill={I}/>
      {/* mirror right side */}
      <rect x="14" y="2" width="2" height="2" fill={I}/>
      <rect x="16" y="3" width="2" height="2" fill={I}/>
      <rect x="18" y="5" width="2" height="3" fill={I}/>
      <rect x="17" y="8" width="3" height="2" fill={I}/>
      <rect x="15" y="10" width="3" height="2" fill={I}/>
      <rect x="12" y="11" width="3" height="2" fill={I}/>
      <rect x="11" y="13" width="2" height="2" fill={I}/>
      <rect x="11" y="15" width="2" height="2" fill={I}/>
      {/* highlights */}
      <rect x="6" y="2" width="1" height="1" fill={H}/>
      <rect x="14" y="2" width="1" height="1" fill={H}/>
    </g>
  );
}

// ── CM Hutton emblem (circle with crossed hammers, flame, "CM" + "HUTTON") ──
function HuttonEmblem({ cx: cxP, cy: cyP, r: rP }) {
  const cx = +cxP, cy = +cyP, r = +rP;
  const I = '#0a0a0a';  // black iron
  const Hh = '#3a3a3a'; // hammer highlight
  const S = '#dadada';  // silver text
  const Sh = '#9a9a9a'; // silver shadow
  const F = '#7ecaff';  // flame blue
  const Fy = '#ffd874'; // flame yellow tip

  return (
    <g>
      {/* outer dark plaque circle */}
      <circle cx={cx} cy={cy} r={r}     fill="#15161a"/>
      <circle cx={cx} cy={cy} r={r-1}   fill="#0a0b0e" stroke="#2a2a2a" strokeWidth=".6"/>
      <circle cx={cx} cy={cy} r={r-3}   fill="none"    stroke="#2a2a2a" strokeWidth=".4"/>

      {/* crossed hammers (behind text) */}
      {/* left hammer handle */}
      <g>
        <rect x={cx-r+5} y={cy-r+9} width="22" height="2.4" fill={I} transform={`rotate(35 ${cx-r+5} ${cy-r+9})`}/>
        <rect x={cx-r+4} y={cy-r+7} width="6"  height="4"   fill={I} transform={`rotate(35 ${cx-r+4} ${cy-r+7})`}/>
        <rect x={cx-r+4} y={cy-r+7} width="6"  height="1.4" fill={Hh} opacity=".9" transform={`rotate(35 ${cx-r+4} ${cy-r+7})`}/>
      </g>
      {/* right hammer */}
      <g>
        <rect x={cx-7} y={cy-r+5} width="22" height="2.4" fill={I} transform={`rotate(-35 ${cx-7} ${cy-r+5})`}/>
        <rect x={cx+12} y={cy-r+3} width="6"  height="4"   fill={I} transform={`rotate(-35 ${cx+12} ${cy-r+3})`}/>
        <rect x={cx+12} y={cy-r+3} width="6"  height="1.4" fill={Hh} opacity=".9" transform={`rotate(-35 ${cx+12} ${cy-r+3})`}/>
      </g>

      {/* flame above the C-M letters */}
      <g>
        <rect x={cx-1} y={cy-r+6} width="2" height="3" fill={F}/>
        <rect x={cx-2} y={cy-r+8} width="4" height="2" fill={F}/>
        <rect x={cx-1} y={cy-r+10} width="2" height="1" fill={Fy}/>
      </g>

      {/* "CM" — large chunky pixel letters */}
      <text x={cx} y={cy-1} textAnchor="middle"
            fontFamily="Press Start 2P, monospace"
            fontSize={r*0.55}
            fill={S}
            stroke={Sh} strokeWidth=".4"
            style={{paintOrder:'stroke'}}>
        CM
      </text>

      {/* "HUTTON" — smaller */}
      <text x={cx} y={cy+r*0.42} textAnchor="middle"
            fontFamily="Press Start 2P, monospace"
            fontSize={r*0.22}
            fill={S}
            letterSpacing=".5">
        HUTTON
      </text>
      {/* underline */}
      <rect x={cx-r*0.55} y={cy+r*0.5} width={r*1.1} height=".7" fill={Sh}/>
    </g>
  );
}

// ── "Fabricated" banner above the emblem ─────────────────────────────────
function FabricatedBanner({ cx: cxP, y: yP, w: wP = 80 }) {
  const cx = +cxP, y = +yP, w = +wP;
  return (
    <g>
      {/* ribbon body */}
      <rect x={cx - w/2} y={y} width={w} height="10" fill="#b94a35"/>
      <rect x={cx - w/2} y={y} width={w} height="2" fill="#d35a45"/>
      <rect x={cx - w/2} y={y+8} width={w} height="2" fill="#7a2918"/>
      {/* end notches (V cut on each end) */}
      <polygon points={`${cx-w/2},${y} ${cx-w/2-4},${y+5} ${cx-w/2},${y+10}`} fill="#b94a35"/>
      <polygon points={`${cx+w/2},${y} ${cx+w/2+4},${y+5} ${cx+w/2},${y+10}`} fill="#b94a35"/>
      <polygon points={`${cx-w/2},${y} ${cx-w/2-4},${y+5} ${cx-w/2},${y+10}`} fill="none" stroke="#7a2918" strokeWidth=".5"/>
      <polygon points={`${cx+w/2},${y} ${cx+w/2+4},${y+5} ${cx+w/2},${y+10}`} fill="none" stroke="#7a2918" strokeWidth=".5"/>
      {/* the word */}
      <text x={cx} y={y + 7.4} textAnchor="middle"
            fontFamily="Press Start 2P, monospace"
            fontSize="5" fill="#fff" letterSpacing=".3">
        FABRICATED
      </text>
    </g>
  );
}

// ── The fence + gate ──────────────────────────────────────────────────────
function IronFence() {
  // The fence + foreground SVG.
  // viewBox 400 x 140 — wide and short, full-bleed.
  const I = 'var(--iron)';
  const H = 'var(--iron-hi)';

  return (
    <svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMax meet">
      {/* GRASS strip behind the fence */}
      <rect x="0" y="90" width="400" height="50" fill="var(--grass)"/>
      <rect x="0" y="90" width="400" height="2"  fill="var(--grass-deep)" opacity=".4"/>
      {/* pixel grass blades dotted along */}
      {Array.from({length: 60}).map((_, i) => {
        const px = 4 + i * 6.6 + (i%3);
        const py = 96 + (i*7 % 30);
        const c = (i%3===0) ? '#4a6a30' : '#5a7a3a';
        return (
          <g key={i}>
            <rect x={px}   y={py}   width="1" height="2" fill={c}/>
            <rect x={px+1} y={py+1} width="1" height="1" fill={c}/>
          </g>
        );
      })}
      {/* a few denser tufts */}
      {[30, 92, 145, 205, 265, 320, 372].map((px,i) => (
        <g key={`tuft-${i}`}>
          <rect x={px}   y={108} width="1" height="3" fill="#3a5a20"/>
          <rect x={px+1} y={106} width="1" height="5" fill="#4a6a30"/>
          <rect x={px+2} y={107} width="1" height="4" fill="#3a5a20"/>
          <rect x={px-1} y={109} width="1" height="2" fill="#4a6a30"/>
          <rect x={px+3} y={109} width="1" height="2" fill="#4a6a30"/>
        </g>
      ))}
      {/* dirt strip at kerb */}
      <rect x="0" y="134" width="400" height="6" fill="#5a4a30"/>
      <rect x="0" y="133" width="400" height="1" fill="#3a2c1c"/>

      {/* horizontal top rail */}
      <rect x="0" y="60" width="400" height="2" fill={I}/>
      <rect x="0" y="60" width="400" height="1" fill={H} opacity=".5"/>
      {/* horizontal bottom rail */}
      <rect x="0" y="92" width="400" height="2" fill={I}/>

      {/* vertical pickets — 1px wide, repeated */}
      {Array.from({length: 80}).map((_, i) => {
        const px = 2 + i * 5;
        // skip pickets within the gate zone for visual clarity
        const inGate = px > 152 && px < 248;
        if (inGate) return null;
        return (
          <g key={i}>
            <rect x={px} y={20} width="2" height="78" fill={I}/>
            {/* finial — pixel arrow on top */}
            <rect x={px-1} y={18} width="4" height="2" fill={I}/>
            <rect x={px} y={16} width="2" height="2" fill={I}/>
            <rect x={px} y={20} width="1" height="1" fill={H} opacity=".7"/>
          </g>
        );
      })}

      {/* Scrollwork ornaments along the top */}
      {[10, 40, 70, 100, 130, 270, 300, 330, 360, 390].map((sx,i) => (
        <FenceScroll key={i} x={sx-11} y={28} scale="1"/>
      ))}

      {/* gate posts (thicker) */}
      <rect x="150" y="14" width="4" height="92" fill={I}/>
      <rect x="246" y="14" width="4" height="92" fill={I}/>
      {/* post caps */}
      <rect x="148" y="10" width="8" height="4" fill={I}/>
      <rect x="244" y="10" width="8" height="4" fill={I}/>
      <rect x="149" y="8"  width="6" height="2" fill={I}/>
      <rect x="245" y="8"  width="6" height="2" fill={I}/>

      {/* gate pickets */}
      {Array.from({length: 16}).map((_, i) => {
        const px = 156 + i * 5.6;
        return (
          <g key={i}>
            <rect x={px} y={20} width="2" height="76" fill={I}/>
            <rect x={px-1} y={18} width="4" height="2" fill={I}/>
            <rect x={px} y={16} width="2" height="2" fill={I}/>
          </g>
        );
      })}

      {/* gate scrollwork (delicate) on top of gate pickets */}
      <FenceScroll x="160" y="28" scale="1"/>
      <FenceScroll x="222" y="28" scale="1"/>
      {/* a fancier scroll between */}
      <g transform="translate(184 28)">
        <rect x="14" y="0" width="4" height="4" fill={I}/>
        <rect x="10" y="2" width="4" height="2" fill={I}/>
        <rect x="18" y="2" width="4" height="2" fill={I}/>
        <rect x="6"  y="4" width="6" height="2" fill={I}/>
        <rect x="20" y="4" width="6" height="2" fill={I}/>
        <rect x="4"  y="6" width="4" height="4" fill={I}/>
        <rect x="24" y="6" width="4" height="4" fill={I}/>
        <rect x="8"  y="10" width="4" height="3" fill={I}/>
        <rect x="20" y="10" width="4" height="3" fill={I}/>
        <rect x="12" y="13" width="8" height="2" fill={I}/>
      </g>

      {/* lock/handle in the middle vertical seam */}
      <rect x="195" y="60" width="12" height="6" fill={I}/>
      <rect x="196" y="61" width="10" height="1" fill={H} opacity=".6"/>
      <rect x="200" y="66" width="2" height="3" fill={I}/>

      {/* CENTRAL EMBLEM — circle plate on top center of the gate */}
      <g>
        {/* anchor strap attaching emblem to gate */}
        <rect x="197" y="40" width="6" height="6" fill={I}/>
        {/* mounting plate behind */}
        <rect x="174" y="38" width="52" height="52" fill="none" stroke={I} strokeWidth="1.4"/>
        <HuttonEmblem cx="200" cy="64" r="22"/>
      </g>

      {/* "FABRICATED" banner ABOVE the emblem */}
      <FabricatedBanner cx="200" y="14" w="78"/>

      {/* tiny chain swag between banner and emblem */}
      <g stroke={I} strokeWidth="1" fill="none">
        <path d="M178 26 Q200 36 222 26"/>
      </g>
    </svg>
  );
}

Object.assign(window, { IronFence });
