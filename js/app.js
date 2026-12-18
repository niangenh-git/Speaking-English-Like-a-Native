(function(){
"use strict";
let TOPICS=[];let LEVELDATA=null;const CONTENT="content/";let VER="";
let TEACHER=false;try{localStorage.removeItem("sln-teacher");TEACHER=sessionStorage.getItem("sln-teacher")==="1"||/[?&]teacher=1/.test(location.search)}catch(e){}
let E={};try{E=JSON.parse(localStorage.getItem("sln-edits")||"{}")}catch(e){}
function saveE(){try{localStorage.setItem("sln-edits",JSON.stringify(E))}catch(e){}}
function applyEdits(it){const e=E[it.id];if(!e||!e.lines||it._ed)return;it._ed=1;Object.keys(e.lines).forEach(k=>{const l=it.lines[+k],c=e.lines[k];if(l){if(c.en!=null)l[1]=c.en;if(c.zh!=null)l[2]=c.zh}});if(e.title_zh!=null)it.zh=e.title_zh}
const nEdits=()=>Object.keys(E).reduce((n,k)=>n+Object.keys(E[k].lines||{}).length,0);
const FMTNAME={conv:"Dialogue",speech:"Speech",interview:"Interview",discuss:"Discussion",talk:"Talk"};
const $=s=>document.querySelector(s);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

const LEVELS=[
 {k:0,en:"Starter",zh:"入门：发音·单词",d:"Sounds, common words, short phrases. Proposed.",open:false},
 {k:1,en:"Level 1 · Foundation",zh:"基础英语",d:"Survival and daily life: greetings, requests, shopping, health.",open:true},
 {k:2,en:"Level 2 · Intermediate",zh:"中级英语",d:"Longer everyday and work conversations, interviews, opinions.",open:false},
 {k:3,en:"Level 3 · Advanced",zh:"高级英语",d:"Long conversations, discussions, debates and speeches.",open:false}];
const FORMATS=[
 {k:"conv",en:"Conversations",d:"Two people talking",open:true},
 {k:"phrases",en:"Key Phrases",d:"Short sentences to repeat",open:true},
 {k:"talk",en:"Short Talks",d:"One person tells or explains",open:false},
 {k:"interview",en:"Interviews",d:"Questions and answers",open:false},
 {k:"discuss",en:"Discussions",d:"Sharing views on a topic",open:false},
 {k:"procon",en:"Pro & Con",d:"Arguing for and against (debate)",open:false},
 {k:"speech",en:"Formal Speeches",d:"Prepared addresses",open:false}];
const STEPS=["level","topic","sub","format","script"];

let S={lvl:1,topic:0,sub:0,fmt:"conv",script:0,step:"topic",rate:1,zh:false,hide:false,mode:"listen",role:0,tab:"about",vA:"",vB:""};
let P={};try{P=JSON.parse(localStorage.getItem("sln-progress")||"{}")}catch(e){}
function saveP(){try{localStorage.setItem("sln-progress",JSON.stringify(P))}catch(e){}}

const curSub=()=>TOPICS[S.topic].subs[S.sub];
const curItem=()=>curSub().items[S.script]||curSub().items[0];
function lines(){
  if(S.fmt==="phrases"){const out=[];[curItem()].forEach(it=>(it.keys&&it.keys.length?it.keys:it.pts).forEach(p=>out.push({spk:0,en:p[0],zh:p[1]+(p[2]?" — "+p[2]:""),grp:it.title})));return out}
  const it=curItem();const one=isPassage(it);
  return it.lines.map(l=>({spk:(one&&it.voice)?(it.voice==="m"?1:0):l[0],en:l[1],zh:l[2]}));
}

const FMTBTN={conv:"Conversations",speech:"Speeches",talk:"Talks",interview:"Interviews",discuss:"Discussions"};
function fmtList(items){const o=[];items.forEach(x=>{const f=x.format||"conv";if(!o.includes(f))o.push(f)});return o}
function sameFmt(){const it=curItem();const f=it.format||"conv";return curSub().items.map((x,k)=>({x,k})).filter(o=>(o.x.format||"conv")===f)}
function isPassage(it){return !!(it&&it.lines&&(it.format==="speech"||it.format==="talk")&&it.lines.every(l=>l[0]===it.lines[0][0]))}

/* ---------- voices ---------- */
let voices=[];
const FEM=/female|samantha|zira|jenny|aria|susan|karen|moira|tessa|serena|hazel|libby|sonia|allison|ava\b|nicky|victoria|fiona|kate|catherine|emma|michelle|ana\b|natasha|clara|linda|heera|google us english/i;
const MAL=/\bmale\b|david|mark\b|guy|alex|daniel|fred|tom\b|ryan|george|james|aaron|rishi|oliver|arthur|thomas|davis|christopher|eric|roger|steffan|brian|andrew|ravi|jason|tony|liam|connor/i;
const quality=v=>/natural/i.test(v.name)?100:/online/i.test(v.name)?60:/google/i.test(v.name)?40:0;
function pickVoice(pool,gender,other){
  let best=null,bs=-1;
  pool.forEach(v=>{
    let sc=quality(v);
    const fem=FEM.test(v.name)&&!/\bmale\b/i.test(v.name.replace(/female/i,"")),mal=MAL.test(v.name)&&!/female/i.test(v.name);
    if(gender==="f"&&fem)sc+=20;if(gender==="m"&&mal)sc+=20;
    if(gender==="f"&&mal)sc-=30;if(gender==="m"&&fem)sc-=30;
    if(other&&v.name===other)sc-=15;
    if(/en[-_]US/i.test(v.lang))sc+=5;
    if(sc>bs){bs=sc;best=v}
  });
  return best;
}
function loadVoices(){
  if(!("speechSynthesis" in window))return;
  voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)).sort((x,y)=>quality(y)-quality(x));
  const fill=(sel,key,gender,other)=>{
    sel.innerHTML="";
    voices.forEach(v=>{const o=document.createElement("option");o.value=v.name;o.textContent=v.name.replace(/^Microsoft\s+/,"").replace(/\s*-\s*English.*$/,"")+(quality(v)>=100?" ★":"");o.title=v.name;sel.appendChild(o)});
    if(!voices.length){const o=document.createElement("option");o.textContent="Default voice";sel.appendChild(o);return}
    const keep=voices.find(v=>v.name===S[key]);
    const pick=keep||pickVoice(voices,gender,other);
    sel.value=pick.name;S[key]=pick.name;
  };
  fill($("#vA"),"vA","f",null);
  fill($("#vB"),"vB","m",S.vA);
}
const voiceFor=who=>voices.find(v=>v.name===(who===0?S.vA:S.vB));
function saveVoices(){try{localStorage.setItem("sln-voices",JSON.stringify({vA:S.vA,vB:S.vB,rate:S.rate}))}catch(e){}}
try{const sv=JSON.parse(localStorage.getItem("sln-voices")||"{}");if(sv.vA)S.vA=sv.vA;if(sv.vB)S.vB=sv.vB;if(sv.rate)S.rate=sv.rate}catch(e){}
/* ---------- natural audio packs (pre-made by maker.html, played if present) ---------- */
const packP={},packs={};let curAud=null;
function loadPack(id){
  if(!packP[id])packP[id]=(!window.SLN_AUDIO?Promise.resolve(null):fetch("audio/"+id+".json")).then(r=>r&&r.ok?r.json():null).catch(()=>null).then(j=>{packs[id]=j&&j.clips?j.clips:null;return packs[id]});
  return packP[id];
}
function setNat(on){const e=$("#nat");if(!e)return;e.textContent=on?"Natural voices ✓":"Browser voices";e.className="natchip"+(on?" on":"");document.querySelectorAll(".tools select").forEach(x=>{x.style.opacity=on?".5":"";x.title=on?"Used only when natural audio is unavailable":""})}
async function clipFor(who,text){
  try{await Promise.all(curSub().items.filter(it=>it.lines).map(it=>loadPack(it.id)))}catch(e){}
  const k=who+"|"+text;
  for(const id in packs){if(packs[id]&&packs[id][k])return packs[id][k]}
  return null;
}
function playClip(b64){
  return new Promise(res=>{
    const a=new Audio("data:audio/mpeg;base64,"+b64);
    a.playbackRate=S.rate;a.preservesPitch=true;a.mozPreservesPitch=true;a.webkitPreservesPitch=true;
    let done=false;const fin=()=>{if(!done){done=true;if(curAud&&curAud.a===a)curAud=null;res()}};
    curAud={a,fin};a.onended=fin;a.onerror=fin;
    const pr=a.play();if(pr&&pr.catch)pr.catch(fin);
    setTimeout(fin,40000);
  });
}
/* ---------- original recordings (lessons with an "audio" file) ---------- */
function recSrc(it){return CONTENT+"recordings/"+encodeURIComponent(it.audio)}
function recTimes(it){ /* usable only when every paragraph has a start time, in order */
  const t=it&&it.times;if(!it||!it.audio||!t||!it.lines||t.length!==it.lines.length||t.length<2)return null;
  for(let i=1;i<t.length;i++){if(!(t[i]>t[i-1]))return null}
  return t;
}
let REC=null,RECSRC="";
function releaseRec(){try{if(REC){REC.onended=null;REC.onerror=null;REC.pause();REC.removeAttribute("src");REC.load()}}catch(e){}REC=null;RECSRC=""}
function playSeg(it,from,to){
  return new Promise(res=>{
    const src=recSrc(it);
    if(!REC||RECSRC!==src){releaseRec();REC=new Audio(src);REC.preload="auto";RECSRC=src}
    const a=REC;a.playbackRate=S.rate;a.preservesPitch=true;
    let done=false,iv=null;
    const fin=()=>{if(done)return;done=true;clearInterval(iv);a.onended=null;a.onerror=null;try{a.pause()}catch(e){}if(curAud&&curAud.a===a)curAud=null;res()};
    curAud={a,fin};a.onended=fin;a.onerror=fin;
    const go=()=>{try{a.currentTime=from||0}catch(e){}const pr=a.play();if(pr&&pr.catch)pr.catch(fin);
      if(to!=null)iv=setInterval(()=>{if(a.currentTime>=to)fin()},30)};
    if(a.readyState>=1)go();else{a.addEventListener("loadedmetadata",go,{once:true});setTimeout(()=>{if(!done&&a.readyState<1&&a===REC){try{a.load()}catch(e){}}},3000)}
    setTimeout(fin,Math.max(8000,((to!=null?to-from:900)/S.rate)*1000+5000));
  });
}
async function speakAt(i,text,who){
  const it=curItem(),t=S.fmt!=="phrases"?recTimes(it):null;
  if(t)return playSeg(it,t[i],i+1<t.length?t[i+1]:null);
  return speak(text,who);
}
async function speak(text,who){
  const c=await clipFor(who,text);
  if(c)return playClip(c);
  return speakTTS(text,who);
}

