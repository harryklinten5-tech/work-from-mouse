import { useEffect, useRef, useState } from "react";
import { NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, ChevronDown, Copy, MousePointer2, Pause, Play, Settings2, Smartphone, Vibrate, Wifi, Zap } from "lucide-react";

const patterns=[
 {id:"organic-flow",name:"Organic flow",kind:"organic",detail:"Fluid maze-like lines"},
 {id:"diamond-grid",name:"Diamond grid",kind:"diamond",detail:"Repeating angular geometry"},
 {id:"concentric",name:"Concentric",kind:"concentric",detail:"Nested optical rings"},
 {id:"crosshatch",name:"Crosshatch",kind:"crosshatch",detail:"Interlocking geometric paths"},
];
const WS_URL=import.meta.env.VITE_WS_URL||"ws://localhost:8787";
const makeSession=()=>Math.random().toString(36).slice(2,8).toUpperCase();

function useRelay(sessionId,role,onMessage){
 const socket=useRef(null); const callback=useRef(onMessage); callback.current=onMessage;
 const [status,setStatus]=useState("connecting");
 useEffect(()=>{
  if(!sessionId){setStatus("missing");return;}
  let ws;try{ws=new WebSocket(WS_URL);socket.current=ws;
   ws.onopen=()=>{setStatus("connected");ws.send(JSON.stringify({type:"session:join",sessionId,role}));};
   ws.onmessage=e=>{try{callback.current?.(JSON.parse(e.data));}catch{}};
   ws.onerror=()=>setStatus("error");ws.onclose=()=>setStatus("disconnected");
  }catch{setStatus("error");}
  return()=>{ws?.close();socket.current=null;};
 },[sessionId,role]);
 const send=payload=>{if(socket.current?.readyState===WebSocket.OPEN)socket.current.send(JSON.stringify({sessionId,...payload}));};
 return {status,send};
}

function Header({children}){return <header className="topbar"><NavLink to="/" className="brand"><span className="brand-mark"><MousePointer2 size={18}/></span>work<span className="brand-light">from</span>mouse</NavLink>{children}</header>;}
function PatternArt({kind}){return <div className={`pattern-art ${kind}`} aria-hidden="true"/>;}
function Status({status}){return <span className="live-status"><i className={status==="connected"?"online":""}/>{status==="connected"?"Connected to session":status==="connecting"?"Connecting…":status==="error"?"Relay unavailable":"Waiting for relay"}</span>;}

