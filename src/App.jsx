import { useEffect, useRef, useState } from "react";
import { NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check, ChevronDown, Copy, MousePointer2, Pause, Play, Settings2, Smartphone, Vibrate, Wifi, Zap } from "lucide-react";

const patterns=[
 {id:"organic-flow",name:"Organic flow",kind:"organic",detail:"Fluid maze-like lines"},
 {id:"diamond-grid",name:"Diamond grid",kind:"diamond",detail:"Repeating angular geometry"},
 {id:"concentric",name:"Concentric",kind:"concentric",detail:"Nested optical rings"},
 {id:"crosshatch",name:"Crosshatch",kind:"crosshatch",detail:"Interlocking geometric paths"},
 {id:"maze-flow",name:"Maze flow",kind:"maze",detail:"Hand-drawn labyrinth lines"},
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
 const [savedRecordings,setSavedRecordings]=useState(()=>{try{return JSON.parse(localStorage.getItem('wfm-recordings')||'[]')}catch{return []}});
 const [pattern,setPattern]=useState(patterns[0].id);const [vibration,setVibration]=useState(true);const [smoothing,setSmoothing]=useState(true);const [menu,setMenu]=useState(false);const [session,setSession]=useState(makeSession);const navigate=useNavigate();
 const selected=patterns.find(p=>p.id===pattern);
 const playerUrl=`/pattern/${pattern}?session=${session}&smooth=${smoothing}&vibration=${vibration}`;
 const controllerUrl=`${window.location.origin}/control/${session}?vibration=${vibration}`;
 const copy=async value=>{try{await navigator.clipboard.writeText(value);}catch{}};
 return <div className="dashboard-shell">
  <Header><span className="header-caption">A VISUAL MOVEMENT STUDIO</span></Header>
  <main className="page dashboard-page">
   <section className="hero">
    <div className="hero-copy">
     <div className="eyebrow"><span className="eyebrow-dot"/> VISUAL MOUSE JIGGLER · BROWSER EXPERIENCE</div>
     <h1>Movement you<br/>can <em>see.</em></h1>
     <p className="hero-lede"><strong>Work From Mouse</strong> is a visual mouse movement simulator. Turn your PC browser into an immersive canvas of moving geometric patterns, then use your phone to guide the on-screen pattern and simulated pointer.</p>
     <div className="hero-buttons"><button className="primary-button" onClick={()=>navigate(playerUrl)}><Play size={16} fill="currentColor"/> Launch Pattern Player <span className="button-arrow">↗</span></button><button className="text-button" onClick={()=>copy(controllerUrl)}><Copy size={15}/> Copy phone controller link</button></div>
     <div className="hero-note"><span className="note-icon"><Check size={13}/></span><span>Designed for your browser. No system-level mouse control.</span></div>
    </div>
    <div className="hero-visual">
     <div className="visual-topline"><span>WORK FROM MOUSE / 01</span><span className="visual-live"><i/> LIVE PREVIEW</span></div>
     <div className="hero-art"><PatternArt kind={selected.kind}/><div className="art-crosshair">+</div><div className="art-label"><span>SELECTED PATTERN</span><span>{selected.name}</span></div></div>
     <div className="visual-foot"><span>GEOMETRIC MOTION SYSTEM</span><span>01 — 04</span></div>
    </div>
   </section>
   <section className="pattern-section"><div className="section-heading"><div><div className="eyebrow">01 / THE CANVAS</div><h2>Choose your visual rhythm.</h2></div><p>Pick a pattern to preview it, then launch the full-screen player.</p></div>
    <div className="pattern-picker">{patterns.map((p,i)=><button key={p.id} onClick={()=>setPattern(p.id)} className={pattern===p.id?"pattern-tile active":"pattern-tile"}><div className="tile-index">0{i+1}</div><PatternArt kind={p.kind}/><span><strong>{p.name}</strong><small>{p.detail}</small></span><i className="tile-arrow">↗</i></button>)}</div>
   </section>
   <section className="how-section"><div className="eyebrow">02 / TWO SCREENS, ONE SESSION</div><h2>Your phone becomes the controller.</h2><div className="how-grid"><article><span>01</span><h3>Open the player</h3><p>Launch the pattern on your computer in an immersive, full-screen view.</p></article><article><span>02</span><h3>Pair your phone</h3><p>Copy the controller link and open it on your phone using the same session.</p></article><article><span>03</span><h3>Guide the motion</h3><p>Press Play, then touch and move to guide the visible pattern and simulated pointer.</p></article></div></section>
   <footer className="dashboard-footer"><span>WORK FROM MOUSE</span><span>VISUAL-ONLY · BUILT FOR THE BROWSER</span></footer>
  </main>
 </div>;
}

