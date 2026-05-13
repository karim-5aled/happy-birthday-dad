// pixel-sprites.jsx
// Chunky pixel-art sprites: tortoiseshell Siberian cat, black Honda CR-V, motorbike,
// cloud shapes, and small pixel UI bits. All SVGs with crispEdges.

// ── Helper: pixel block ───────────────────────────────────────────────────
const Px = ({ x, y, w = 1, h = 1, fill, opacity }) => (
  <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />
);

// ── Tortoiseshell Siberian forest cat ─────────────────────────────────────
// Sitting cat with floofy fur, eyes peering — meant to perch on a fence post.
// Coords inside 32x28 grid. Use unit = 1.
function TortieCat({ x = 0, y = 0, scale = 4 }) {
  const O = '#d68a2a';   // orange tortie
  const B = '#1a1410';   // black tortie
  const C = '#f3e7d0';   // cream / belly
  const P = '#fdb8c5';   // pink nose
  const E = '#7fcf6a';   // green eyes
  const W = '#ffffff';   // white whiskers / eye glint
  const S = '#7a4a1a';   // dark orange shadow

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* tail (animated) */}
      <g className="cat-tail">
        <Px x={3} y={14} w={1} h={1} fill={B}/>
        <Px x={2} y={13} w={1} h={1} fill={O}/>
        <Px x={1} y={11} w={1} h={2} fill={B}/>
        <Px x={2} y={9} w={1} h={2} fill={O}/>
        <Px x={3} y={7} w={1} h={2} fill={B}/>
        <Px x={4} y={6} w={1} h={1} fill={C}/>
      </g>
      {/* body */}
      <Px x={8} y={14} w={10} h={6} fill={O}/>
      <Px x={9} y={13} w={8} h={1} fill={O}/>
      <Px x={10} y={12} w={6} h={1} fill={O}/>
      {/* black patches on body */}
      <Px x={9} y={15} w={2} h={2} fill={B}/>
      <Px x={14} y={14} w={2} h={3} fill={B}/>
      <Px x={11} y={18} w={2} h={1} fill={B}/>
      {/* belly */}
      <Px x={10} y={17} w={1} h={2} fill={C}/>
      <Px x={13} y={18} w={1} h={1} fill={C}/>
      {/* feet */}
      <Px x={8} y={20} w={3} h={1} fill={B}/>
      <Px x={14} y={20} w={3} h={1} fill={B}/>
      <Px x={9} y={20} w={1} h={1} fill={C}/>
      <Px x={15} y={20} w={1} h={1} fill={C}/>
      {/* head */}
      <Px x={9} y={6} w={8} h={6} fill={O}/>
      <Px x={10} y={5} w={6} h={1} fill={O}/>
      {/* ears */}
      <Px x={9} y={4} w={1} h={2} fill={B}/>
      <Px x={10} y={3} w={1} h={2} fill={B}/>
      <Px x={11} y={4} w={1} h={1} fill={O}/>
      <Px x={14} y={4} w={1} h={1} fill={O}/>
      <Px x={15} y={3} w={1} h={2} fill={B}/>
      <Px x={16} y={4} w={1} h={2} fill={B}/>
      {/* face patches: half black tortie split */}
      <Px x={9} y={6} w={3} h={3} fill={B}/>
      <Px x={9} y={9} w={2} h={2} fill={O}/>
      <Px x={11} y={6} w={1} h={2} fill={B}/>
      {/* cream chin */}
      <Px x={12} y={10} w={3} h={2} fill={C}/>
      {/* eyes */}
      <Px x={11} y={8} w={1} h={1} fill={E}/>
      <Px x={14} y={8} w={1} h={1} fill={E}/>
      <Px x={11} y={8} w={1} h={1} fill={W} opacity=".4"/>
      {/* nose */}
      <Px x={12} y={9} w={2} h={1} fill={P}/>
      {/* whisker hints */}
      <Px x={8} y={10} w={1} h={1} fill={W} opacity=".7"/>
      <Px x={16} y={10} w={1} h={1} fill={W} opacity=".7"/>
    </g>
  );
}