function Dashboard(){
 const [pattern,setPattern]=useState(patterns[0].id);const [vibration,setVibration]=useState(true);const [smoothing,setSmoothing]=useState(true);const [menu,setMenu]=useState(false);const [session,setSession]=useState(makeSession);const navigate=useNavigate();
 const selected=patterns.find(p=>p.id===pattern);
 const playerUrl=`${window.location.origin}/pattern/${pattern}?session=${session}`;
 const controllerUrl=`${window.location.origin}/control/${session}`;
 const copy=async value=>{try{await navigator.clipboard.writeText(value);}catch{}};
 return <div className="page dashboard-page">
  <div className="eyebrow">A TWO-SCREEN VISUAL EXPERIENCE</div>
  <section className="hero"><div><h1>Move your finger.<br/><em>Move the pattern.</em></h1><p>Pair your phone with this screen. Press Play on the computer, then move your finger on the phone to move the geometric pattern and its simulated cursor here.</p><div className="hero-buttons"><button className="primary-button" onClick={()=>navigate(`/pattern/${pattern}?session=${session}`)}><Play size={16} fill="currentColor"/> Open PC player</button><button className="text-button" onClick={()=>copy(controllerUrl)}><Copy size={15}/> Copy phone link</button></div><div className="connection-note">No physical mouse or desktop cursor control — this is an on-page simulation.</div></div><div className="hero-art"><PatternArt kind={selected.kind}/><div className="art-label"><span>LIVE PATTERN</span><span>{selected.name}</span></div></div></section>
  <section className="setup-section"><div className="section-head"><div><div className="eyebrow">SESSION SETUP</div><h2>One session. Two screens.</h2></div><div className="menu-wrap"><button className="icon-button" onClick={()=>setMenu(v=>!v)}><Settings2 size={16}/> Controls <ChevronDown size={14}/></button>{menu&&<div className="control-menu"><div className="menu-heading">Experience controls</div><label className="menu-toggle"><span><Vibrate size={15}/> Vibration feedback</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><label className="menu-toggle"><span><Zap size={15}/> Smooth movement</span><input type="checkbox" checked={smoothing} onChange={e=>setSmoothing(e.target.checked)}/></label><div className="menu-label">Pattern</div>{patterns.map(p=><button key={p.id} className={p.id===pattern?"pattern-option selected":"pattern-option"} onClick={()=>{setPattern(p.id);setMenu(false)}}>{p.name}{p.id===pattern&&<Check size={14}/>}</button>)}</div>}</div></div>
  <div className="session-grid"><article className="setup-card"><div className="card-icon"><Wifi size={18}/></div><span className="step">01 / PC DISPLAY</span><h3>Open the player</h3><p>Keep this browser tab open on your computer. It displays the animated pattern and simulated cursor.</p><button className="card-action" onClick={()=>navigate(`/pattern/${pattern}?session=${session}`)}>Open player ↗</button></article><article className="setup-card"><div className="card-icon"><Smartphone size={18}/></div><span className="step">02 / PHONE CONTROLLER</span><h3>Connect your phone</h3><p>Open this link on your mobile browser. Use the same session code on both screens.</p><div className="session-code">{session}<button onClick={()=>copy(session)} aria-label="Copy session code"><Copy size={14}/></button></div><button className="card-action" onClick={()=>copy(controllerUrl)}>Copy controller link ↗</button></article></div></section>
  <div className="pattern-strip"><span className="eyebrow">PATTERN PREVIEW</span><div className="pattern-picker">{patterns.map(p=><button key={p.id} onClick={()=>setPattern(p.id)} className={pattern===p.id?"pattern-tile active":"pattern-tile"}><PatternArt kind={p.kind}/><span>{p.name}</span></button>)}</div></div>
 </div>;
}