/* spoken-filler fix: browsers spell out "Mm" as two letters; give them sounds they can pronounce */
function speakable(t){
  return t.replace(/\.\.\./g,"").replace(/\u2026/g,"").replace(/\s*\/\s*/g,". ")
   .replace(/\bUh[- ]huh\b/gi,"uh huh").replace(/\bUh[- ]uh\b/gi,"uh uh").replace(/\bMm[- ]?hm+\b/gi,"mhm")
   .replace(/\bM{2,}\b|\bMm+\b/g,"hmm").replace(/\bmm+\b/g,"hmm").replace(/\bHm+\b/g,"hmm")
   .replace(/\bUm+\b/g,"um").replace(/\bEr+m?\b/g,"er").replace(/\bAh+\b/g,"ah").replace(/\bOh+\b/g,"oh");
}
function speakTTS(text,who){
  return new Promise(res=>{
    if(!("speechSynthesis" in window)){res();return}
    const u=new SpeechSynthesisUtterance(speakable(text));
    u.lang="en-US";u.rate=S.rate;
    const v=voiceFor(who);if(v)u.voice=v;
    const same=S.vA===S.vB;
    u.pitch=same?(who===0?1.25:0.75):1;
    let done=false;const fin=()=>{if(!done){done=true;res()}};
    u.onend=fin;u.onerror=fin;
    setTimeout(fin,Math.max(4000,text.length*260/S.rate));
    speechSynthesis.speak(u);
  });
}

