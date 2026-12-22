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
 const playerUrl=`${window.location.origin}/pattern/${pattern}?session=${session}`;
 const controllerUrl=`${window.location.origin}/control/${session}`;
 const copy=async value=>{try{await navigator.clipboard.writeText(value);}catch{}};
 return <div className="page dashboard-page">
  <div className="eyebrow">A TWO-SCREEN VISUAL EXPERIENCE</div>
  <section className="hero"><div><h1>Move your finger.<br/><em>Move the pattern.</em></h1><p>Pair your phone with this screen. Press Play on the computer, then move your finger on the phone to move the geometric pattern and its simulated cursor here.</p><div className="hero-buttons"><button className="primary-button" onClick={()=>navigate(`/pattern/${pattern}?session=${session}`)}><Play size={16} fill="currentColor"/> Open PC player</button><button className="text-button" onClick={()=>copy(controllerUrl)}><Copy size={15}/> Copy phone link</button></div><div className="connection-note">No physical mouse or desktop cursor control — this is an on-page simulation.</div></div><div className="hero-art"><PatternArt kind={selected.kind}/><div className="art-label"><span>LIVE PATTERN</span><span>{selected.name}</span></div></div></section>
  <section className="setup-section"><div className="section-head"><div><div className="eyebrow">SESSION SETUP</div><h2>One session. Two screens.</h2></div><div className="menu-wrap"><button className="icon-button" onClick={()=>setMenu(v=>!v)}><Settings2 size={16}/> Controls <ChevronDown size={14}/></button>{menu&&<div className="control-menu"><div className="menu-heading">Experience controls</div><label className="menu-toggle"><span><Vibrate size={15}/> Vibration feedback</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><label className="menu-toggle"><span><Zap size={15}/> Smooth movement</span><input type="checkbox" checked={smoothing} onChange={e=>setSmoothing(e.target.checked)}/></label><div className="menu-label">Pattern</div>{patterns.map(p=><button key={p.id} className={p.id===pattern?"pattern-option selected":"pattern-option"} onClick={()=>{setPattern(p.id);setMenu(false)}}>{p.name}{p.id===pattern&&<Check size={14}/>}</button>)}</div>}</div></div>
  <div className="session-grid"><article className="setup-card"><div className="card-icon"><Wifi size={18}/></div><span className="step">01 / PC DISPLAY</span><h3>Open the player</h3><p>Keep this browser tab open on your computer. It displays the animated pattern and simulated cursor.</p><button className="card-action" onClick={()=>navigate(`/pattern/${pattern}?session=${session}`)}>Open player ↗</button></article><article className="setup-card"><div className="card-icon"><Smartphone size={18}/></div><span className="step">02 / PHONE CONTROLLER</span><h3>Connect your phone</h3><p>Open this link on your mobile browser. Use the same session code on both screens.</p><div className="session-code">{session}<button onClick={()=>copy(session)} aria-label="Copy session code"><Copy size={14}/></button></div><button className="card-action" onClick={()=>copy(controllerUrl)}>Copy controller link ↗</button></article></div></section>
  <section className="recordings-section"><div className="section-head"><div><div className="eyebrow">CUSTOM MOVEMENTS</div><h2>Recorded patterns</h2></div><NavLink className="primary-button" to={"/record/"+pattern+"?session="+session}>Record a pattern</NavLink></div>{savedRecordings.length?savedRecordings.map(item=><article className="saved-recording" key={item.id}><strong>{item.name}</strong><small>{item.patternName} · {item.points.length} movement points</small></article>):<p>No recordings yet. Create a custom movement to see it here.</p>}</section><div className="pattern-strip"><span className="eyebrow">PATTERN PREVIEW</span><div className="pattern-picker">{patterns.map(p=><button key={p.id} onClick={()=>setPattern(p.id)} className={pattern===p.id?"pattern-tile active":"pattern-tile"}><PatternArt kind={p.kind}/><span>{p.name}</span></button>)}</div></div>
 </div>;
}