function Player(){
 const {patternId}=useParams();const [params]=useSearchParams();const sessionId=params.get("session")||"";
 const [patternIndex,setPatternIndex]=useState(Math.max(0,patterns.findIndex(p=>p.id===patternId)));
 const pattern=patterns[patternIndex]||patterns[0];
 const [playing,setPlaying]=useState(false);const [cursor,setCursor]=useState({x:50,y:50});const [offset,setOffset]=useState({x:0,y:0});const [smooth,setSmooth]=useState(()=>params.get("smooth")!=="false");const [vibration,setVibration]=useState(()=>params.get("vibration")!=="false");const [motion,setMotion]=useState("random");const [controlsVisible,setControlsVisible]=useState(true);
 const [isTouchDevice,setIsTouchDevice]=useState(false);
 const touchOrigin=useRef(null);
 const [savedRecordings,setSavedRecordings]=useState(()=>{try{return JSON.parse(localStorage.getItem("wfm-recordings")||"[]").filter(item=>item.patternId===patternId)}catch{return []}});
 const [selectedRecording,setSelectedRecording]=useState("");
 const savedReplayFrame=useRef(0);
 const {status,send}=useRelay(sessionId,"display",msg=>{
  if(msg.type==="pointer:move"&&playing){setCursor({x:msg.x*100,y:msg.y*100});setOffset({x:(msg.x-.5)*34,y:(msg.y-.5)*34});}
  if(msg.type==="player:state")setPlaying(Boolean(msg.playing));
 });
 useEffect(()=>{const query=window.matchMedia("(pointer: coarse)");const update=()=>setIsTouchDevice(query.matches);update();query.addEventListener?.("change",update);return()=>query.removeEventListener?.("change",update);},[]);
 useEffect(()=>{if(!controlsVisible||isTouchDevice)return;const timer=setTimeout(()=>setControlsVisible(false),5000);return()=>clearTimeout(timer);},[controlsVisible,isTouchDevice]);
 useEffect(()=>{const refresh=()=>{try{const all=JSON.parse(localStorage.getItem("wfm-recordings")||"[]");setSavedRecordings(Array.isArray(all)?all.filter(item=>item.patternId===pattern.id):[]);}catch{setSavedRecordings([]);}};refresh();window.addEventListener("storage",refresh);return()=>window.removeEventListener("storage",refresh);},[pattern.id]);
 useEffect(()=>{setSelectedRecording("");},[pattern.id]);
 const reveal=()=>setControlsVisible(true);
 const toggle=()=>{const next=!playing;setPlaying(next);send({type:"player:state",playing:next});reveal();};
 const changePattern=e=>{setPatternIndex(Number(e.target.value));reveal();};
 const playSavedRecording=id=>{const item=savedRecordings.find(recording=>recording.id===id);if(!item?.points?.length)return;cancelAnimationFrame(savedReplayFrame.current);let index=0;const origin=performance.now();const tick=()=>{const elapsed=performance.now()-origin;while(index<item.points.length&&item.points[index].t<=elapsed){const point=item.points[index];setOffset(p=>({x:p.x+point.x,y:p.y+point.y}));index++;}if(index<item.points.length)savedReplayFrame.current=requestAnimationFrame(tick);};setPlaying(true);send({type:"player:state",playing:true});savedReplayFrame.current=requestAnimationFrame(tick);reveal();};
 useEffect(()=>()=>cancelAnimationFrame(savedReplayFrame.current),[]);
 const onWheel=e=>{e.preventDefault();setOffset(p=>({x:p.x-e.deltaX,y:p.y-e.deltaY}));reveal();};
 const onTouchStart=e=>{const t=e.touches[0];touchOrigin.current={x:t.clientX,y:t.clientY};reveal();};
 const onTouchMove=e=>{if(!touchOrigin.current)return;const t=e.touches[0];const dx=t.clientX-touchOrigin.current.x,dy=t.clientY-touchOrigin.current.y;touchOrigin.current={x:t.clientX,y:t.clientY};setOffset(p=>({x:p.x+dx,y:p.y+dy}));reveal();};
 return <main className="immersive-player scrollable-player" onWheel={onWheel} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={()=>{touchOrigin.current=null;}} onPointerMove={reveal} onClick={reveal}>
  <section className="immersive-stage">
   <div className={`immersive-pattern ${pattern.kind} playing ${playing?"":"paused"} path-${motion}`} style={{"--move-x":smooth?`${offset.x}px`:"0px","--move-y":smooth?`${offset.y}px`:`${offset.y}px`}}><PatternArt kind={pattern.kind}/></div>
   <div className="immersive-cursor" style={{left:`${cursor.x}%`,top:`${cursor.y}%`}}><MousePointer2 size={26}/></div>
   <div className={`immersive-controls ${controlsVisible?"visible":"hidden"}`} onPointerMove={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
    <NavLink to="/" className="immersive-control" aria-label="Back to dashboard" title="Back"><ArrowLeft size={19}/></NavLink>
    <select aria-label="Choose pattern" value={patternIndex} onChange={changePattern}>{patterns.map((p,i)=><option value={i} key={p.id}>{p.name}</option>)}</select>
    <select aria-label="Pattern movement path" value={motion} onChange={e=>setMotion(e.target.value)}><option value="square">Square</option><option value="circle">Circle</option><option value="random">Random</option></select>
    <select aria-label="Saved recordings" value={selectedRecording} onChange={e=>{setSelectedRecording(e.target.value);if(e.target.value)playSavedRecording(e.target.value);}}><option value="">Saved recordings</option>{savedRecordings.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select>
    <button type="button" className="immersive-control play-control" onClick={toggle} aria-label={playing?"Pause pattern":"Play pattern"} title={playing?"Pause pattern":"Play pattern"}>{playing?<Pause size={20}/>:<Play size={20} fill="currentColor"/>}</button>

    <button className="immersive-control" onClick={()=>setSmooth(v=>!v)} aria-label="Toggle smooth movement" title="Smooth movement"><Zap size={18} color={smooth?"#fff":"#888"}/></button>
    <button className="immersive-control" onClick={()=>setVibration(v=>!v)} aria-label="Toggle vibration" title="Vibration"><Vibrate size={18} color={vibration?"#fff":"#888"}/></button>
    <span className={`immersive-connection ${status==="connected"?"online":""}`} title={status}/>
   </div>

  </section>
 </main>;
}

function Recorder(){
 const {patternId}=useParams(); const selected=patterns.find(p=>p.id===patternId)||patterns[0];
 const [points,setPoints]=useState([]),[recording,setRecording]=useState(false),[name,setName]=useState('My pattern movement'),[position,setPosition]=useState({x:0,y:0}),[saved,setSaved]=useState(false);
 const area=useRef(null),started=useRef(0),lastPointer=useRef(null),replayFrame=useRef(0);
 const move=(x,y)=>{setPosition(p=>({x:p.x+x,y:p.y+y}));if(recording)setPoints(p=>[...p,{x,y,t:performance.now()-started.current}]);};
 const wheel=e=>{e.preventDefault();move(-e.deltaX,-e.deltaY)};
 const down=e=>{area.current?.setPointerCapture(e.pointerId);lastPointer.current={x:e.clientX,y:e.clientY};};
 const drag=e=>{if(!recording||!lastPointer.current)return;const dx=e.clientX-lastPointer.current.x,dy=e.clientY-lastPointer.current.y;lastPointer.current={x:e.clientX,y:e.clientY};move(dx,dy);};
 const up=()=>{lastPointer.current=null;};
 const start=()=>{cancelAnimationFrame(replayFrame.current);setPoints([]);setSaved(false);started.current=performance.now();setRecording(true);};
 const stop=()=>{setRecording(false);lastPointer.current=null;};
 const save=()=>{if(!points.length||saved)return;let all=[];try{const parsed=JSON.parse(localStorage.getItem('wfm-recordings')||'[]');all=Array.isArray(parsed)?parsed:[]}catch{};const item={id:crypto.randomUUID(),name:name.trim()||'Untitled movement',patternId,patternName:selected.name,points,createdAt:Date.now()};localStorage.setItem('wfm-recordings',JSON.stringify([item,...all]));setSaved(true)};
 const replay=()=>{if(!points.length)return;cancelAnimationFrame(replayFrame.current);let i=0;const origin=performance.now();const tick=()=>{const elapsed=performance.now()-origin;while(i<points.length&&points[i].t<=elapsed){const point=points[i];setPosition(p=>({x:p.x+point.x,y:p.y+point.y}));i++;}if(i<points.length)replayFrame.current=requestAnimationFrame(tick)};replayFrame.current=requestAnimationFrame(tick)};
 useEffect(()=>()=>cancelAnimationFrame(replayFrame.current),[]);
 return <main className='recorder-page'><div className='recorder-stage' ref={area} onWheel={wheel} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}><div className={'recorder-pattern '+selected.kind} style={{transform:'translate('+position.x+'px,'+position.y+'px)'}}><PatternArt kind={selected.kind}/></div><div className='recorder-hint'>{recording?'RECORDING — CLICK STOP WHEN FINISHED':'SCROLL OR DRAG TO RECORD A MOVEMENT PATH'}</div></div><header className='recorder-toolbar'><NavLink to='/' className='immersive-control'><ArrowLeft size={18}/></NavLink><input value={name} onChange={e=>setName(e.target.value)} aria-label='Recording name'/><button className='immersive-control play-control' onClick={recording?stop:start}>{recording?'Stop':'Record'}</button><button className='immersive-control' onClick={replay} disabled={!points.length||recording}>Replay</button><button className='immersive-control' onClick={save} disabled={!points.length||recording||saved}>Save</button>{saved&&<span>SAVED</span>}</header></main>;
}

function Controller(){
 const {sessionId}=useParams();const [params]=useSearchParams();const [playing,setPlaying]=useState(false);const [vibration,setVibration]=useState(()=>params.get("vibration")!=="false");const [last,setLast]=useState({x:.5,y:.5});
 const {status,send}=useRelay(sessionId,"controller",msg=>{if(msg.type==="player:state")setPlaying(Boolean(msg.playing));});
 const pointer=e=>{const r=e.currentTarget.getBoundingClientRect();const x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));const y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));setLast({x,y});if(playing)send({type:"pointer:move",x,y});};
 const down=e=>{e.currentTarget.setPointerCapture(e.pointerId);pointer(e);if(vibration&&navigator.vibrate)navigator.vibrate(8);};
 return <div className="controller-page"><Header><Status status={status}/></Header><main className="controller-main"><NavLink to="/" className="back-link"><ArrowLeft size={14}/> Dashboard</NavLink><div className="eyebrow">MOBILE CONTROLLER / {sessionId}</div><h1>Control the<br/><em>visible movement.</em></h1><p>Keep this page open as your remote controller. Touch and move in the pad to guide the geometric pattern and simulated pointer on the connected PC display.</p><div className={`touch-pad ${playing?"active":""}`} onPointerDown={down} onPointerMove={e=>{if(e.buttons>0||e.pointerType==="touch")pointer(e)}} onPointerUp={()=>{}} onPointerCancel={()=>{}}><div className="touch-pad-grid"/><div className="touch-dot" style={{left:`${last.x*100}%`,top:`${last.y*100}%`}}/><span>TOUCH + MOVE</span></div><div className="controller-state"><span>{playing?"PLAYER IS RUNNING":"WAITING FOR PC DISPLAY"}</span><i className={playing?"online":""}/></div><label className="haptic-toggle"><span><Vibrate size={16}/> Vibration feedback</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><div className="controller-tip">Use the whole pad like a trackpad. This controls only the visual pattern and simulated pointer inside the Work From Mouse page—not your computer’s actual mouse.</div></main></div>;
}
export default function App(){return <Routes><Route path="/" element={<Dashboard/>}/><Route path="/pattern/:patternId" element={<Player/>}/><Route path="/control/:sessionId" element={<Controller/>}/><Route path="/record/:patternId" element={<Recorder/>}/><Route path="*" element={<Dashboard/>}/></Routes>;}