// ── Honda CR-V (black) ─────────────────────────────────────────────────────
// 40x18 grid, side view
function HondaCRV({ x = 0, y = 0, scale = 3 }) {
  const B = '#0a0a0a';
  const G = '#1f1f1f';
  const H = '#2e2e2e';
  const W = '#9bb0c8';   // window
  const Wd = '#5a6b80';
  const C = '#e6e6e6';   // chrome
  const R = '#b8b8b8';   // wheel rim
  const T = '#101010';   // tire
  const L = '#ffd874';   // headlight
  const Rd = '#b94a35';  // taillight

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* body lower */}
      <Px x={2} y={10} w={36} h={5} fill={B}/>
      {/* roof — characteristic CR-V slope */}
      <Px x={6} y={5} w={28} h={5} fill={B}/>
      <Px x={5} y={6} w={1} h={4} fill={B}/>
      <Px x={34} y={6} w={1} h={4} fill={B}/>
      {/* rounded roof front (slope) */}
      <Px x={7} y={4} w={26} h={1} fill={B}/>
      <Px x={8} y={3} w={24} h={1} fill={B}/>
      {/* belt highlight */}
      <Px x={3} y={10} w={34} h={1} fill={H}/>
      {/* windows — split: windshield, front door, back door, rear */}
      <Px x={8} y={4}  w={6} h={5} fill={W}/>
      <Px x={15} y={4} w={6} h={5} fill={W}/>
      <Px x={22} y={4} w={6} h={5} fill={W}/>
      <Px x={29} y={4} w={3} h={5} fill={W}/>
      {/* window shadow bottom strip */}
      <Px x={8} y={9} w={24} h={1} fill={Wd}/>
      {/* pillars */}
      <Px x={14} y={4} w={1} h={5} fill={G}/>
      <Px x={21} y={4} w={1} h={5} fill={G}/>
      <Px x={28} y={4} w={1} h={5} fill={G}/>
      {/* door creases */}
      <Px x={17} y={11} w={1} h={3} fill={H}/>
      <Px x={25} y={11} w={1} h={3} fill={H}/>
      {/* door handles */}
      <Px x={13} y={11} w={2} h={1} fill={C}/>
      <Px x={22} y={11} w={2} h={1} fill={C}/>
      {/* headlight */}
      <Px x={36} y={8} w={2} h={2} fill={L}/>
      <Px x={37} y={7} w={1} h={1} fill={L} opacity=".7"/>
      {/* grille shadow */}
      <Px x={35} y={10} w={3} h={2} fill={G}/>
      {/* taillight */}
      <Px x={2} y={8} w={1} h={2} fill={Rd}/>
      {/* bumper */}
      <Px x={1} y={13} w={38} h={2} fill={G}/>
      {/* wheel wells */}
      <Px x={5} y={13} w={6} h={3} fill={B}/>
      <Px x={29} y={13} w={6} h={3} fill={B}/>
      {/* wheels */}
      <Px x={6} y={14} w={4} h={3} fill={T}/>
      <Px x={30} y={14} w={4} h={3} fill={T}/>
      <Px x={7} y={15} w={2} h={1} fill={R}/>
      <Px x={31} y={15} w={2} h={1} fill={R}/>
      {/* tiny shadow */}
      <Px x={2} y={17} w={36} h={1} fill="#000" opacity=".25"/>
    </g>
  );
}

