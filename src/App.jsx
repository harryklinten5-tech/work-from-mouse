import { useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { Activity, ArrowLeft, Bluetooth, Check, ChevronDown, CircleHelp, Command, Gamepad2, MousePointer2, Palette, Power, Settings2, Smartphone, Sparkles, Vibrate, Wifi, Zap } from "lucide-react";

const patterns = [
  { id: "organic-flow", name: "Organic flow", kind: "organic", detail: "Freeform continuous lines" },
  { id: "diamond-grid", name: "Diamond grid", kind: "diamond", detail: "High-contrast geometric repeat" },
  { id: "concentric", name: "Concentric", kind: "concentric", detail: "Nested rings and arcs" },
  { id: "crosshatch", name: "Crosshatch", kind: "crosshatch", detail: "Angular woven geometry" },
];

function PatternArt({ kind = "organic", className = "" }) {
  return <div className={`pattern-art ${kind} ${className}`} aria-hidden="true"><span /><span /><span /></div>;
}

function AppShell({ children, settings, setSettings, activePattern }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const current = patterns.find(p => p.id === activePattern) || patterns[0];
  return <div className="app-shell">
    <header className="topbar">
      <NavLink to="/" className="brand"><span className="brand-mark"><MousePointer2 size={19}/></span><span>work<span className="brand-light">from</span>mouse</span></NavLink>
      <div className="top-actions">
        <div className="connection-pill"><span className="status-dot" /> {settings.connected ? "Connected" : "Not connected"}</div>
        <div className="menu-wrap">
          <button className="icon-button menu-button" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-label="Open settings"><Settings2 size={18}/><span>Controls</span><ChevronDown size={15}/></button>
          {menuOpen && <div className="control-menu">
            <div className="menu-heading">Quick controls</div>
            <label className="menu-toggle"><span><Vibrate size={16}/> Vibration feedback</span><input type="checkbox" checked={settings.vibration} onChange={e => setSettings(s => ({...s,vibration:e.target.checked}))}/></label>
            <label className="menu-toggle"><span><Zap size={16}/> Pointer smoothing</span><input type="checkbox" checked={settings.smoothing} onChange={e => setSettings(s => ({...s,smoothing:e.target.checked}))}/></label>
            <div className="menu-label">Active pattern</div>
            {patterns.map(p => <button className={p.id===activePattern?"pattern-option selected":"pattern-option"} key={p.id} onClick={() => {setSettings(s=>({...s,pattern:p.id}));setMenuOpen(false);}}><span>{p.name}</span>{p.id===activePattern&&<Check size={15}/>}</button>)}
            <div className="menu-foot">All controls in one place</div>
          </div>}
        </div>
      </div>
    </header>
    <main>{children}</main>
    <footer><span>WORK FROM MOUSE</span><span>Move freely. Stay in flow.</span><span className="footer-pattern">{current.name}</span></footer>
  </div>;
}

function Dashboard({ settings, setSettings }) {
  const [code,setCode] = useState("482 190");
  const [wsStatus,setWsStatus] = useState("idle");
  const [endpoint,setEndpoint] = useState(import.meta.env.VITE_WS_URL || "ws://localhost:8787");
  const [showEndpoint,setShowEndpoint] = useState(false);
  const socket = useRef(null);
  const navigate = useNavigate();
  const selected = patterns.find(p=>p.id===settings.pattern) || patterns[0];
  useEffect(()=>()=>socket.current?.close(),[]);
  const connect = () => {
    if(socket.current?.readyState===WebSocket.OPEN){socket.current.close();socket.current=null;setWsStatus("idle");setSettings(s=>({...s,connected:false}));return;}
    try {
      setWsStatus("connecting");
      const ws = new WebSocket(endpoint);
      socket.current=ws;
      ws.onopen=()=>{setWsStatus("connected");setSettings(s=>({...s,connected:true}));};
      ws.onclose=()=>{setWsStatus("idle");setSettings(s=>({...s,connected:false}));};
      ws.onerror=()=>setWsStatus("error");
    } catch {setWsStatus("error");}
  };
  return <div className="page dashboard">
    <div className="eyebrow"><span className="eyebrow-line"/> WIRELESS CONTROL STUDIO</div>
    <section className="hero">
      <div className="hero-copy"><h1>Your phone.<br/><em>Your mouse.</em></h1><p>Turn your mobile screen into a wireless trackpad. Move, click and scroll on your computer — with a little more personality.</p>
        <div className="hero-buttons"><button className="primary-button" onClick={connect}><Power size={16}/>{wsStatus==="connected"?"Disconnect":"Connect device"}</button><button className="text-button" onClick={()=>navigate(`/pattern/${settings.pattern}`)}>Explore pattern <ArrowLeft size={15} className="arrow-right"/></button></div>
        <div className="connection-note"><span className={`tiny-status ${wsStatus}`}/>{wsStatus==="connected"?"Your device is connected":wsStatus==="connecting"?"Connecting to relay…":wsStatus==="error"?"Could not connect — check the WebSocket server":"Connect your phone and computer to the same session"}</div>
      </div>
      <div className="hero-art"><PatternArt kind={selected.kind}/><div className="art-label"><span>01 / LIVE CANVAS</span><span>{selected.name}</span></div><div className="floating-cursor"><MousePointer2 size={22}/><span>move</span></div></div>
    </section>
    <section className="work-grid">
      <div className="section-head"><div><div className="eyebrow">GET STARTED</div><h2>Make it yours.</h2></div><span className="muted">A few small adjustments. A better flow.</span></div>
      <div className="cards">
        <article className="setup-card device-card"><div className="card-top"><span className="card-icon"><Smartphone size={18}/></span><span className="step">01 / DEVICE</span></div><h3>Pair your device</h3><p>Open the controller on your phone and enter this session code.</p><div className="pair-code">{code}<button onClick={()=>navigator.clipboard?.writeText(code)} aria-label="Copy session code"><Command size={15}/></button></div><div className="card-bottom"><span>SESSION CODE</span><span className="muted">Demo pairing code</span></div></article>
        <article className="setup-card"><div className="card-top"><span className="card-icon"><Palette size={18}/></span><span className="step">02 / APPEARANCE</span></div><h3>Choose a pattern</h3><p>Switch between original high-contrast canvases.</p><div className="mini-patterns">{patterns.slice(0,3).map(p=><button key={p.id} className={p.id===settings.pattern?"mini-pattern active":"mini-pattern"} onClick={()=>setSettings(s=>({...s,pattern:p.id}))}><PatternArt kind={p.kind}/></button>)}</div><div className="card-bottom"><span>{selected.name.toUpperCase()}</span><button className="inline-link" onClick={()=>navigate("/pattern/"+settings.pattern)}>Open canvas ↗</button></div></article>
        <article className="setup-card"><div className="card-top"><span className="card-icon"><Activity size={18}/></span><span className="step">03 / FEEL</span></div><h3>Fine tune motion</h3><p>Set the response to feel natural in your hand.</p><div className="motion-settings"><label><span><Vibrate size={15}/> Vibration</span><input type="checkbox" checked={settings.vibration} onChange={e=>setSettings(s=>({...s,vibration:e.target.checked}))}/></label><label><span><Zap size={15}/> Smoothing</span><input type="checkbox" checked={settings.smoothing} onChange={e=>setSettings(s=>({...s,smoothing:e.target.checked}))}/></label></div><div className="card-bottom"><span>HAPTIC + MOTION</span><span className="muted">On-device settings</span></div></article>
      </div>
    </section>
    <div className="endpoint-row"><button className="subtle-link" onClick={()=>setShowEndpoint(v=>!v)}><Wifi size={15}/> Configure connection endpoint <ChevronDown size={14}/></button>{showEndpoint&&<div className="endpoint-editor"><label>WebSocket relay URL</label><input value={endpoint} onChange={e=>setEndpoint(e.target.value)} placeholder="ws://localhost:8787"/><span>The relay server is required for control across different devices.</span></div>}</div>
  </div>;
}

function PatternPage({settings,setSettings}) {
  const {patternId}=useParams();
  const pattern=patterns.find(p=>p.id===patternId)||patterns[0];
  const [lastPoint,setLastPoint]=useState({x:50,y:50});
  const [isTouching,setIsTouching]=useState(false);
  const socket=useRef(null);
  useEffect(()=>{const url=import.meta.env.VITE_WS_URL||"ws://localhost:8787";try{socket.current=new WebSocket(url);}catch{}return()=>socket.current?.close();},[]);
  const move=e=>{const r=e.currentTarget.getBoundingClientRect();const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));const y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));setLastPoint({x:x*100,y:y*100});if(socket.current?.readyState===WebSocket.OPEN)socket.current.send(JSON.stringify({type:"pointer:move",x,y,patternId}));};
  const start=e=>{setIsTouching(true);move(e);if(settings.vibration&&navigator.vibrate)navigator.vibrate(12);};
  const stop=()=>setIsTouching(false);
  return <div className="page pattern-page"><div className="pattern-heading"><div><NavLink to="/" className="back-link"><ArrowLeft size={15}/> Dashboard</NavLink><div className="eyebrow">PATTERN LIBRARY / {pattern.id.toUpperCase()}</div><h1>{pattern.name}<em> canvas.</em></h1><p>{pattern.detail}. Touch and drag anywhere on this canvas to send pointer movement.</p></div><div className="pattern-switch"><span>SELECT PATTERN</span><select value={pattern.id} onChange={e=>{setSettings(s=>({...s,pattern:e.target.value}));window.history.replaceState(null,"","/pattern/"+e.target.value);}}>{patterns.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></div></div>
    <div className={`interactive-canvas ${pattern.kind} ${isTouching?"is-touching":""}`} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);start(e);}} onPointerMove={e=>{if(isTouching)move(e);}} onPointerUp={stop} onPointerCancel={stop} role="application" aria-label="Interactive mouse control canvas"><div className="canvas-hint"><MousePointer2 size={17}/> TOUCH + DRAG TO MOVE</div><div className="canvas-cursor" style={{left:`${lastPoint.x}%`,top:`${lastPoint.y}%`}}><span/></div><div className="canvas-coordinates">{Math.round(lastPoint.x)} / {Math.round(lastPoint.y)}</div></div>
    <div className="pattern-toolbar"><div><span className={`tiny-status ${settings.connected?"connected":""}`}/>{settings.connected?"Relay connected":"Local preview · relay offline"}</div><div className="toolbar-actions"><label><Vibrate size={15}/> Vibration <input type="checkbox" checked={settings.vibration} onChange={e=>setSettings(s=>({...s,vibration:e.target.checked}))}/></label><button onClick={()=>setSettings(s=>({...s,pattern:patterns[(patterns.findIndex(p=>p.id===pattern.id)+1)%patterns.length].id}))}>Next pattern <ArrowLeft size={14} className="arrow-right"/></button></div></div>
  </div>;
}

export default function App(){
  const [settings,setSettings]=useState({pattern:"organic-flow",vibration:true,smoothing:true,connected:false});
  return <AppShell settings={settings} setSettings={setSettings} activePattern={settings.pattern}><Routes><Route path="/" element={<Dashboard settings={settings} setSettings={setSettings}/>}/><Route path="/pattern/:patternId" element={<PatternPage settings={settings} setSettings={setSettings}/>}/><Route path="*" element={<Dashboard settings={settings} setSettings={setSettings}/>}/></Routes></AppShell>;
}