/* ---------- speech recognition ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let srBlocked=false,rec=null;
function beep(){
  return new Promise(res=>{
    try{
      const C=window.AudioContext||window.webkitAudioContext;if(!C){res();return}
      beep.ctx=beep.ctx||new C();const c=beep.ctx;
      const o=c.createOscillator(),g=c.createGain();o.frequency.value=880;g.gain.value=0.08;
      o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+0.12);
      setTimeout(res,330);
    }catch(e){res()}
  });
}
/* One recognizer stays open for the whole practice session, so the browser asks for the microphone once, not once per line. */
const Mic={r:null,want:false,ready:null,len:0,turn:null,idle:null,
  start(){
    clearTimeout(this.idle);
    if(this.r&&this.ready)return this.ready;
    this.want=true;
    this.ready=new Promise((res,rej)=>{
      const r=new SR();r.lang="en-US";r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
      let started=false;
      r.onstart=()=>{started=true;res()};
      r.onresult=ev=>{if(this.r!==r)return;this.len=ev.results.length;if(this.turn)this.turn.update(ev)};
      r.onerror=ev=>{
        if(this.r!==r)return;
        if(ev.error==="not-allowed"||ev.error==="service-not-allowed"){this.want=false;this.r=null;this.ready=null;rej(ev.error)}
      };
      r.onend=()=>{
        if(this.r!==r)return;
        this.len=0;if(this.turn)this.turn.base=0;
        if(this.want&&started){try{r.start();return}catch(x){}}
        this.r=null;this.ready=null;if(!started)rej("error");
      };
      this.r=r;
      try{r.start()}catch(x){this.r=null;this.ready=null;rej("error")}
    });
    return this.ready;
  },
  stop(){this.want=false;clearTimeout(this.idle);const r=this.r;this.r=null;this.ready=null;this.len=0;try{r&&r.stop()}catch(x){}},
  idleStop(ms){clearTimeout(this.idle);this.idle=setTimeout(()=>this.stop(),ms)}
};
function listen(onLive,target){
  const nw=target?String(target).split(/\s+/).length:0;
  const MAXT=Math.max(14000,nw*800+8000),FIRSTT=Math.max(7000,Math.min(15000,5000+nw*120)),QUIET=nw>25?3000:(nw>12?2400:1800);
  return new Promise(async(res,rej)=>{
    if(!SR||srBlocked)return rej("unsupported");
    try{await Promise.race([Mic.start(),new Promise((_,x)=>setTimeout(()=>x("timeout"),20000))])}
    catch(err){return rej(err==="timeout"?"no-speech":err)}
    clearTimeout(Mic.idle);
    let done=false,text="",quiet=null,maxT=null,firstT=null;
    const finish=err=>{
      if(done)return;done=true;clearTimeout(quiet);clearTimeout(maxT);clearTimeout(firstT);
      if(Mic.turn===turn)Mic.turn=null;
      Mic.idleStop(30000);
      if(text)res([text]);else rej(err&&err!=="aborted"?err:"no-speech");
    };
    const turn={base:Mic.len,
      update(ev){
        const t=[];for(let k=this.base;k<ev.results.length;k++)t.push(ev.results[k][0].transcript);
        text=t.join(" ").trim();if(!text)return;
        if(onLive)onLive(text);
        clearTimeout(firstT);clearTimeout(quiet);quiet=setTimeout(()=>finish(),QUIET);
      },
      finish};
    Mic.turn=turn;
    maxT=setTimeout(()=>finish("no-speech"),MAXT);
    firstT=setTimeout(()=>finish("no-speech"),FIRSTT);
  });
}
const abortRec=()=>{if(Mic.turn)Mic.turn.finish("aborted")};
const CON={"how's":"how is","it's":"it is","that's":"that is","what's":"what is","i'm":"i am","you're":"you are","we're":"we are","they're":"they are","don't":"do not","doesn't":"does not","didn't":"did not","can't":"can not","cannot":"can not","won't":"will not","isn't":"is not","i'll":"i will","i'd":"i would","let's":"let us","there's":"there is","here's":"here is","she's":"she is","he's":"he is","i've":"i have","you'll":"you will","we've":"we have","couldn't":"could not","wasn't":"was not","aren't":"are not","haven't":"have not","where's":"where is","who's":"who is","you've":"you have","they'll":"they will","it'll":"it will","that'll":"that will","lets":"let us","im":"i am","dont":"do not","doesnt":"does not","didnt":"did not","cant":"can not","wont":"will not","isnt":"is not","thats":"that is","whats":"what is","hows":"how is","theres":"there is","heres":"here is","youre":"you are","hi":"hi","hey":"hi"};
const FILL=new Set(["oh","um","uh","hmm","ah","er"]);
const NUM={one:"1",two:"2",three:"3",four:"4",five:"5",six:"6",seven:"7",eight:"8",nine:"9",ten:"10",eleven:"11",twelve:"12",twenty:"20",thirty:"30"};
const norm=t=>t.toLowerCase().replace(/[’]/g,"'").replace(/\.\.\./g," ").replace(/[^a-z0-9'\s]/g," ").split(/\s+/).filter(Boolean).filter(w=>!FILL.has(w)).flatMap(w=>(CON[w]||NUM[w]||w).split(" "));
function score(target,alts){
  const tw=norm(target);let best=null;
  alts.forEach(a=>{
    const pool={};norm(a).forEach(w=>pool[w]=(pool[w]||0)+1);
    const marks=tw.map(w=>{if(pool[w]>0){pool[w]--;return true}return false});
    const pct=Math.round(100*marks.filter(Boolean).length/tw.length);
    if(!best||pct>best.pct)best={pct,marks,tw};
  });
  return best;
}

/* ---------- session runner ---------- */
let run=0,waiter=null;
const waitUser=()=>new Promise(r=>{waiter=r});
function stopAll(){
  run++;try{speechSynthesis.cancel()}catch(e){}
  if(curAud){const c=curAud;try{c.a.pause()}catch(e){}c.fin()}
  abortRec();if(waiter){const w=waiter;waiter=null;w("next")}
  setCtl(false);mark(-1);
}
function lineEl(i){return document.querySelector('.line[data-i="'+i+'"]')}
function mark(i){document.querySelectorAll(".line.active").forEach(e=>e.classList.remove("active"));const e=lineEl(i);if(e){e.classList.add("active");e.scrollIntoView({block:"nearest",behavior:"smooth"})}}
function setFb(i,html){const e=lineEl(i);if(e)e.querySelector(".fb").innerHTML=html}
function setCtl(running,opts){
  const c=$("#ctl");if(!c)return;
  const o=opts||{};
  c.innerHTML=running?
    '<button class="btn stop" data-c="stop">Stop</button>'+
    (o.retry?'<button class="btn" data-c="retry">Try again</button>':"")+
    (o.skip?'<button class="btn" data-c="next">'+(o.label||"Next line")+'</button>':"")+
    '<span class="status">'+esc(o.msg||"")+'</span>'
    :(o.msg?'<span class="status">'+esc(o.msg)+'</span>':"");
  const start=$("#start");if(start)start.disabled=running;
}
function showScore(i,sc){
  const ws=sc.tw.map((w,k)=>'<span class="'+(sc.marks[k]?"w-ok":"w-miss")+'">'+esc(w)+'</span>').join(" ");
  setFb(i,'<span class="score'+(sc.pct<60?" low":"")+'">'+sc.pct+'%</span>'+ws);
}
async function practiceLine(i,id,single){
  const L=lines()[i];
  while(true){
    if(id!==run)return null;
    if(!SR||srBlocked){
      setFb(i,"Say it aloud, then press Next.");
      if(single)return null;
      setCtl(true,{skip:true,retry:true,label:"Next line",msg:"Your turn"});
      const v=await waitUser();if(id!==run)return null;
      if(v==="retry"){await speakAt(i,L.en,L.spk);continue}
      return null;
    }
    setFb(i,'<span class="listening">Get ready…</span>');
    setCtl(true,{skip:!single,msg:"Your turn"});
    await beep();if(id!==run)return null;
    const live=t=>{if(id===run)setFb(i,'<span class="listening">Listening… speak now</span><br><small>I hear: '+esc(t)+'</small>')};
    setFb(i,'<span class="listening">Listening… speak now</span>');
    const race=await Promise.race([listen(live,L.en).then(a=>({a}),e=>({e})),waitUser().then(v=>({u:v}))]);
    if(id!==run)return null;
    if(race.u){abortRec();if(race.u==="retry")continue;setFb(i,"");return null}
    if(race.a){
      const sc=score(L.en,race.a);showScore(i,sc);
      if(single)return sc.pct;
      if(sc.pct>=60){await sleep(1400);return sc.pct}
      setCtl(true,{skip:true,retry:true,msg:"Almost. Try again or move on."});
      const v=await waitUser();if(id!==run)return null;
      if(v==="retry")continue;
      return sc.pct;
    }
    const e=race.e;
    if(e==="not-allowed"||e==="service-not-allowed"||e==="unsupported"){
      srBlocked=true;
      setNotice("The microphone is not available here, so scoring is off. Open the downloaded page in Chrome or Edge to practice with scoring. You can still listen and repeat aloud.");
      continue;
    }
    setFb(i,"I could not hear you. Speak right after the beep, a little louder, then try again.");
    if(single)return null;
    setCtl(true,{skip:true,retry:true,msg:"No speech heard"});
    const v=await waitUser();if(id!==run)return null;
    if(v==="retry")continue;
    return null;
  }
}
async function session(mode){
  stopAll();
  if(mode!=="listen"&&SR&&!srBlocked)Mic.start().catch(()=>{});
  await sleep(120);
  const id=++run;const L=lines();const scores=[];
  const _it=curItem();
  if(mode==="listen"&&S.fmt!=="phrases"&&_it.audio&&!recTimes(_it)){
    setCtl(true,{msg:"Playing the original recording"});
    await playSeg(_it,0,null);if(id!==run)return;
    setCtl(false);finish(mode,scores);return;
  }
  document.querySelectorAll(".fb").forEach(e=>e.innerHTML="");
  setCtl(true,{msg:mode==="listen"?"Listening to the conversation":"Starting"});
  for(let i=0;i<L.length;i++){
    if(id!==run)return;
    mark(i);
    const mine=mode==="role"&&L[i].spk===S.role;
    if(!mine){setCtl(true,{msg:"Listen"});await speakAt(i,L[i].en,L[i].spk);if(id!==run)return}
    if(mode==="repeat"||mine){const p=await practiceLine(i,id,false);if(id!==run)return;if(p!=null)scores.push(p)}
    else await sleep(250);
  }
  if(id!==run)return;
  mark(-1);setCtl(false);Mic.idleStop(4000);finish(mode,scores);
}
function progressId(){return S.fmt==="phrases"?"P"+curItem().id:curItem().id}
function finish(mode,scores){
  const id=progressId();const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;
  const p=P[id]||{n:0,best:null,last:""};
  p.n++;p.last=new Date().toISOString().slice(0,10);
  if(avg!=null&&(p.best==null||avg>p.best))p.best=avg;
  P[id]=p;saveP();renderReport();
  const msg=avg!=null?"Well done. Average score "+avg+"%.":"Well done. Round "+p.n+" complete.";
  const b=$("#banner");if(b){b.hidden=false;b.textContent=msg}
  setPchip();
}
async function playLine(i){
  stopAll();await sleep(100);const id=++run;const L=lines()[i];
  mark(i);setCtl(true,{msg:"Listen"});await speakAt(i,L.en,L.spk);
  if(id===run){mark(-1);setCtl(false)}
}
async function quickSpeak(i){
  stopAll();await sleep(100);const id=++run;
  const p=await practiceLine(i,id,true);
  if(id===run)setCtl(false,{msg:p!=null?"":""});
}

/* ---------- rendering ---------- */
function setNotice(t){const n=$("#notice");n.textContent=t;n.hidden=!t}
let lastCols=0;
const colCount=()=>{const g=$("#tgrid");return g?Math.max(1,getComputedStyle(g).gridTemplateColumns.split(" ").length):1};
function renderLevels(){
  $("#levels").innerHTML='<span class="lvl-label">Level</span>'+LEVELS.map(l=>'<button class="lvl'+(S.lvl===l.k?" on":"")+'" data-lvl="'+l.k+'"'+(l.open?"":" disabled")+' title="'+esc(l.zh+" · "+l.d)+'"><b>'+esc(l.en)+'</b>'+(l.open?"":'<span class="tag">Soon</span>')+'</button>').join("");
  if(typeof resumeBanner==="function")resumeBanner();
}

let LAST=null;try{LAST=JSON.parse(localStorage.getItem("sln-last")||"null")}catch(e){}
let BANNER=!!LAST;
function saveLast(){try{const it=curSub()&&curSub().items[S.script];if(!it)return;LAST={lvl:S.lvl,topic:S.topic,sub:S.sub,id:it.id,t:Date.now()};localStorage.setItem("sln-last",JSON.stringify(LAST));BANNER=false;const r=$("#resume");if(r)r.remove()}catch(e){}}
function isLT(i){return !!(BANNER&&LAST&&LAST.lvl===S.lvl&&LAST.topic===i)}
function isLS(k){return !!(BANNER&&LAST&&LAST.lvl===S.lvl&&LAST.topic===S.topic&&LAST.sub===k)}
function isLL(k){return !!(BANNER&&LAST&&LAST.lvl===S.lvl&&LAST.topic===S.topic&&LAST.sub===S.sub&&curSub()&&curSub().items[k]&&curSub().items[k].id===LAST.id)}
function resumeBanner(){
  const slot=$("#resumeSlot");if(!slot)return;
  if(!BANNER||!LAST||!LEVELDATA){slot.innerHTML="";return}
  const T=(LEVELDATA[LAST.lvl]||[])[LAST.topic];const sb=T&&T.subs[LAST.sub];const x=sb&&sb.scripts.find(y=>y.id===LAST.id);
  if(!x){slot.innerHTML="";return}
  slot.innerHTML='<div class="resume" id="resume" role="region" aria-label="Welcome back"><span class="rwave" aria-hidden="true">\uD83D\uDC4B</span><div class="rtxt"><p class="rhi">Welcome back!<small>\u6B22\u8FCE\u56DE\u6765\uFF0C\u7EE7\u7EED\u4E0A\u6B21\u7684\u5B66\u4E60</small></p><div class="rpath"><span>Level '+LAST.lvl+'</span><i>\u203A</i><span>'+esc(T.en)+'</span><i>\u203A</i><span>'+esc(sb.en)+'</span><i>\u203A</i><span class="les">'+esc(x.title)+'</span></div></div><button class="btn primary" id="resumeGo">Continue \u25B6</button><button class="btn" id="resumeX">No thanks</button></div>';
  $("#resumeGo").onclick=()=>{
    BANNER=false;setLevel(LAST.lvl);S.topic=LAST.topic;S.sub=LAST.sub;
    S.script=Math.max(0,curSub().items.findIndex(y=>y.id===LAST.id));S.fmt="conv";
    slot.innerHTML="";renderLevels();renderPicker();renderStage();$("#stage").scrollIntoView({behavior:"smooth",block:"start"});
  };
  $("#resumeX").onclick=()=>{BANNER=false;slot.innerHTML="";renderPicker()};
}
let ICON=[];
function renderPicker(){
  const p=$("#picker");
  p.innerHTML='<h2>Choose a topic</h2><div class="tgrid" id="tgrid"></div>';
  const c=colCount();lastCols=c;
  const after=Math.min(TOPICS.length-1,(Math.floor(S.topic/c)+1)*c-1);
  const caret=((S.topic%c)+0.5)/c*100;
  let h="";
  TOPICS.forEach((t,i)=>{
    h+='<button class="tcard'+(S.topic===i?" on":"")+(isLT(i)?" last":"")+'" data-topic="'+i+'" aria-expanded="'+(S.topic===i)+'"><b><em class="ic" aria-hidden="true">'+(ICON[i]||'')+'</em>'+(i+1)+'. '+esc(t.en)+'</b><span>'+esc(t.zh)+'</span></button>';
    if(i===after){
      const T=TOPICS[S.topic];
      h+='<div class="subpanel" style="--caret:'+caret+'%" role="group" aria-label="Subtopics of '+esc(T.en)+'"><div class="subhead">'+esc(T.en)+' <span>· choose a subtopic</span></div><div class="subs">'+
        T.subs.map((sb,k)=>'<button class="scard'+(S.sub===k?" on":"")+(isLS(k)?" last":"")+'" data-sub="'+k+'"><b>'+esc(sb.en)+'</b><span>'+esc(sb.zh)+'</span></button>').join("")+'</div></div>';
    }
  });
  $("#tgrid").innerHTML=h;
}
function setPchip(){
  const c=$("#pchip");if(!c)return;const pr=P[progressId()];
  c.hidden=!pr;if(pr)c.textContent="Practised ×"+pr.n+(pr.best!=null?" · best "+pr.best+"%":"");
}
function modeHint(){
  const _a=S.fmt!=="phrases"&&curItem().audio;return {listen:_a?(recTimes(curItem())?"Original recording: Start plays it paragraph by paragraph; the buttons beside a paragraph play just that part.":"Press Start to hear the original recording. (The buttons beside a paragraph use a computer voice until this recording is synchronised.)"):(S.fmt!=="phrases"&&isPassage(curItem()))?"Press Start to hear the whole speech. Use the buttons beside a paragraph to practise it on its own.":"Listen to the whole conversation. Tap a line to hear it again.",
   repeat:"Hear each line, then say it. Your words are checked and scored.",
   role:"Choose a speaker. The app speaks the other part and waits for you."}[S.mode];
}
function hydrate(it,tries){
  if(it.lines)return Promise.resolve(it);
  tries=tries||0;
  if(!it._p)it._p=fetch(CONTENT+"scripts/"+it.id+".json?v="+VER).then(r=>{if(!r.ok)throw new Error("file "+it.id+".json not found (HTTP "+r.status+")");return r.text()}).then(t=>{let j;try{j=JSON.parse(t)}catch(e){throw new Error("file "+it.id+".json is not valid JSON")}
    if(!Array.isArray(j.lines)||!Array.isArray(j.names))throw new Error("file "+it.id+".json has no lines or names");
    Object.assign(it,j);if(!Array.isArray(it.pts))it.pts=[];if(!Array.isArray(it.keys))it.keys=[];applyEdits(it);return it}).catch(e=>{it._p=null;
      if(tries<1&&!/not valid JSON|no lines/.test(e.message))return new Promise(r=>setTimeout(r,400)).then(()=>hydrate(it,tries+1));
      if(/Failed to fetch|NetworkError|Load failed/i.test(e.message))e=new Error("cannot reach the web server (is the local server window still open?)");
      throw e});
  return it._p;
}
function showLoadError(msgs,sub){
  console.error("Lesson load problem:",msgs);
  const more=sub&&sub.items.length>1?' <button class="btn sm" data-nextless="1">Try the next lesson</button>':'';
  $("#stage").innerHTML='<p class="notice">Could not load this lesson.<br><small>'+msgs.map(esc).join("<br>")+'</small> <button class="btn sm" data-retry="1">Try again</button>'+more+'</p>';
}
function renderStage(){
  const sub=curSub();
  const need=[curItem()];
  if(need.every(x=>x.lines)){safeRender();return}
  stopAll();
  $("#stage").innerHTML='<p class="status" role="status">Loading…</p>';
  Promise.allSettled(need.map(x=>hydrate(x))).then(res=>{
    if(curSub()!==sub)return;
    const errs=res.filter(r=>r.status==="rejected").map(r=>String(r.reason&&r.reason.message||r.reason));
    if(errs.length){showLoadError(errs,sub);return}
    safeRender();
  });
}
function safeRender(){
  try{renderStageNow()}catch(e){console.error(e);showLoadError(["Display error in lesson "+(curItem()&&curItem().id)+": "+e.message],curSub())}
}
function proofBar(it,phr){
  if(!TEACHER||phr)return"";
  const ok=!!(E[it.id]&&E[it.id].ok);
  return '<div class="proofbar"><b>Teacher mode 教师校对</b> · '+esc(it.id)+' · <label class="chk"><input type="checkbox" id="pfOk"'+(ok?" checked":"")+'> Chinese proofread 中文已校对</label> · edited lines in this browser: <b>'+nEdits()+'</b> <button class="btn sm" data-pf="dl">Download corrections</button> <button class="btn sm" data-pf="clear">Clear my edits</button> <button class="btn sm" data-pf="exit">Exit teacher mode</button><small>Tap ✎ on a line to fix the English or the Chinese. Edits stay in this browser until you download them.</small></div>';
}
function openEditor(i){
  const it=curItem();const li=document.querySelector('.line[data-i="'+i+'"]');if(!li||li.querySelector(".editor"))return;
  const l=it.lines[i];const d=document.createElement("div");d.className="editor";
  d.innerHTML='<label>English<textarea id="edEn" rows="2"></textarea></label><label>中文<textarea id="edZh" rows="2"></textarea></label><div><button class="btn sm primary" data-ed="save">Save</button> <button class="btn sm" data-ed="cancel">Cancel</button></div>';
  li.children[1].appendChild(d);d.querySelector("#edEn").value=l[1];d.querySelector("#edZh").value=l[2]||"";d.querySelector("#edZh").focus();
  d.dataset.i=i;
}
function saveEditor(d){
  const it=curItem();const i=+d.dataset.i;const en=d.querySelector("#edEn").value.trim(),zh=d.querySelector("#edZh").value.trim();
  if(!en)return;
  const rec=E[it.id]=E[it.id]||{lines:{}};rec.lines=rec.lines||{};
  const c=rec.lines[i]=rec.lines[i]||{};const l=it.lines[i];
  if(en!==l[1])c.en=en;c.zh=zh;l[1]=en;l[2]=zh;saveE();renderStageNow();
}
function downloadEdits(){
  const out={app:"Speak Like a Native",kind:"corrections",exported:new Date().toISOString(),lessons:E};
  const b=new Blob([JSON.stringify(out,null,1)],{type:"application/json"});const a=document.createElement("a");
  a.href=URL.createObjectURL(b);a.download="corrections-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
function renderStageNow(){
  stopAll();
  const hasPts=curSub().items.some(x=>!x.lines||((x.keys&&x.keys.length||x.pts&&x.pts.length)));
  if(S.fmt==="phrases"&&!(curItem().keys&&curItem().keys.length||curItem().pts&&curItem().pts.length)){S.fmt="conv";if(!curItem().lines){renderStage();return}}
  if(S.fmt==="phrases"&&!hasPts)S.fmt="conv";
  const st=$("#stage");const L=lines();const phr=S.fmt==="phrases";
  if(phr&&S.mode==="role")S.mode="listen";
  const it=curItem();
  const _its=curSub().items.filter(x=>x.lines);Promise.all(_its.map(x=>loadPack(x.id))).then(()=>setNat(_its.some(x=>packs[x.id])));
  const head=phr?
   '<h2>Key Phrases</h2><p class="zh">'+esc(curSub().zh)+' · '+esc(curSub().en)+'</p>':
   '<h2><em class="ic" aria-hidden="true">'+(ICON[S.topic]||'')+'</em>'+esc(it.title)+'</h2><p class="zh">'+esc(it.zh)+'</p>';
  const chips='<div class="chips"><span class="chip">Level '+S.lvl+'</span>'+(phr?"":'<span class="chip">'+esc(FMTNAME[it.format]||"Dialogue")+'</span>')+(!phr&&it.zh_status==="draft"&&!(E[it.id]&&E[it.id].ok)?'<span class="chip draft" title="Chinese is a computer draft and has not been proofread yet">中文：草稿 draft</span>':"")+'<span class="chip">'+esc(TOPICS[S.topic].en)+' › '+esc(curSub().en)+'</span><span class="chip">'+L.length+(phr?" phrases":" lines")+'</span><span class="chip ok" id="pchip" hidden></span></div>';
  const fmtSeg='<div class="fmtbox"><div class="seg" id="fmts" role="group" aria-label="Format">'+fmtList(curSub().items).map(f=>'<button data-ff="'+f+'" aria-pressed="'+(!phr&&(curItem().format||"conv")===f)+'">'+esc(FMTBTN[f]||"Lessons")+'</button>').join("")+'<button data-fmt="phrases" aria-pressed="'+phr+'"'+(hasPts?"":" disabled title=\"No key phrases for these lessons yet\"")+'>Key Phrases</button></div><span class="tag" title="Short Talks · Interviews · Discussions · Pro &amp; Con · Formal Speeches">More formats soon</span></div>';
  const items=sameFmt();
  const scriptSeg=(items.length>1)?'<div class="lessons" id="scripts" role="group" aria-label="Lessons"><span class="lcount">Lessons in this subtopic: <b>'+items.length+'</b></span> '+items.map((o,n)=>'<button class="lbtn'+(isLL(o.k)?" last":"")+'" data-script="'+o.k+'" aria-pressed="'+(S.script===o.k)+'">'+(n+1)+'. '+esc(o.x.title)+'</button>').join("")+'</div>':"";
  const modes=[["listen","Listen"],["repeat","Repeat after me"]].concat(phr?[]:[["role","Role-play"]]);
  const names=it.names;
  const roleSel=(!phr&&S.mode==="role")?'<div class="seg" id="roleSel" role="group" aria-label="Your role">'+names.map((n,k)=>'<button data-role="'+k+'" aria-pressed="'+(S.role===k)+'">I am '+esc(n)+'</button>').join("")+'</div>':"";
  const rows=L.map((l,i)=>(phr&&l.grp&&(i===0||L[i-1].grp!==l.grp)?'<li class="grp">'+esc(l.grp)+'</li>':'')+'<li class="line s'+l.spk+'" data-i="'+i+'"><div class="who">'+(phr?'<span class="av n">'+(i+1)+'</span>':'<span class="av a'+l.spk+'" aria-hidden="true">'+esc((names[l.spk]||"?").charAt(0))+'</span>'+esc(names[l.spk]))+'</div><div><p class="en">'+esc(l.en)+'</p><p class="zhl">'+esc(l.zh)+'</p><div class="fb"></div></div><div class="acts"><button class="btn sm" data-a="play" aria-label="Listen to line '+(i+1)+'">Listen</button><button class="btn sm" data-a="mic" aria-label="Say line '+(i+1)+'">Say it</button><button class="btn sm" data-a="zh" aria-label="Show Chinese for line '+(i+1)+'">中</button>'+(TEACHER&&!phr?'<button class="btn sm" data-a="edit" aria-label="Edit line '+(i+1)+'">✎</button>':"")+'</div></li>').join("");
  let tabs="";
  if(!phr){
    tabs='<div class="tabs"><div class="seg" id="tabs" role="group" aria-label="Tutor">'+
     [["about","What it is about"],["points","Practice points"],["teacher","For teachers"]].filter(t=>t[0]!=="teacher"||TEACHER).map(t=>'<button data-tab="'+t[0]+'" aria-pressed="'+(S.tab===t[0])+'">'+t[1]+'</button>').join("")+'</div><div class="panel" id="panel">'+tabHtml(it)+'</div></div>';
  }
  if(RECSRC&&(phr||!it.audio||RECSRC!==recSrc(it)))releaseRec();
  st.innerHTML='<div class="stage-head"><div>'+head+chips+'</div>'+fmtSeg+'</div>'+scriptSeg+
   proofBar(it,phr)+'<div class="banner" id="banner" hidden></div>'+
   '<div class="modebar"><div class="seg" id="modes" role="group" aria-label="Practice mode">'+modes.map(m=>'<button data-mode="'+m[0]+'" aria-pressed="'+(S.mode===m[0])+'">'+m[1]+'</button>').join("")+'</div>'+roleSel+
   '<button class="btn primary" id="start">Start</button>'+
   '<label class="chk"><input type="checkbox" id="zhToggle"'+(S.zh?" checked":"")+'> 中文 Show Chinese</label><label class="chk"><input type="checkbox" id="hideToggle"'+(S.hide?" checked":"")+'> Hide English</label></div>'+
   (it.credit?'<p class="credit">'+esc(it.credit)+'</p>':'')+(!phr&&it.audio?'<div class="orig"><b>\uD83C\uDFA7 Original recording \u00B7 \u539F\u58F0</b><audio controls preload="none" src="'+CONTENT+'recordings/'+encodeURIComponent(it.audio)+'"></audio></div>':'')+'<p class="modehint">'+modeHint()+'</p><div class="ctl" id="ctl"></div><ol class="lines'+(!phr&&isPassage(it)?' passage':'')+'">'+rows+'</ol>'+tabs;
  setPchip();
}
function tabHtml(it){
  if(S.tab==="about")return '<p style="margin:0">'+esc(it.about)+'</p>';
  if(S.tab==="points")return '<ul>'+it.pts.map(p=>'<li><b>'+esc(p[0])+'</b> <span class="zhp">'+esc(p[1])+'</span>'+(p[2]?' <i class="qsrc">— '+esc(p[2])+'</i>':'')+' <button class="btn sm" data-pt="'+esc(p[0])+'">Listen</button></li>').join("")+'</ul>';
  return '<p style="margin:0 0 8px">'+esc(it.tip)+'</p><ul><li>Play once with English hidden. Ask what learners understood.</li><li>Repeat mode: aim for 70% or more on each line.</li><li>Role-play in pairs, then swap roles.</li></ul>';
}
function renderReport(){
  const rows=[];
  TOPICS.forEach(t=>t.subs.forEach(s=>s.items.forEach(it=>{const p=P[it.id];if(p)rows.push(it.id+"  "+it.title+"  ·  rounds: "+p.n+(p.best!=null?"  ·  best score: "+p.best+"%":"")+"  ·  last: "+p.last)})));
  const ph=Object.keys(P).filter(k=>k[0]==="P").map(k=>"Key phrases "+k.slice(1)+"  ·  rounds: "+P[k].n+(P[k].best!=null?"  ·  best score: "+P[k].best+"%":"")+"  ·  last: "+P[k].last);
  const all=rows.concat(ph);
  $("#report").value="Speak Like a Native · Level 1 practice report\nName: ____________   Date: "+new Date().toISOString().slice(0,10)+"\n\n"+(all.length?all.join("\n"):"No practice recorded yet.");
}

/* ---------- events ---------- */
document.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  const d=b.dataset;
  if(d.ed==="save"){saveEditor(b.closest(".editor"));return}
  if(d.ed==="cancel"){b.closest(".editor").remove();return}
  if(d.pf==="dl"){downloadEdits();return}
  if(d.pf==="clear"){if(confirm("Delete all edits stored in this browser?")){E={};saveE();Object.values(TOPICS).forEach(()=>{});location.reload()}return}
  if(d.pf==="exit"){try{sessionStorage.removeItem("sln-teacher")}catch(e){}location.href=location.pathname;return}
  if(d.retry){renderStage();return}
  if(d.nextless){const l=sameFmt();const p=l.findIndex(o=>o.k===S.script);S.script=l[(p+1)%l.length].k;saveLast();renderStage();return}
  if(d.lvl!==undefined){setLevel(+d.lvl);renderLevels();renderPicker();renderStage();return}
  if(d.topic!==undefined){S.topic=+d.topic;S.sub=0;S.script=0;S.fmt="conv";renderPicker();renderStage();return}
  if(d.sub!==undefined){S.sub=+d.sub;S.script=0;S.fmt="conv";saveLast();renderPicker();renderStage();$("#stage").scrollIntoView({behavior:"smooth",block:"start"});return}
  if(d.fmt!==undefined){S.fmt=d.fmt;renderStage();return}
  if(d.ff!==undefined){const k=curSub().items.findIndex(x=>(x.format||"conv")===d.ff);if(k>=0)S.script=k;S.fmt="conv";saveLast();renderStage();return}
  if(d.script!==undefined){S.script=+d.script;saveLast();renderStage();return}
  if(d.mode){S.mode=d.mode;renderStage();return}
  if(d.role!==undefined){S.role=+d.role;renderStage();return}
  if(d.tab){S.tab=d.tab;document.querySelectorAll("#tabs button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.tab===S.tab));$("#panel").innerHTML=tabHtml(curItem());return}
  if(d.pt){stopAll();const id=++run;speak(d.pt,0);return}
  if(d.r){S.rate=+d.r;saveVoices();document.querySelectorAll("#pace button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.r===d.r));return}
  if(b.id==="start"){session(S.mode);return}
  if(d.c==="stop"){stopAll();return}
  if(d.c==="next"||d.c==="retry"){if(waiter){const w=waiter;waiter=null;w(d.c)}return}
  if(d.a){
    const li=b.closest(".line");const i=+li.dataset.i;
    if(d.a==="play")playLine(i);
    else if(d.a==="mic")quickSpeak(i);
    else if(d.a==="zh")li.classList.toggle("open");
    else if(d.a==="edit")openEditor(i);
    return}
  if(b.id==="copyRep"){
    const ta=$("#report");const m=$("#repMsg");
    const fallback=()=>{ta.select();m.textContent="Selected. Press Ctrl+C (or Copy) to copy."};
    try{navigator.clipboard.writeText(ta.value).then(()=>{m.textContent="Copied."},fallback)}catch(err){fallback()}
    return}
  if(b.id==="clearRep"){P={};saveP();renderReport();setPchip();$("#repMsg").textContent="Log cleared.";return}
});
document.addEventListener("change",e=>{
  if(e.target.id==="pfOk"){const it=curItem();const r=E[it.id]=E[it.id]||{lines:{}};r.ok=e.target.checked;saveE();renderStageNow();return}
  if(e.target.id==="scriptSel"){S.script=+e.target.value;saveLast();renderStage();return}
  if(e.target.id==="zhToggle"){S.zh=e.target.checked;document.body.classList.toggle("zh-on",S.zh)}
  if(e.target.id==="hideToggle"){S.hide=e.target.checked;document.body.classList.toggle("hide-text",S.hide)}
});
let rt;window.addEventListener("resize",()=>{clearTimeout(rt);rt=setTimeout(()=>{if(colCount()!==lastCols)renderPicker()},150)});
$("#vA").addEventListener("change",e=>{S.vA=e.target.value;saveVoices()});
$("#vB").addEventListener("change",e=>{S.vB=e.target.value;saveVoices()});
$("#micTest").addEventListener("click",async()=>{
  stopAll();const id=++run;const out=$("#micOut");
  if(!SR){out.textContent="This browser has no speech recognition. Use Chrome or Edge.";return}
  out.textContent="Get ready…";await beep();if(id!==run)return;
  out.textContent="Speak now, for example: Hello, my name is Neil.";
  try{const a=await listen(t=>{out.textContent="I hear: "+t});out.textContent="I heard: “"+a[0]+"”. The microphone works."}
  catch(e){out.textContent=(e==="not-allowed"||e==="service-not-allowed")?"Microphone blocked. Click the lock icon in the address bar and allow the microphone.":"I heard nothing. Check the microphone, speak right after the beep, and make sure you are online."}
});

if(!("speechSynthesis" in window))setNotice("This browser cannot read aloud. Try Chrome, Edge or Safari.");
else{loadVoices();speechSynthesis.onvoiceschanged=loadVoices;setTimeout(loadVoices,600)}
document.querySelectorAll("#pace button").forEach(x=>x.setAttribute("aria-pressed",String(+x.dataset.r===S.rate)));
const mapTopics=arr=>arr.map(t=>({en:t.en,zh:t.zh,icon:t.icon,subs:t.subs.map(s=>({en:s.en,zh:s.zh,items:s.scripts.map(x=>({id:x.id,title:x.title,zh:x.zh||"",format:x.format||"conv"}))}))}));
function setLevel(k){
  S.lvl=k;S.topic=0;S.sub=0;S.script=0;S.fmt="conv";
  TOPICS=mapTopics((LEVELDATA&&LEVELDATA[k])||[]);
  ICON=TOPICS.map(t=>t.icon||"");
}
async function boot(){
  try{if(/[?&]teacher=1/.test(location.search))sessionStorage.setItem("sln-teacher","1")}catch(e){}
  document.body.classList.toggle("teacher",TEACHER);
  renderReport();renderLevels();
  try{
    const r=await fetch(CONTENT+"catalog.json",{cache:"no-cache"});if(!r.ok)throw new Error(r.status);
    const cat=await r.json();VER=String(cat.version||"");
    LEVELDATA=cat.levels||{1:cat.topics};
    LEVELS.forEach(l=>{if(l.k>=1)l.open=!!(LEVELDATA[l.k]&&LEVELDATA[l.k].length)});
    setLevel(1);
  }catch(e){
    setNotice("Could not load the lesson list. Check your internet connection and reload. If you opened this file from your computer, use the website address instead.");return;
  }
  renderLevels();renderPicker();renderStage();resumeBanner();
}
boot();
(function(){const d=$("#helpDlg");if(!d)return;
  const open=()=>{try{d.showModal()}catch(e){d.setAttribute("open","")}};
  ["#helpBtn","#helpBtn2"].forEach(i=>{const x=$(i);if(x)x.addEventListener("click",open)});
  $("#helpClose").addEventListener("click",()=>d.close());
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
})();
window.__S=S;window.__Mic=Mic;
})();