// ── Motorbike (sport-tourer side view) ─────────────────────────────────────
// 30x18 grid
function Motorbike({ x = 0, y = 0, scale = 3 }) {
  const T = '#101010';   // tire
  const R = '#b8b8b8';   // rim
  const Rh = '#e6e6e6';  // hub
  const Bk = '#0a0a0a';  // black body
  const Bs = '#3a3a3a';  // body shadow
  const Rd = '#b94a35';  // red accent (tail / fairing)
  const Y = '#ffd874';   // headlight
  const C = '#e6e6e6';   // chrome
  const G = '#5a6b80';   // grip

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {/* tires */}
      <Px x={2}  y={11} w={6} h={6} fill={T}/>
      <Px x={22} y={11} w={6} h={6} fill={T}/>
      <Px x={3} y={12} w={4} h={4} fill={R}/>
      <Px x={23} y={12} w={4} h={4} fill={R}/>
      <Px x={4} y={13} w={2} h={2} fill={Rh}/>
      <Px x={24} y={13} w={2} h={2} fill={Rh}/>
      {/* front forks */}
      <Px x={6} y={6} w={1} h={6} fill={C}/>
      <Px x={5} y={5} w={3} h={1} fill={Bk}/>
      {/* handlebars */}
      <Px x={4} y={4} w={5} h={1} fill={Bk}/>
      <Px x={3} y={4} w={1} h={1} fill={G}/>
      <Px x={9} y={4} w={1} h={1} fill={G}/>
      {/* headlight cluster */}
      <Px x={7} y={6} w={3} h={2} fill={Bk}/>
      <Px x={9} y={6} w={2} h={2} fill={Y}/>
      {/* fairing (front body) */}
      <Px x={9} y={8} w={5} h={3} fill={Rd}/>
      <Px x={10} y={11} w={4} h={1} fill={Bs}/>
      {/* tank */}
      <Px x={11} y={6} w={7} h={3} fill={Bk}/>
      <Px x={12} y={5} w={5} h={1} fill={Bk}/>
      <Px x={13} y={6} w={3} h={1} fill={Bs}/>
      {/* seat */}
      <Px x={15} y={7} w={6} h={2} fill={Bk}/>
      <Px x={16} y={6} w={4} h={1} fill={Bk}/>
      {/* tail / rear cowl */}
      <Px x={20} y={7} w={4} h={3} fill={Bk}/>
      <Px x={23} y={9} w={1} h={1} fill={Rd}/>
      {/* engine block */}
      <Px x={11} y={9} w={7} h={3} fill={Bs}/>
      <Px x={12} y={10} w={1} h={2} fill={Bk}/>
      <Px x={14} y={10} w={1} h={2} fill={Bk}/>
      <Px x={16} y={10} w={1} h={2} fill={Bk}/>
      {/* exhaust */}
      <Px x={20} y={11} w={4} h={2} fill={C}/>
      <Px x={24} y={11} w={1} h={2} fill={Bs}/>
      {/* tiny shadow */}
      <Px x={2} y={17} w={26} h={1} fill="#000" opacity=".25"/>
    </g>
  );
}

// ── Pixel cloud ────────────────────────────────────────────────────────────
function PixelCloud({ x = 0, y = 0, scale = 2, opacity = 1 }) {
  const W = '#f4f7fa';
  const S = '#d8e0e8';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <Px x={2} y={2} w={14} h={1} fill={W}/>
      <Px x={1} y={3} w={18} h={2} fill={W}/>
      <Px x={0} y={5} w={22} h={2} fill={W}/>
      <Px x={2} y={7} w={20} h={1} fill={W}/>
      <Px x={4} y={8} w={16} h={1} fill={S}/>
      {/* highlights */}
      <Px x={3} y={3} w={4} h={1} fill="#ffffff"/>
      <Px x={9} y={5} w={5} h={1} fill="#ffffff"/>
    </g>
  );
}

// ── Pixel flower bushes ────────────────────────────────────────────────────
function FlowerBush({ x = 0, y = 0, scale = 3, palette = ['#d35a6a','#ffd874','#e89060'] }) {
  const G = '#4a6a30';
  const Gh = '#6a8a48';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Px x={0} y={6} w={14} h={3} fill={G}/>
      <Px x={1} y={5} w={12} h={1} fill={Gh}/>
      <Px x={3} y={4} w={2} h={1} fill={Gh}/>
      <Px x={7} y={3} w={2} h={2} fill={Gh}/>
      <Px x={10} y={4} w={2} h={1} fill={Gh}/>
      <Px x={2} y={5} w={1} h={1} fill={palette[0]}/>
      <Px x={5} y={4} w={1} h={1} fill={palette[1]}/>
      <Px x={8} y={3} w={1} h={1} fill={palette[2]}/>
      <Px x={11} y={4} w={1} h={1} fill={palette[0]}/>
      <Px x={13} y={5} w={1} h={1} fill={palette[1]}/>
    </g>
  );
}

// ── A little wooden mailbox / number plaque ───────────────────────────────
function Mailbox({ x = 0, y = 0, scale = 3, num = '3' }) {
  const W = '#1a1814';
  const M = '#3a3632';
  const C = '#ffd874';
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Px x={3} y={6} w={1} h={6} fill={W}/>
      <Px x={0} y={2} w={8} h={4} fill={W}/>
      <Px x={1} y={3} w={6} h={2} fill={M}/>
      <Px x={5} y={3} w={1} h={2} fill={C}/>
      <text x="3.5" y="5.2" textAnchor="middle" fontFamily="Press Start 2P, monospace" fontSize="2.4" fill="#ffd874">{num}</text>
    </g>
  );
}

// Export to window for other Babel scripts
Object.assign(window, { TortieCat, HondaCRV, Motorbike, PixelCloud, FlowerBush, Mailbox, Px });