function Player(){
 const {patternId}=useParams();const [params]=useSearchParams();const sessionId=params.get("session")||"";
 const [patternIndex,setPatternIndex]=useState(Math.max(0,patterns.findIndex(p=>p.id===patternId)));
 const pattern=patterns[patternIndex]||patterns[0];
 const [playing,setPlaying]=useState(false);const [cursor,setCursor]=useState({x:50,y:50});const [offset,setOffset]=useState({x:0,y:0});const [smooth,setSmooth]=useState(true);const [vibration,setVibration]=useState(true);const [motion,setMotion]=useState("random");const [controlsVisible,setControlsVisible]=useState(true);
 const [scrollShift,setScrollShift]=useState(0);const [recording,setRecording]=useState(false);const [recorded,setRecorded]=useState([]);const [replaying,setReplaying]=useState(false);const [savedRecordings,setSavedRecordings]=useState(()=>{try{return JSON.parse(localStorage.getItem("wfm-recordings")||"[]").filter(item=>item.patternId===patternId)}catch{return []}});const [showSaved,setShowSaved]=useState(false);
 const recordingRef=useRef(false);const startedAt=useRef(0);const replayFrame=useRef(0);
 const {status,send}=useRelay(sessionId,"display",msg=>{
  if(msg.type==="pointer:move"&&playing){const point={x:msg.x,y:msg.y};setCursor({x:msg.x*100,y:msg.y*100});setOffset({x:(msg.x-.5)*34,y:(msg.y-.5)*34});if(recordingRef.current)setRecorded(old=>[...old,{...point,t:performance.now()-startedAt.current}]);}
  if(msg.type==="player:state")setPlaying(Boolean(msg.playing));
 });
 useEffect(()=>{if(!controlsVisible)return;const timer=setTimeout(()=>setControlsVisible(false),5000);return()=>clearTimeout(timer);},[controlsVisible]);
 useEffect(()=>()=>cancelAnimationFrame(replayFrame.current),[]);
 const reveal=()=>setControlsVisible(true);
 const toggle=()=>{const next=!playing;setPlaying(next);send({type:"player:state",playing:next});reveal();};
 const changePattern=e=>{setPatternIndex(Number(e.target.value));reveal();};
 const startRecording=()=>{cancelAnimationFrame(replayFrame.current);setReplaying(false);setRecorded([]);startedAt.current=performance.now();recordingRef.current=true;setRecording(true);reveal();};
 const stopRecording=()=>{recordingRef.current=false;setRecording(false);reveal();};
 const replay=()=>{if(!recorded.length)return;setPlaying(true);send({type:"player:state",playing:true});setReplaying(true);reveal();const first=recorded[0].t,last=recorded[recorded.length-1].t;const origin=performance.now();const frame=()=>{const elapsed=performance.now()-origin+first;let i=0;while(i<recorded.length-1&&recorded[i+1].t<elapsed)i++;const a=recorded[i],b=recorded[Math.min(i+1,recorded.length-1)],ratio=b.t===a.t?0:Math.min(1,(elapsed-a.t)/(b.t-a.t));const x=a.x+(b.x-a.x)*ratio,y=a.y+(b.y-a.y)*ratio;setCursor({x:x*100,y:y*100});setOffset({x:(x-.5)*34,y:(y-.5)*34});if(elapsed<last){replayFrame.current=requestAnimationFrame(frame);}else{setReplaying(false);}};replayFrame.current=requestAnimationFrame(frame);};
 const onScroll=e=>setScrollShift(e.currentTarget.scrollTop);
 return <main className="immersive-player scrollable-player" onScroll={onScroll} onPointerMove={reveal} onClick={reveal}>
  <section className="immersive-stage">
   <div className={`immersive-pattern ${pattern.kind} playing ${playing?"":"paused"} path-${motion}`} style={{"--move-x":smooth?`${offset.x}px`:"0px","--move-y":smooth?`${offset.y-scrollShift*.35}px`:`${-scrollShift*.35}px`}}><PatternArt kind={pattern.kind}/></div>
   <div className="immersive-cursor" style={{left:`${cursor.x}%`,top:`${cursor.y}%`}}><MousePointer2 size={26}/></div>
   <div className={`immersive-controls ${controlsVisible?"visible":"hidden"}`} onPointerMove={e=>e.stopPropagation()} onClick={e=>e.stopPropagation()}>
    <NavLink to="/" className="immersive-control" aria-label="Back to dashboard" title="Back"><ArrowLeft size={19}/></NavLink>
    <select aria-label="Choose pattern" value={patternIndex} onChange={changePattern}>{patterns.map((p,i)=><option value={i} key={p.id}>{p.name}</option>)}</select>
    <select aria-label="Pattern movement path" value={motion} onChange={e=>setMotion(e.target.value)}><option value="square">Square</option><option value="circle">Circle</option><option value="random">Random</option></select>
    <button className="immersive-control play-control" onClick={toggle} aria-label={playing?"Pause":"Play"} title={playing?"Pause":"Play"}>{playing?<Pause size={20}/>:<Play size={20} fill="currentColor"/>}</button>
    <button className={`immersive-control ${recording?"recording-control":""}`} onClick={recording?stopRecording:startRecording} aria-label={recording?"Stop recording":"Record simulation"} title={recording?"Stop recording":"Record simulation"}>{recording?<span className="record-stop"/>:<span className="record-dot"/>}</button>
    <button className="immersive-control" onClick={replay} disabled={!recorded.length||recording||replaying} aria-label="Replay recording" title="Replay recording"><Play size={17}/></button><button className="immersive-control saved-toggle" onClick={()=>{try{setSavedRecordings(JSON.parse(localStorage.getItem("wfm-recordings")||"[]").filter(item=>item.patternId===patternId))}catch{setSavedRecordings([])}setShowSaved(v=>!v);reveal()}} title="Saved recordings">Saved ({savedRecordings.length})</button>
    <button className="immersive-control" onClick={()=>setSmooth(v=>!v)} aria-label="Toggle smooth movement" title="Smooth movement"><Zap size={18} color={smooth?"#fff":"#888"}/></button>
    <button className="immersive-control" onClick={()=>setVibration(v=>!v)} aria-label="Toggle vibration" title="Vibration"><Vibrate size={18} color={vibration?"#fff":"#888"}/></button>
    <span className={`immersive-connection ${status==="connected"?"online":""}`} title={status}/>
   </div>
   {recording&&<span className="recording-indicator"><i/>REC</span>}{showSaved&&<div className="player-saved-list">{savedRecordings.length?savedRecordings.map(item=><div className="player-saved-item" key={item.id}><span>{item.name}</span><button onClick={()=>{let i=0;const origin=performance.now();const tick=()=>{const elapsed=performance.now()-origin;while(i<item.points.length&&item.points[i].t<=elapsed){const point=item.points[i];setOffset(p=>({x:p.x+point.x,y:p.y+point.y}));i++;}if(i<item.points.length)replayFrame.current=requestAnimationFrame(tick);else setShowSaved(false);};replayFrame.current=requestAnimationFrame(tick);setPlaying(true);send({type:"player:state",playing:true});}}>Play</button></div>):<span>No saved recordings for this pattern.</span>}</div>}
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
 const save=()=>{if(!points.length)return;let all=[];try{all=JSON.parse(localStorage.getItem('wfm-recordings')||'[]')}catch{};const item={id:crypto.randomUUID(),name:name.trim()||'Untitled movement',patternId,patternName:selected.name,points,createdAt:Date.now()};localStorage.setItem('wfm-recordings',JSON.stringify([item,...all]));setSaved(true)};
 const replay=()=>{if(!points.length)return;cancelAnimationFrame(replayFrame.current);let i=0;const origin=performance.now();const tick=()=>{const elapsed=performance.now()-origin;while(i<points.length&&points[i].t<=elapsed){const point=points[i];setPosition(p=>({x:p.x+point.x,y:p.y+point.y}));i++;}if(i<points.length)replayFrame.current=requestAnimationFrame(tick)};replayFrame.current=requestAnimationFrame(tick)};
 useEffect(()=>()=>cancelAnimationFrame(replayFrame.current),[]);
 return <main className='recorder-page'><div className='recorder-stage' ref={area} onWheel={wheel} onPointerDown={down} onPointerMove={drag} onPointerUp={up} onPointerCancel={up}><div className={'recorder-pattern '+selected.kind} style={{transform:'translate('+position.x+'px,'+position.y+'px)'}}><PatternArt kind={selected.kind}/></div><div className='recorder-hint'>{recording?'RECORDING — CLICK STOP WHEN FINISHED':'SCROLL HORIZONTALLY / VERTICALLY OR DRAG'}</div></div><header className='recorder-toolbar'><NavLink to='/' className='immersive-control'><ArrowLeft size={18}/></NavLink><input value={name} onChange={e=>setName(e.target.value)} aria-label='Recording name'/><button className='immersive-control play-control' onClick={recording?stop:start}>{recording?'Stop':'Record'}</button><button className='immersive-control' onClick={replay} disabled={!points.length||recording}>Replay</button><button className='immersive-control' onClick={save} disabled={!points.length||recording}>Save</button>{saved&&<span>SAVED</span>}</header></main>;
}

