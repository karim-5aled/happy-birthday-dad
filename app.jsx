// app.jsx — wires everything together (state, time-gating, modal, music, confetti, tweaks)

const { useState: useStateApp, useEffect: useEffectApp, useRef: useRefApp,
        useMemo: useMemoApp, useCallback: useCallbackApp } = React;

// Birthday: Friday May 15, 2026, Scotland (Europe/London / BST = UTC+1).
// 9am BST = 08:00 UTC. Subsequent slots +2h each.
const BDAY_UNLOCK_UTC = (id /* 1..5 */) => Date.UTC(2026, 4, 15, 8 + (id - 1) * 2, 0, 0);

// ── Ambient music via the provided mp3 ────────────────────────────────────
const MUSIC_SRC = 'Our House (8 Bit Remix Cover Version) [Tribute to Madness] - 8 Bit Universe.mp3';

function useAmbientPad() {
  const audioRef = useRefApp(null);
  const [on, setOn] = useStateApp(false);

  const stop = useCallbackApp(() => {
    setOn(false);
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const start = useCallbackApp(async () => {
    if (on) return;
    try {
      if (!audioRef.current) {
        const a = new Audio(MUSIC_SRC);
        a.loop = true;
        a.volume = 0.45;
        audioRef.current = a;
      }
      await audioRef.current.play();
      setOn(true);
    } catch (e) {
      console.warn('audio start failed', e);
    }
  }, [on]);

  return { on, start, stop, toggle: () => (on ? stop() : start()) };
}

// ── Confetti ────────────────────────────────────────────────────────────────
function Confetti({ bursts }) {
  const ref = useRefApp(null);
  useEffectApp(() => {
    if (!bursts || bursts.length === 0) return;
    const root = ref.current;
    if (!root) return;
    const colors = ['#ffd874','#b94a35','#7ecaff','#7ec07a','#f6a64a','#fff1c4','#1a2030'];
    const latest = bursts[bursts.length - 1];
    const { x, y } = latest;

    const N = 80;
    const nodes = [];
    for (let i = 0; i < N; i++) {
      const el = document.createElement('i');
      const angle = Math.random() * Math.PI * 2;
      const dist = 140 + Math.random() * 320;
      const tx = Math.cos(angle) * dist + (Math.random()-0.5)*40;
      const ty = Math.sin(angle) * dist + 420 + Math.random() * 200;
      el.style.left = `${x}px`;
      el.style.top  = `${y}px`;
      el.style.background = colors[Math.floor(Math.random()*colors.length)];
      el.style.setProperty('--tx', `${tx}px`);
      el.style.setProperty('--ty', `${ty}px`);
      el.style.setProperty('--rot', `${(Math.random()*4 - 2) * 360}deg`);
      el.style.setProperty('--d',  `${2.5 + Math.random()*1.6}s`);
      el.style.setProperty('--delay', `${Math.random()*0.18}s`);
      const sz = 6 + Math.floor(Math.random()*5);
      el.style.width = `${sz}px`;
      el.style.height = `${sz}px`;
      // pixel-square confetti (no border-radius)
      root.appendChild(el);
      nodes.push(el);
    }
    const t = setTimeout(() => nodes.forEach(n => n.remove()), 5000);
    return () => { clearTimeout(t); nodes.forEach(n => n.remove()); };
  }, [bursts.length]);

  return <div className="confetti" ref={ref} aria-hidden="true" />;
}

// ── Video modal ─────────────────────────────────────────────────────────────
function VideoModal({ window: win, folder, dadName, onClose }) {
  const videoRef = useRefApp(null);
  const [errored, setErrored] = useStateApp(false);

  useEffectApp(() => {
    setErrored(false);
    const v = videoRef.current;
    if (!v || !win) return;
    const onErr = () => setErrored(true);
    v.addEventListener('error', onErr);
    v.load();
    const p = v.play();
    if (p && p.catch) p.catch(() => {});
    return () => v.removeEventListener('error', onErr);
  }, [win?.id]);

  useEffectApp(() => {
    if (!win) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [win, onClose]);

  const src = win ? `${folder}/${String(win.id).padStart(2,'0')}.mp4` : '';
  const sideLabel = {
    front: 'Front', right: 'Right',
    back:  'Back',  left:  'Left',  roof:  'Roof'
  }[win?.side];

  return (
    <div className={`modal-overlay ${win ? 'on' : ''}`} onClick={onClose}>
      {win && (
        <div className="modal" onClick={(e)=>e.stopPropagation()}>
          <button className="x" onClick={onClose} aria-label="Close">X</button>
          <div className="fab-stamp">Fabricated</div>
          <div className="lbl">
            <h2>{sideLabel} · for {dadName}</h2>
            <div className="hr">{fmtHour12(win.hour).toUpperCase()}</div>
          </div>
          <div className={`stage-box ${errored ? 'no-video' : ''}`}>
            <video
              ref={videoRef}
              src={src}
              controls
              autoPlay
              playsInline
              preload="auto"
            />
            <div className="fallback">
              <div className="big">drop a clip here →</div>
              <code>{src}</code>
            </div>
          </div>
          <div className="note">
            {win.id === 5
              ? <>The last one. Happy birthday, {dadName} 🎂</>
              : <>Another side unlocks in 2 hours — turn the house to find it.</>}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Blocked toast notification ──────────────────────────────────────────────
function BlockedToast({ notif }) {
  if (!notif) return null;
  return (
    <div className="blocked-toast">
      <span>Watch {notif.side} · {notif.hour} first!</span>
      <span className="toast-cta">↑ Taking you there now</span>
    </div>
  );
}

// ── Compass / face-selector buttons ────────────────────────────────────────
function Compass({ view, setView, windowStates, hoursById, countdowns }) {
  const items = [
    { id: 1, side: 'front', label: 'Front' },
    { id: 2, side: 'right', label: 'Right' },
    { id: 3, side: 'back',  label: 'Back'  },
    { id: 4, side: 'left',  label: 'Left'  },
    { id: 5, side: 'roof',  label: 'Roof'  },
  ];
  return (
    <div className="compass">
      {items.map(it => {
        const s = windowStates[it.id] || {};
        const status = s.opened ? 'opened' : (s.blocked ? 'blocked' : (s.unlocked ? 'unlocked' : 'locked'));
        const cls = `face-btn ${status} ${view === it.side ? 'active' : ''}`;
        return (
          <button key={it.id} className={cls} onClick={() => setView(it.side)}>
            <span className="label">{it.label}</span>
            <span className="hr">{fmtHour12(hoursById[it.id])}</span>
            <span className="status">
              {s.opened ? 'WATCHED' : (s.blocked ? 'WATCH PREV' : (s.unlocked ? 'OPEN ME' : 'LOCKED'))}
            </span>
            <svg className="lock-icon" viewBox="0 0 7 7">
              <rect x="2" y="3" width="3" height="3" fill="#1a2030"/>
              <rect x="1" y="3" width="5" height="1" fill="#1a2030"/>
              <rect x="2" y="1" width="3" height="2" fill="none" stroke="#1a2030" strokeWidth="1"/>
            </svg>
          </button>
        );
      })}
    </div>
  );
}

// ── Garden layer: sprites BEHIND the fence (inside the property) ─────────
function GardenLayer({ show }) {
  if (!show) return null;
  return (
    <div className="garden">
      {/* Honda CR-V — parked on the LEFT side of the house, facing right */}
      <div className="sprite" style={{ left: '8%', bottom: '20%', width: '28%' }}>
        <svg viewBox="0 0 40 18" preserveAspectRatio="xMidYMid meet">
          <HondaCRV x="0" y="0" scale="1"/>
        </svg>
      </div>

      {/* Motorbike — parked on the RIGHT side of the house */}
      <div className="sprite flip-x" style={{ left: '74%', bottom: '20%', width: '16%' }}>
        <svg viewBox="0 0 30 18" preserveAspectRatio="xMidYMid meet">
          <Motorbike x="0" y="0" scale="1"/>
        </svg>
      </div>

      {/* Flower bushes scattered around the lawn */}
      <div className="sprite" style={{ left: '3%',  bottom: '7%', width: '7%' }}>
        <svg viewBox="0 0 14 10"><FlowerBush x="0" y="0" scale="1"/></svg>
      </div>
      <div className="sprite" style={{ left: '44%', bottom: '5%', width: '5%' }}>
        <svg viewBox="0 0 14 10"><FlowerBush x="0" y="0" scale="1" palette={['#ffd874','#e89060','#d35a6a']}/></svg>
      </div>
      <div className="sprite" style={{ left: '91%', bottom: '7%', width: '6%' }}>
        <svg viewBox="0 0 14 10"><FlowerBush x="0" y="0" scale="1"/></svg>
      </div>
    </div>
  );
}

// ── Front-yard layer: cat OUTSIDE the fence (in front of it) ────────────
function FrontYardLayer({ show }) {
  if (!show) return null;
  return (
    <div className="front-yard">
      {/* Tortie cat — sitting on the pavement in front of the fence */}
      <div className="sprite" style={{ left: '40%', bottom: '12%', width: '20%' }}>
        <svg viewBox="0 0 36 22" preserveAspectRatio="xMidYMid meet">
          <TortieCat x="2" y="0" scale="1"/>
        </svg>
      </div>
    </div>
  );
}

// ── Drifting clouds layer ──────────────────────────────────────────────────
function CloudsLayer() {
  return (
    <div style={{
      position:'fixed', inset:0, pointerEvents:'none', zIndex:0
    }} aria-hidden="true">
      <svg viewBox="0 0 200 80" preserveAspectRatio="none"
           style={{position:'absolute', top:'8%', left:0, width:'100%', height:80}}>
        <g className="cloud-a"><PixelCloud x="0" y="0" scale="2"/></g>
      </svg>
      <svg viewBox="0 0 200 80" preserveAspectRatio="none"
           style={{position:'absolute', top:'14%', left:0, width:'100%', height:60}}>
        <g className="cloud-b"><PixelCloud x="0" y="0" scale="1.4" opacity=".75"/></g>
      </svg>
      <svg viewBox="0 0 200 80" preserveAspectRatio="none"
           style={{position:'absolute', top:'4%', left:0, width:'100%', height:50}}>
        <g className="cloud-c"><PixelCloud x="0" y="0" scale="1.1" opacity=".6"/></g>
      </svg>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
function App() {
  const [t, setTweak] = useTweaks(window.TWEAK_DEFAULTS);
  const [now, setNow] = useStateApp(Date.now());
  const [opened, setOpened] = useStateApp(() => {
    try {
      const raw = localStorage.getItem('bday-opened-v2');
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  });
  const [view, setView] = useStateApp('front');
  const [rotY, setRotY] = useStateApp(0);
  const [rotX, setRotX] = useStateApp(-6);
  const [activeWin, setActiveWin] = useStateApp(null);
  const [confettiBursts, setConfettiBursts] = useStateApp([]);
  const [blockedNotif, setBlockedNotif] = useStateApp(null);
  const audio = useAmbientPad();

  // Shortest-path rotation: when switching faces, pick whichever direction
  // is closer so back→left goes +90° not +270°.
  const VIEW_Y = { front: 0, right: -90, back: 180, left: 90, roof: 0 };
  const VIEW_X = { front: -6, right: -6, back: -6, left: -6, roof: -90 };
  const goToView = useCallbackApp((newView) => {
    setView(newView);
    setRotX(VIEW_X[newView]);
    if (newView === 'roof') return; // keep current Y, just tilt down
    setRotY((prev) => {
      let target = VIEW_Y[newView];
      while (target - prev > 180)  target -= 360;
      while (target - prev < -180) target += 360;
      return target;
    });
  }, []);

  // tick
  useEffectApp(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  // persist
  useEffectApp(() => {
    try { localStorage.setItem('bday-opened-v2', JSON.stringify(opened)); } catch(e){}
  }, [opened]);

  // hour map
  const hoursById = useMemoApp(() => {
    const m = {};
    WIN.forEach(w => { m[w.id] = w.hour; });
    return m;
  }, []);

  // compute states
  const { windowStates, countdowns } = useMemoApp(() => {
    const st = {};
    const cd = {};
    for (const w of WIN) {
      let unlocked, msLeft = 0;
      if (t.useRealTime) {
        const at = BDAY_UNLOCK_UTC(w.id);
        unlocked = now >= at;
        msLeft = Math.max(0, at - now);
      } else {
        unlocked = w.id <= t.previewUnlocked;
      }
      st[w.id] = { unlocked, opened: !!opened[w.id], side: w.side };
      cd[w.id] = msLeft;
    }
    // Second pass: a window is "blocked" if it's unlocked+unwatched but an
    // earlier window is also unlocked+unwatched (must watch in order).
    for (const w of WIN) {
      if (st[w.id].unlocked && !st[w.id].opened) {
        const firstNeeded = WIN.find(p => p.id < w.id && st[p.id].unlocked && !st[p.id].opened);
        st[w.id].blocked = !!firstNeeded;
        st[w.id].blockedBy = firstNeeded || null;
      } else {
        st[w.id].blocked = false;
        st[w.id].blockedBy = null;
      }
    }
    return { windowStates: st, countdowns: cd };
  }, [now, opened, t.previewUnlocked, t.useRealTime]);

  const allOpened = useMemoApp(() => WIN.every(w => opened[w.id]), [opened]);

  // open handler
  const handleOpen = useCallbackApp((winData) => {
    if (!winData) return;
    const wasOpened = !!opened[winData.id];
    goToView(winData.side);  // rotate to that face (shortest path)
    if (!wasOpened) {
      setOpened(prev => ({ ...prev, [winData.id]: Date.now() }));
      if (t.confettiOn) {
        setConfettiBursts(arr => [...arr, {
          x: window.innerWidth/2,
          y: window.innerHeight*0.42,
          t: Date.now(),
        }]);
      }
    }
    setTimeout(() => setActiveWin(winData), wasOpened ? 0 : 950);
  }, [opened, t.confettiOn, goToView]);

  // blocked-window handler: navigate to the first required window and notify
  const handleBlocked = useCallbackApp((winData) => {
    const firstNeeded = WIN.find(w => windowStates[w.id]?.unlocked && !windowStates[w.id]?.opened);
    if (!firstNeeded) return;
    goToView(firstNeeded.side);
    setBlockedNotif({
      side: firstNeeded.side.toUpperCase(),
      hour: fmtHour12(firstNeeded.hour).toUpperCase(),
    });
    setTimeout(() => setBlockedNotif(null), 3500);
  }, [windowStates, goToView]);

  const dadName = t.dadName || 'Dad';

  return (
    <>
      <CloudsLayer/>

      <header className="hdr">
        <div className="kicker">▸ 15 · 05 · 2026 ◂ &nbsp; A wee birthday surprise</div>
        <h1>Happy Birthday,&nbsp;<span className="pa">{dadName}</span>!</h1>
        <div className="sub">
          One window opens every 2 hours — starting <strong>9 am</strong>. Spin the house, find the glowing window, peek inside.
        </div>
      </header>

      <div className="chips">
        <button className={`chip ${audio.on ? 'on' : ''}`} onClick={audio.toggle}>
          ♪ {audio.on ? 'Music On' : 'Music Off'}
        </button>
      </div>

      <main className="stage">
        <div className="house-ground"></div>
        <House
          view={view}
          windowStates={windowStates}
          onOpenWindow={handleOpen}
          onBlockedWindow={handleBlocked}
          countdowns={countdowns}
          hoursById={hoursById}
        />
        <GardenLayer show={t.showSprites}/>
        <div className="foreground">
          <IronFence/>
        </div>
        <FrontYardLayer show={t.showSprites}/>
      </main>

      <Compass
        view={view}
        setView={goToView}
        windowStates={windowStates}
        hoursById={hoursById}
        countdowns={countdowns}
      />

      <VideoModal
        window={activeWin}
        folder={t.videoFolder}
        dadName={dadName}
        onClose={() => setActiveWin(null)}
      />

      <BlockedToast notif={blockedNotif}/>
      <Confetti bursts={confettiBursts}/>

      <div className={`celebrate ${allOpened ? 'on' : ''}`}>
        ★ ALL FIVE WATCHED · HAPPY BIRTHDAY {dadName.toUpperCase()} ★
      </div>

      <TweaksPanel title="Preview & Settings">
        <TweakSection label="Preview" />
        <TweakToggle
          label="Use real time (15 May 2026, Scotland)"
          value={t.useRealTime}
          onChange={(v) => setTweak('useRealTime', v)}
        />
        {!t.useRealTime && (
          <TweakSlider
            label="Pretend N windows unlocked"
            value={t.previewUnlocked}
            min={0} max={5} step={1}
            onChange={(v) => setTweak('previewUnlocked', v)}
          />
        )}
        <TweakButton onClick={() => setOpened({})}>
          Reset watched windows
        </TweakButton>

        <TweakSection label="Look & feel" />
        <TweakToggle
          label="Confetti on open"
          value={t.confettiOn}
          onChange={(v) => setTweak('confettiOn', v)}
        />
        <TweakToggle
          label="Show car / bike / cat"
          value={t.showSprites}
          onChange={(v) => setTweak('showSprites', v)}
        />

        <TweakSection label="Content" />
        <TweakText
          label="Name on the page"
          value={t.dadName}
          onChange={(v) => setTweak('dadName', v)}
        />
        <TweakText
          label="Video folder"
          value={t.videoFolder}
          onChange={(v) => setTweak('videoFolder', v)}
        />
        <div style={{
          marginTop:6, padding:'8px 10px',
          background:'rgba(185,74,53,.08)', borderRadius:6,
          fontSize:11, lineHeight:1.45, color:'rgba(41,38,27,.7)',
          fontFamily:'ui-monospace, monospace'
        }}>
          Drop 5 mp4s in <b>{t.videoFolder}/</b>:
          <br/>01.mp4 (front · 9am)
          <br/>02.mp4 (right · 11am)
          <br/>03.mp4 (back · 1pm)
          <br/>04.mp4 (left · 3pm)
          <br/>05.mp4 (roof · 5pm)
        </div>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