function Player(){
 const {patternId}=useParams();const [params]=useSearchParams();const sessionId=params.get("session")||"";
 const pattern=patterns.find(p=>p.id===patternId)||patterns[0];
 const [playing,setPlaying]=useState(false);const [cursor,setCursor]=useState({x:50,y:50});const [offset,setOffset]=useState({x:0,y:0});const [smooth,setSmooth]=useState(true);const [vibration,setVibration]=useState(true);const [menu,setMenu]=useState(false);const [motion,setMotion]=useState("random");
 const onMessage=msg=>{if(msg.type==="pointer:move"&&playing){setCursor({x:msg.x*100,y:msg.y*100});setOffset({x:(msg.x-.5)*34,y:(msg.y-.5)*34});}if(msg.type==="player:state")setPlaying(Boolean(msg.playing));};
 const {status,send}=useRelay(sessionId,"display",onMessage);
 const toggle=()=>{const next=!playing;setPlaying(next);send({type:"player:state",playing:next});};
 return <div className="player-page"><Header><div className="player-header-actions"><Status status={status}/><button className="icon-button" onClick={()=>setMenu(v=>!v)}><Settings2 size={16}/></button>{menu&&<div className="control-menu player-menu"><label className="menu-toggle"><span><Vibrate size={15}/> Vibration</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><label className="menu-toggle"><span><Zap size={15}/> Smooth movement</span><input type="checkbox" checked={smooth} onChange={e=>setSmooth(e.target.checked)}/></label><div className="menu-label">Pattern travel path</div><select className="motion-select" value={motion} onChange={e=>setMotion(e.target.value)}><option value="square">Square</option><option value="circle">Circle</option><option value="random">Random</option></select></div>}</div></Header>
 <main className="player-main"><div className="player-title"><NavLink to="/" className="back-link"><ArrowLeft size={14}/> Dashboard</NavLink><div className="eyebrow">PC DISPLAY / SESSION {sessionId||"MISSING"}</div><h1>{pattern.name}<em> in motion.</em></h1><p>Press Play here. Then move your finger on the connected phone to move this pattern and the simulated cursor.</p></div>
 <div className={`player-canvas ${pattern.kind} ${playing?"playing":""} path-${motion}`} style={{"--move-x":smooth?`${offset.x}px`:"0px","--move-y":smooth?`${offset.y}px`:"0px"}}><div className="canvas-pattern"><PatternArt kind={pattern.kind}/></div><div className="sim-cursor" style={{left:`${cursor.x}%`,top:`${cursor.y}%`}}><MousePointer2 size={25}/></div><div className="canvas-caption">VISUAL POINTER SIMULATION · NOT YOUR OS CURSOR</div>{!playing&&<div className="play-overlay"><div className="play-symbol"><Play size={25} fill="currentColor"/></div><h2>Ready when you are.</h2><p>Start the visual experience, then control it from your phone.</p><button className="primary-button" onClick={toggle}><Play size={16} fill="currentColor"/> Play pattern</button></div>}</div>
 <div className="player-bottom"><Status status={status}/><button className="primary-button" onClick={toggle}>{playing?<><Pause size={16}/> Pause</>:<><Play size={16} fill="currentColor"/> Play</>}</button></div>
 </main></div>;
}

function Controller(){
 const {sessionId}=useParams();const [playing,setPlaying]=useState(false);const [vibration,setVibration]=useState(true);const [last,setLast]=useState({x:.5,y:.5});
 const {status,send}=useRelay(sessionId,"controller",msg=>{if(msg.type==="player:state")setPlaying(Boolean(msg.playing));});
 const pointer=e=>{const r=e.currentTarget.getBoundingClientRect();const x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));const y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));setLast({x,y});if(playing)send({type:"pointer:move",x,y});};
 const down=e=>{e.currentTarget.setPointerCapture(e.pointerId);pointer(e);if(vibration&&navigator.vibrate)navigator.vibrate(8);};
 return <div className="controller-page"><Header><Status status={status}/></Header><main className="controller-main"><NavLink to="/" className="back-link"><ArrowLeft size={14}/> Dashboard</NavLink><div className="eyebrow">MOBILE CONTROLLER / {sessionId}</div><h1>Your finger<br/><em>is the pointer.</em></h1><p>Keep this page open. Move your finger in the pad to move the pattern and simulated cursor on the connected computer.</p><div className={`touch-pad ${playing?"active":""}`} onPointerDown={down} onPointerMove={e=>{if(e.buttons||e.pressure>0)pointer(e)}} onPointerUp={()=>{}} onPointerCancel={()=>{}}><div className="touch-pad-grid"/><div className="touch-dot" style={{left:`${last.x*100}%`,top:`${last.y*100}%`}}/><span>TOUCH + MOVE</span></div><div className="controller-state"><span>{playing?"PLAYER IS RUNNING":"WAITING FOR PLAY ON PC"}</span><i className={playing?"online":""}/></div><label className="haptic-toggle"><span><Vibrate size={16}/> Vibration feedback</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><div className="controller-tip">Tip: use the whole pad like a trackpad. Keep both devices connected to the internet.</div></main></div>;
}
export default function App(){return <Routes><Route path="/" element={<Dashboard/>}/><Route path="/pattern/:patternId" element={<Player/>}/><Route path="/control/:sessionId" element={<Controller/>}/><Route path="*" element={<Dashboard/>}/></Routes>;}
