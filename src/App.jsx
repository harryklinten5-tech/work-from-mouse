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
 const [savedRecordings,setSavedRecordings]=useState(()=>{try{return JSON.parse(localStorage.getItem('wfm-recordings')||'[]')}catch{return []}});
 const [pattern,setPattern]=useState(patterns[0].id);const [vibration,setVibration]=useState(true);const [smoothing,setSmoothing]=useState(true);const [menu,setMenu]=useState(false);const [session,setSession]=useState(makeSession);const navigate=useNavigate();
 const selected=patterns.find(p=>p.id===pattern);
 const playerUrl=`${window.location.origin}/pattern/${pattern}?session=${session}&smooth=${smoothing}&vibration=${vibration}`;
 const controllerUrl=`${window.location.origin}/control/${session}?vibration=${vibration}`;
 const copy=async value=>{try{await navigator.clipboard.writeText(value);}catch{}};
 return <div className="page dashboard-page">
  <div className="eyebrow">VISUAL MOUSE JIGGLER</div>
  <section className="hero"><div><h1>A visible mouse<br/><em>movement simulator.</em></h1><p>Make mouse movement visible on your computer with a continuously moving geometric pattern. Pair your phone as a controller, press Play on the PC, and move your finger to guide the on-screen pattern and simulated pointer.</p><div className="hero-buttons"><button className="primary-button" onClick={()=>navigate(playerUrl)}><Play size={16} fill="currentColor"/> Open PC player</button><button className="text-button" onClick={()=>copy(controllerUrl)}><Copy size={15}/> Copy phone link</button></div><div className="connection-note">Visual-only simulation: it does not move your system cursor, send physical mouse input, or prevent your computer from sleeping.</div></div><div className="hero-art"><PatternArt kind={selected.kind}/><div className="art-label"><span>LIVE PATTERN</span><span>{selected.name}</span></div></div></section>
  <section className="setup-section"><div className="section-head"><div><div className="eyebrow">SESSION SETUP</div></div><div className="menu-wrap"><button className="icon-button" onClick={()=>setMenu(v=>!v)}><Settings2 size={16}/> Controls <ChevronDown size={14}/></button>{menu&&<div className="control-menu"><div className="menu-heading">Experience controls</div><label className="menu-toggle"><span><Vibrate size={15}/> Vibration feedback</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><label className="menu-toggle"><span><Zap size={15}/> Smooth movement</span><input type="checkbox" checked={smoothing} onChange={e=>setSmoothing(e.target.checked)}/></label><div className="menu-label">Pattern</div>{patterns.map(p=><button key={p.id} className={p.id===pattern?"pattern-option selected":"pattern-option"} onClick={()=>{setPattern(p.id);setMenu(false)}}>{p.name}{p.id===pattern&&<Check size={14}/>}</button>)}</div>}</div></div>
  <div className="session-grid"><article className="setup-card"><div className="card-icon"><Wifi size={18}/></div><span className="step">01 / PC DISPLAY</span><h3>Open the player</h3><p>Keep this page open on your PC. The full-screen pattern visibly moves with a simulated pointer, creating an on-screen mouse-jiggler effect.</p><button className="card-action" onClick={()=>navigate(playerUrl)}>Open player ↗</button></article><article className="setup-card"><div className="card-icon"><Smartphone size={18}/></div><span className="step">02 / PHONE CONTROLLER</span><h3>Connect your phone</h3><p>Open the controller link on your phone. Touch and move across the pad to guide the visible movement on your PC.</p><div className="session-code">{session}<button onClick={()=>copy(session)} aria-label="Copy session code"><Copy size={14}/></button></div><button className="card-action" onClick={()=>copy(controllerUrl)}>Copy controller link ↗</button></article></div></section>
  <section className="recordings-section"><div className="section-head"><div><div className="eyebrow">CUSTOM MOVEMENT RECORDINGS</div><h2>Your movement patterns</h2></div><NavLink className="primary-button" to={"/record/"+pattern+"?session="+session}>Record a pattern</NavLink></div>{savedRecordings.length?savedRecordings.map(item=><article className="saved-recording" key={item.id}><strong>{item.name}</strong><small>{item.patternName} · {item.points.length} movement points</small></article>):<p>No saved movements yet. Open the recorder to capture a movement path, then save it to replay on the PC display.</p>}</section><div className="pattern-strip"><span className="eyebrow">PATTERN PREVIEW</span><div className="pattern-picker">{patterns.map(p=><button key={p.id} onClick={()=>setPattern(p.id)} className={pattern===p.id?"pattern-tile active":"pattern-tile"}><PatternArt kind={p.kind}/><span>{p.name}</span></button>)}</div></div>
 </div>;
}