function Controller(){
 const {sessionId}=useParams();const [playing,setPlaying]=useState(false);const [vibration,setVibration]=useState(true);const [last,setLast]=useState({x:.5,y:.5});
 const {status,send}=useRelay(sessionId,"controller",msg=>{if(msg.type==="player:state")setPlaying(Boolean(msg.playing));});
 const pointer=e=>{const r=e.currentTarget.getBoundingClientRect();const x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));const y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));setLast({x,y});if(playing)send({type:"pointer:move",x,y});};
 const down=e=>{e.currentTarget.setPointerCapture(e.pointerId);pointer(e);if(vibration&&navigator.vibrate)navigator.vibrate(8);};
 return <div className="controller-page"><Header><Status status={status}/></Header><main className="controller-main"><NavLink to="/" className="back-link"><ArrowLeft size={14}/> Dashboard</NavLink><div className="eyebrow">MOBILE CONTROLLER / {sessionId}</div><h1>Your finger<br/><em>is the pointer.</em></h1><p>Keep this page open. Move your finger in the pad to move the pattern and simulated cursor on the connected computer.</p><div className={`touch-pad ${playing?"active":""}`} onPointerDown={down} onPointerMove={e=>{if(e.buttons||e.pressure>0)pointer(e)}} onPointerUp={()=>{}} onPointerCancel={()=>{}}><div className="touch-pad-grid"/><div className="touch-dot" style={{left:`${last.x*100}%`,top:`${last.y*100}%`}}/><span>TOUCH + MOVE</span></div><div className="controller-state"><span>{playing?"PLAYER IS RUNNING":"WAITING FOR PLAY ON PC"}</span><i className={playing?"online":""}/></div><label className="haptic-toggle"><span><Vibrate size={16}/> Vibration feedback</span><input type="checkbox" checked={vibration} onChange={e=>setVibration(e.target.checked)}/></label><div className="controller-tip">Tip: use the whole pad like a trackpad. Keep both devices connected to the internet.</div></main></div>;
}
export default function App(){return <Routes><Route path="/" element={<Dashboard/>}/><Route path="/pattern/:patternId" element={<Player/>}/><Route path="/control/:sessionId" element={<Controller/>}/><Route path="*" element={<Dashboard/>}/></Routes>;}