function Player(){
 const {patternId}=useParams();const [params]=useSearchParams();const sessionId=params.get("session")||"";
 const [patternIndex,setPatternIndex]=useState(Math.max(0,patterns.findIndex(p=>p.id===patternId)));
 const pattern=patterns[patternIndex]||patterns[0];
 const [playing,setPlaying]=useState(false);const [cursor,setCursor]=useState({x:50,y:50});const [offset,setOffset]=useState({x:0,y:0});const [smooth,setSmooth]=useState(()=>params.get("smooth")!=="false");const [vibration,setVibration]=useState(()=>params.get("vibration")!=="false");const [motion,setMotion]=useState("random");const [controlsVisible,setControlsVisible]=useState(true);
 const [scrollShift,setScrollShift]=useState(0);
 const [savedRecordings,setSavedRecordings]=useState(()=>{try{return JSON.parse(localStorage.getItem("wfm-recordings")||"[]").filter(item=>item.patternId===patternId)}catch{return []}});
 const [selectedRecording,setSelectedRecording]=useState("");
 const savedReplayFrame=useRef(0);
 const {status,send}=useRelay(sessionId,"display",msg=>{
  if(msg.type==="pointer:move"&&playing){setCursor({x:msg.x*100,y:msg.y*100});setOffset({x:(msg.x-.5)*34,y:(msg.y-.5)*34});}
  if(msg.type==="player:state")setPlaying(Boolean(msg.playing));
 });
 useEffect(()=>{if(!controlsVisible)return;const timer=setTimeout(()=>setControlsVisible(false),5000);return()=>clearTimeout(timer);},[controlsVisible]);
 useEffect(()=>{const refresh=()=>{try{const all=JSON.parse(localStorage.getItem("wfm-recordings")||"[]");setSavedRecordings(Array.isArray(all)?all.filter(item=>item.patternId===pattern.id):[]);}catch{setSavedRecordings([]);}};refresh();window.addEventListener("storage",refresh);return()=>window.removeEventListener("storage",refresh);},[pattern.id]);
 useEffect(()=>{setSelectedRecording("");},[pattern.id]);
 const reveal=()=>setControlsVisible(true);
 const toggle=()=>{const next=!playing;setPlaying(next);send({type:"player:state",playing:next});reveal();};
 const changePattern=e=>{setPatternIndex(Number(e.target.value));reveal();};
 const playSavedRecording=id=>{const item=savedRecordings.find(recording=>recording.id===id);if(!item?.points?.length)return;cancelAnimationFrame(savedReplayFrame.current);let index=0;const origin=performance.now();const tick=()=>{const elapsed=performance.now()-origin;while(index<item.points.length&&item.points[index].t<=elapsed){const point=item.points[index];setOffset(p=>({x:p.x+point.x,y:p.y+point.y}));index++;}if(index<item.points.length)savedReplayFrame.current=requestAnimationFrame(tick);};setPlaying(true);send({type:"player:state",playing:true});savedReplayFrame.current=requestAnimationFrame(tick);reveal();};
 useEffect(()=>()=>cancelAnimationFrame(savedReplayFrame.current),[]);
 const onScroll=e=>setScrollShift(e.currentTarget.scrollTop);
 return <main className="immersive-player scrollable-player" onScroll={onScroll} onPointerMove={reveal} onClick={reveal}>
  <section className="immersive-stage">
   <div className={`immersive-pattern ${pattern.kind} playing ${playing?"":"paused"} path-${motion}`} style={{"--move-x":smooth?`${offset.x}px`:"0px","--move-y":smooth?`${offset.y-scrollShift*.35}px`:`${-scrollShift*.35}px`}}><PatternArt kind={pattern.kind}/></div>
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
  <div className="scroll-track" aria-hidden="true"/>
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
