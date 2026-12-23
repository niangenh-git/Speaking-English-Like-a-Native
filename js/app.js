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
 {k:1,en:"Level 1 · Foundation",zh:"基础口语",d:"Survival and daily life: greetings, requests, shopping, health.",open:true},
 {k:2,en:"Level 2 · Intermediate",zh:"中级口语",d:"Longer everyday and work conversations, interviews, opinions.",open:false},
 {k:3,en:"Level 3 · Advanced",zh:"高级口语",d:"Long conversations, discussions, debates and speeches.",open:false}];
const FORMATS=[
 {k:"conv",en:"Conversations",d:"Two people talking",open:true},
 {k:"phrases",en:"Key Phrases",d:"Short sentences to repeat",open:true},
 {k:"talk",en:"Short Talks",d:"One person tells or explains",open:false},
 {k:"interview",en:"Interviews",d:"Questions and answers",open:false},
 {k:"discuss",en:"Discussions",d:"Sharing views on a topic",open:false},
 {k:"procon",en:"Pro & Con",d:"Arguing for and against (debate)",open:false},
 {k:"speech",en:"Formal Speeches",d:"Prepared addresses",open:false}];
const STEPS=["level","topic","sub","format","script"];

let S={lvl:1,topic:0,sub:0,fmt:"conv",script:0,step:"topic",rate:1,zh:false,hide:false,mode:"listen",role:0,notePart:null,noteTerm:"",about:false,tab:"points",vA:"",vB:""};
let P={};try{P=JSON.parse(localStorage.getItem("sln-progress")||"{}")}catch(e){}
function saveP(){try{localStorage.setItem("sln-progress",JSON.stringify(P))}catch(e){}}
/* ---------- activity record (v18.11): kept in this browser only ---------- */
const today=()=>{const d=new Date(),z=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+z(d.getMonth()+1)+"-"+z(d.getDate())};
let A={};
function readA(){try{const r=localStorage.getItem("sln-activity");if(r)A=JSON.parse(r)||{};else A={}}catch(e){}}
readA();
let OPENID=null,OPENT=0;
/* o opened, ls Listen presses, sa Say it presses, nt Notes, kp Key Phrases, st Start presses, f first date, l last date */
function bump(id,k){readA();const a=A[id]=A[id]||{f:today()};a[k]=(a[k]||0)+1;a.l=today();try{localStorage.setItem("sln-activity",JSON.stringify(A))}catch(e){}renderReport()}
function noteOpen(pressed){
  const it=curSub()&&curItem();if(!it)return;
  if(it.id===OPENID&&(!pressed||Date.now()-OPENT<1500))return;
  OPENID=it.id;OPENT=Date.now();bump(it.id,"o");
}
function act(k){noteOpen(false);bump(curItem().id,k)}
let WHO={name:"",cls:"",code:""};try{WHO=Object.assign(WHO,JSON.parse(localStorage.getItem("sln-learner")||"{}"))}catch(e){}
function saveWho(){try{localStorage.setItem("sln-learner",JSON.stringify(WHO))}catch(e){}}
if(!WHO.code){const c="ABCDEFGHJKMNPQRSTUVWXYZ23456789";for(let i=0;i<5;i++)WHO.code+=c[Math.floor(Math.random()*c.length)];saveWho()}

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
/* v18.13: reminders for the speaker, such as (laughs) or [pause], are shown but never spoken or scored.
   In a speech only audience and sound notes count as reminders, because a speaker may really say words in parentheses. */
const CUE=/\([^()]*\)|\[[^\[\]]*\]|\uFF08[^\uFF08\uFF09]*\uFF09|\u3010[^\u3010\u3011]*\u3011/g;
const isCue=c=>S.fmt!=="phrases"&&(curItem().format!=="speech"||/^\W*(applause|laughter|laughs?|laughing|cheers|cheering|pause|music|crosstalk|inaudible)\b/i.test(c));
function spoken(t){const r=t.replace(CUE,c=>isCue(c)?" ":c).replace(/\s+/g," ").replace(/ ([,.!?;:])/g,"$1").trim();return /[a-z0-9]/i.test(r)?r:""}
function cueHtml(t){let h="",k=0;t.replace(CUE,(c,at)=>{if(isCue(c)){h+=esc(t.slice(k,at))+'<span class="cue">'+esc(c)+'</span>';k=at+c.length}return c});return h+esc(t.slice(k))}
async function speakAt(i,text,who){
  const it=curItem(),t=S.fmt!=="phrases"?recTimes(it):null;
  if(t)return playSeg(it,t[i],i+1<t.length?t[i+1]:null);
  return speak(text,who);
}
async function speak(text,who){
  const c=await clipFor(who,text);
  if(c)return playClip(c);
  const say=spoken(text);if(!say)return;
  return speakTTS(say,who);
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
/* v18.12: a fresh recognizer for every turn. It is closed while the page is speaking, so it never hears the computer voice
   and the first words of the learner are not swallowed by an unfinished earlier result. */
const Mic={r:null,ready:null,turn:null,tk:0,err:"",ended:Promise.resolve(),_end:null,
  start(){
    if(this.ready)return this.ready;
    const tk=++this.tk;this.err="";
    const p=this.ended.then(()=>new Promise((res,rej)=>{
      if(tk!==this.tk)return rej("aborted");
      const r=new SR();r.lang="en-US";r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
      let started=false,over;this._end=new Promise(x=>{over=x});
      r.onstart=()=>{started=true;res()};
      r.onresult=ev=>{if(this.r===r&&this.turn)this.turn.update(ev)};
      r.onerror=ev=>{
        if(this.r!==r)return;this.err=ev.error||"";
        if(ev.error==="not-allowed"||ev.error==="service-not-allowed"){this.r=null;this.ready=null;rej(ev.error);if(this.turn)this.turn.finish(ev.error)}
      };
      r.onend=()=>{
        if(this.r!==r){over();return}
        if(!started){this.r=null;this.ready=null;over();rej("error");return}
        if(this.turn)this.turn.carry();
        setTimeout(()=>{if(this.r===r){try{r.start()}catch(x){}}},250);
      };
      this.r=r;
      try{r.start()}catch(x){this.r=null;this.ready=null;over();rej("error")}
    }));
    p.catch(()=>{});this.ready=p;return p;
  },
  stop(){
    this.tk++;const r=this.r,e=this._end;this.r=null;this.ready=null;this._end=null;
    if(r){this.ended=Promise.race([e||Promise.resolve(),new Promise(x=>setTimeout(x,700))]);try{r.abort()}catch(x){}}
  }
};
function listen(onLive,target){
  const nw=target?String(target).split(/\s+/).length:0;
  const MAXT=Math.max(20000,nw*800+12000),FIRSTT=Math.max(10000,Math.min(18000,8000+nw*120)),QUIET=nw>25?3000:(nw>12?2400:1800);
  return new Promise(async(res,rej)=>{
    if(!SR||srBlocked)return rej("unsupported");
    try{await micReady()}catch(err){return rej(err)}
    let done=false,text="",kept="",quiet=null,maxT=null,firstT=null;
    const finish=err=>{
      if(done)return;done=true;clearTimeout(quiet);clearTimeout(maxT);clearTimeout(firstT);
      if(Mic.turn===turn)Mic.turn=null;
      Mic.stop();
      if(text)res([text]);else rej(err||"no-speech");
    };
    const turn={
      carry(){kept=text}, /* the browser closed and reopened the recognizer in mid-turn: keep the words so far */
      update(ev){
        const t=kept?[kept]:[];for(let k=0;k<ev.results.length;k++)t.push(ev.results[k][0].transcript);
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
const micReady=()=>Promise.race([Mic.start(),new Promise((_,x)=>setTimeout(()=>x("timeout"),20000))]);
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
    const pct=tw.length?Math.round(100*marks.filter(Boolean).length/tw.length):100;
    if(!best||pct>best.pct)best={pct,marks,tw};
  });
  return best;
}

/* ---------- session runner ---------- */
let run=0,waiter=null,PAUSED=-1;
let SESS=null; /* where an unfinished round stopped: {key,mode,i,scores} */
const sessKey=()=>[curItem().id,S.fmt==="phrases"?"p":"l",S.mode,S.mode==="role"?S.role:""].join("|");
const canResume=()=>!!(SESS&&SESS.i>0&&SESS.key===sessKey());
const waitUser=()=>new Promise(r=>{waiter=r});
function stopAll(){
  run++;try{speechSynthesis.cancel()}catch(e){}
  if(curAud){const c=curAud;try{c.a.pause()}catch(e){}c.fin()}
  abortRec();Mic.stop();PAUSED=-1;if(waiter){const w=waiter;waiter=null;w("next")}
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
    (o.skip?'<button class="btn" data-c="next">Next line</button>':"")+
    '<span class="status">'+esc(o.msg||"")+'</span>'
    :(canResume()?'<button class="btn primary" data-c="resume">Continue from line '+(SESS.i+1)+'</button><span class="status">Start begins again from line 1.</span>':"")+
     (o.msg?'<span class="status">'+esc(o.msg)+'</span>':"");
  const start=$("#start");if(start)start.disabled=running;
}
/* the round waits at line i; the choices are shown on the line itself */
function pauseAt(i,note,last){
  const e=lineEl(i);
  if(e){const f=e.querySelector(".fb");const d=document.createElement("div");d.className="pausebar";
    d.innerHTML=(note?'<span>'+esc(note)+'</span>':"")+'<button class="btn sm primary" data-c="retry">Try again</button><button class="btn sm" data-c="hear">Listen again</button><button class="btn sm" data-c="next">'+(last?"Finish":"Next line")+'</button>';
    f.appendChild(d);e.scrollIntoView({block:"nearest",behavior:"smooth"})}
  setCtl(true,{msg:"Paused at line "+(i+1)+". Choose Try again or Next line."});
  PAUSED=i;
  return waitUser().then(v=>{PAUSED=-1;const x=lineEl(i);const b=x&&x.querySelector(".pausebar");if(b)b.remove();return v});
}
const micProblem=()=>Mic.err==="network"?"The speech service cannot be reached. Check your internet connection.":Mic.err==="audio-capture"?"No microphone was found. Check that it is connected.":"";
function showScore(i,sc){
  const ws=sc.tw.map((w,k)=>'<span class="'+(sc.marks[k]?"w-ok":"w-miss")+'">'+esc(w)+'</span>').join(" ");
  setFb(i,'<span class="score'+(sc.pct<60?" low":"")+'">'+sc.pct+'%</span>'+ws);
}
async function practiceLine(i,id,single){
  const all=lines(),L=all[i],last=i===all.length-1;
  let misses=0;
  const again=async v=>{ /* true = stay on this line */
    if(v==="hear"){setFb(i,"");setCtl(true,{msg:"Listen"});await speakAt(i,L.en,L.spk);return true}
    return v==="retry";
  };
  while(true){
    if(id!==run)return null;
    if(!SR||srBlocked){
      setFb(i,"Say it aloud, then press Next line.");
      if(single)return null;
      const v=await pauseAt(i,"",last);if(id!==run)return null;
      if(v==="retry"||v==="hear"){await speakAt(i,L.en,L.spk);continue}
      return null;
    }
    setFb(i,'<span class="listening">Get ready…</span>');
    setCtl(true,{msg:"Get ready"});
    let race;
    try{
      await micReady();if(id!==run)return null;
      await beep();if(id!==run)return null;
      setCtl(true,{skip:!single,msg:"Your turn"});
      const live=t=>{if(id===run)setFb(i,'<span class="listening">Listening… speak now</span><br><small>I hear: '+esc(t)+'</small>')};
      setFb(i,'<span class="listening">Listening… speak now</span>');
      race=await Promise.race([listen(live,spoken(L.en)).then(a=>({a}),e=>({e})),waitUser().then(v=>({u:v}))]);
    }catch(e){race={e}}
    if(id!==run)return null;
    waiter=null;
    if(race.u){abortRec();if(await again(race.u))continue;setFb(i,"");return null}
    if(race.a){
      const sc=score(spoken(L.en),race.a);showScore(i,sc);
      if(single)return sc.pct;
      if(sc.pct>=60){await sleep(1400);return sc.pct}
      const v=await pauseAt(i,"Almost.",last);if(id!==run)return null;
      if(await again(v))continue;
      return sc.pct;
    }
    const e=race.e;
    if(e==="not-allowed"||e==="service-not-allowed"||e==="unsupported"){
      srBlocked=true;
      setNotice("The microphone is not available here, so scoring is off. Allow the microphone in Chrome or Edge, then reload the page to practise with scoring. You can still listen and repeat aloud.");
      continue;
    }
    const prob=micProblem();misses++;
    if(single){setFb(i,prob||"I could not hear you. Speak right after the beep, a little louder, then press Say it again.");return null}
    if(misses===1&&!prob){ /* first miss: do not stop, play the line once more and give another turn */
      setFb(i,"I did not hear you. Listen once more, then speak after the beep.");
      setCtl(true,{msg:"Listen once more"});await sleep(900);if(id!==run)return null;
      await speakAt(i,L.en,L.spk);continue;
    }
    setFb(i,prob||"I still could not hear you. Your place is kept.");
    const v=await pauseAt(i,"",last);if(id!==run)return null;
    if(await again(v))continue;
    setFb(i,"");return null;
  }
}
async function session(mode,resume){
  const from=resume&&canResume()?SESS.i:0,scores=from?SESS.scores:[];
  stopAll();
  await sleep(120);
  const id=++run;const L=lines();
  const _it=curItem();
  if(mode==="listen"&&S.fmt!=="phrases"&&_it.audio&&!recTimes(_it)){
    SESS=null;setCtl(true,{msg:"Playing the original recording"});
    await playSeg(_it,0,null);if(id!==run)return;
    setCtl(false);finish(mode,scores);return;
  }
  const sess=SESS={key:sessKey(),mode,i:from,scores};
  if(!from)document.querySelectorAll(".fb").forEach(e=>e.innerHTML="");
  setCtl(true,{msg:mode==="listen"?"Listening to the conversation":"Starting. Allow the microphone if the browser asks."});
  if(mode!=="listen"&&SR&&!srBlocked){try{await micReady()}catch(e){}if(id!==run)return;Mic.stop()}
  for(let i=from;i<L.length;i++){
    if(id!==run)return;
    sess.i=i;mark(i);
    if(!spoken(L[i].en)){setCtl(true,{msg:"Read the note"});await sleep(1500);continue} /* a line with only a reminder */
    const mine=mode==="role"&&L[i].spk===S.role;
    if(!mine){setCtl(true,{msg:"Listen"});await speakAt(i,L[i].en,L[i].spk);if(id!==run)return}
    if(mode==="repeat"||mine){const p=await practiceLine(i,id,false);if(id!==run)return;if(p!=null)scores.push(p)}
    else await sleep(250);
  }
  if(id!==run)return;
  SESS=null;mark(-1);setCtl(false);finish(mode,scores);
}
function progressId(){return S.fmt==="phrases"?"P"+curItem().id:curItem().id}
function finish(mode,scores){
  const id=progressId();const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;
  const p=P[id]||{n:0,best:null,last:""};
  p.n++;p.last=today();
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
function saveLast(pressed){noteOpen(!!pressed);try{const it=curSub()&&curSub().items[S.script];if(!it)return;LAST={lvl:S.lvl,topic:S.topic,sub:S.sub,id:it.id,t:Date.now()};localStorage.setItem("sln-last",JSON.stringify(LAST));BANNER=false;const r=$("#resume");if(r)r.remove()}catch(e){}}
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
    S.script=Math.max(0,curSub().items.findIndex(y=>y.id===LAST.id));S.fmt="conv";noteOpen(true);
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
    h+='<button class="tcard'+(S.topic===i?" on":"")+(isLT(i)?" last":"")+'" data-topic="'+i+'"'+(t.zh?' title="'+esc(t.zh)+'"':'')+' aria-expanded="'+(S.topic===i)+'"><b class="tl"><em class="ic" aria-hidden="true">'+(ICON[i]||'')+'</em><em class="no">'+(i+1)+'. </em><em class="tt">'+esc(t.en)+'</em></b></button>';
    if(i===after){
      const T=TOPICS[S.topic];
      h+='<div class="subpanel" style="--caret:'+caret+'%" role="group" aria-label="Subtopics of '+esc(T.en)+'"><div class="subhead">'+esc(T.en)+' <span>· choose a subtopic</span></div><div class="subs">'+
        T.subs.map((sb,k)=>'<button class="scard'+(S.sub===k?" on":"")+(isLS(k)?" last":"")+'" data-sub="'+k+'"'+(sb.zh?' title="'+esc(sb.zh)+'"':'')+'><b>'+esc(sb.en)+'</b></button>').join("")+'</div></div>';
    }
  });
  $("#tgrid").innerHTML=h;
}
function setPchip(){
  const c=$("#pchip");if(!c)return;const pr=P[progressId()];
  c.hidden=!pr;if(pr)c.textContent="Practised ×"+pr.n+(pr.best!=null?" · best "+pr.best+"%":"");
}
function modeHint(){
  const _a=S.fmt!=="phrases"&&curItem().audio;return {listen:_a?(recTimes(curItem())?"Original recording: Start plays it paragraph by paragraph; the buttons beside a paragraph play just that part.":"Press Start to hear the original recording. (The buttons beside a paragraph use a computer voice until this recording is synchronised.)"):(S.fmt!=="phrases"&&isPassage(curItem()))?"Press Start to hear the whole speech. Use the buttons beside a paragraph to practise it on its own.":S.fmt==="phrases"?"Press Start to hear all the key phrases. Tap Listen to hear one again.":"Listen to the whole conversation. Tap a line to hear it again.",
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
  a.href=URL.createObjectURL(b);a.download="corrections-"+today()+".json";document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
let NOTES=null,NOTESP=null;
function loadNotes(){
  if(NOTESP)return NOTESP;
  NOTESP=fetch(CONTENT+"notes.json?v="+VER,{cache:"no-cache"}).then(r=>r.ok?r.json():null).catch(()=>null).then(j=>{NOTES=(j&&j.notes)||{};NOTESHAS=!!(j&&j.notes);return NOTES});
  return NOTESP;
}
let NOTESHAS=false;
function findLesson(id){
  if(!LEVELDATA)return null;
  for(const l of Object.keys(LEVELDATA)){
    const T=LEVELDATA[l]||[];
    for(let t=0;t<T.length;t++){const subs=T[t].subs||[];
      for(let b=0;b<subs.length;b++){const x=(subs[b].scripts||[]).find(y=>y.id===id);if(x)return{lvl:+l,topic:t,sub:b,id:id,title:x.title}}}
  }
  return null;
}
function goLesson(id,part,term){
  const f=findLesson(id);if(!f)return;
  BANNER=false;const slot=$("#resumeSlot");if(slot)slot.innerHTML="";
  if(S.lvl!==f.lvl)setLevel(f.lvl);
  S.topic=f.topic;S.sub=f.sub;S.fmt="notes";S.notePart=part||null;S.noteTerm=term||"";
  S.script=Math.max(0,curSub().items.findIndex(y=>y.id===f.id));
  saveLast();renderLevels();renderPicker();renderStage();
  $("#stage").scrollIntoView({behavior:"smooth",block:"start"});
}
function nnorm(t){return String(t||"").toLowerCase().replace(/[\u2019]/g,"'").replace(/[^a-z0-9' ]/g,"").trim()}
function notesHtml(it){
  if(NOTES===null)return '<p class="nloading">Loading notes\u2026</p>';
  const n=NOTES[it.id];
  const part=S.notePart;
  let h='<div class="notes" role="region" aria-label="Teaching notes"><div class="nhead"><b>\uD83D\uDCD8 Teaching notes \u00B7 \u6559\u5B66\u7B14\u8BB0</b><label class="chk"><input type="checkbox" id="zhToggle"'+(S.zh?" checked":"")+'> Show Chinese</label></div>';
  if(!n)return h+'<p class="ncome">Notes for this lesson are being prepared. \u672C\u8BFE\u7684\u7B14\u8BB0\u6B63\u5728\u51C6\u5907\u4E2D\u3002</p></div>';
  const hasH=n.hard&&n.hard.length,hasC=n.culture&&n.culture.length;
  let showH=hasH,showC=hasC;
  if(part==="h"&&hasH){showC=false}
  else if(part==="c"&&hasC){showH=false}
  const partial=(part==="h"&&hasH&&hasC)||(part==="c"&&hasC&&hasH);
  if(partial)h+='<p class="nfollow">You followed a link. Showing only the '+(part==="h"?'<b>hard points</b> (\u96BE\u70B9)':'<b>cultural background</b> (\u6587\u5316\u80CC\u666F)')+' of this lesson. <button class="nlink" data-fmt="notes" type="button">Show all notes \u00B7 \u663E\u793A\u5168\u90E8\u7B14\u8BB0</button></p>';
  const tn=nnorm(S.noteTerm);
  const seeFor=(typ)=>{
    if(partial||!n.see)return "";
    const lk=n.see.filter(x=>(x[2]==="c")===(typ==="c")).map(x=>{const f=findLesson(x[1]);if(!f)return "";return '<li><b>'+esc(x[0])+'</b> \u2014 explained in <button class="nlink" data-goto="'+esc(x[1])+'" data-part="'+typ+'" data-term="'+esc(x[0])+'" type="button">'+esc(f.title)+'</button></li>'}).join("");
    return lk?'<p class="nseeh">See also \u00B7 \u53C2\u89C1</p><ul class="nsee">'+lk+'</ul>':"";
  };
  const hasSeeH=!partial&&n.see&&n.see.some(x=>x[2]!=="c"),hasSeeC=!partial&&n.see&&n.see.some(x=>x[2]==="c");
  if(showH||(hasSeeH&&!part)){
    h+='<h3>Hard points \u00B7 \u96BE\u70B9</h3>';
    if(showH)h+='<ul class="nhard">'+n.hard.map(x=>{const hn=nnorm(x[0]);const hl=tn&&hn&&(hn.indexOf(tn)>=0||tn.indexOf(hn)>=0);return '<li class="nitem'+(hl?' hl':'')+'"><b>'+esc(x[0])+'</b> \u2014 '+esc(x[1])+(x[2]?' <button class="btn sm nzb" data-nzh="1" type="button" aria-label="Show Chinese">\u4E2D</button><span class="nzh">'+esc(x[2])+'</span>':'')+'</li>'}).join("")+'</ul>';
    h+=seeFor("h");
  }
  if(showC||(hasSeeC&&!part)){
    h+='<h3>Cultural background \u00B7 \u6587\u5316\u80CC\u666F</h3>';
    if(showC)h+=n.culture.map(x=>'<p class="nitem">'+esc(x[0])+(x[1]?' <button class="btn sm nzb" data-nzh="1" type="button" aria-label="Show Chinese">\u4E2D</button><span class="nzh">'+esc(x[1])+'</span>':'')+'</p>').join("");
    h+=seeFor("c");
  }
  h+='</div>';
  return h;
}
function aboutBoxHtml(it){
  if(!S.about)return "";
  const pr=(it.pts&&it.pts.length?it.pts:(it.keys||[])).map(p=>esc(p[0])).join(' \u00B7 ');
  return '<div class="aboutbox" role="region" aria-label="Lesson overview"><p>'+esc(it.about||"No introduction yet.")+'</p>'+(pr?'<p class="abpts"><b>You will practise:</b> '+pr+'</p>':'')+'</div>';
}
function aboutBtnHtml(){
  return '<button class="btn" id="aboutBtn" data-about="1" aria-expanded="'+S.about+'" title="\u672C\u8BFE\u6982\u89C8\uFF1A\u5185\u5BB9\u7B80\u4ECB\u548C\u7EC3\u4E60\u8981\u70B9"><span aria-hidden="true">\uD83D\uDCA1</span> Overview</button>';
}
/* v18.16: where a long word in a speaker's name may be split; the hyphen shows only when the word does not fit */
const HYPH={councilwoman:"council-woman",councilman:"council-man",councilmember:"council-member",representative:"represen-tative",commissioner:"commis-sioner",receptionist:"recep-tionist",interviewer:"inter-viewer",businessman:"business-man",businesswoman:"business-woman",facilitator:"facili-tator",headmaster:"head-master",headmistress:"head-mistress",christopher:"christo-pher",castellano:"castel-lano",spokesperson:"spokes-person",congresswoman:"congress-woman",congressman:"congress-man",superintendent:"superin-tendent",administrator:"adminis-trator",correspondent:"corres-pondent",presenter:"pre-senter",commentator:"commen-tator",photographer:"photo-grapher",chairperson:"chair-person",salesperson:"sales-person",
  psychologist:"psycho-logist",environmentalist:"environ-mentalist"};
function nameHtml(n){
  return esc(n||"").replace(/[A-Za-z]{9,}/g,w=>{const h=HYPH[w.toLowerCase()];if(!h)return w;const k=h.indexOf("-");return w.slice(0,k)+"&shy;"+w.slice(k)});
}
function renderStageNow(){
  stopAll();
  const hasPts=curSub().items.some(x=>!x.lines||((x.keys&&x.keys.length||x.pts&&x.pts.length)));
  if(S.fmt==="phrases"&&!(curItem().keys&&curItem().keys.length||curItem().pts&&curItem().pts.length)){S.fmt="conv";if(!curItem().lines){renderStage();return}}
  if(S.fmt==="phrases"&&!hasPts)S.fmt="conv";
  const st=$("#stage");const L=lines();const phr=S.fmt==="phrases";const nts=S.fmt==="notes";
  if(phr&&S.mode==="role")S.mode="listen";
  const it=curItem();
  const _its=curSub().items.filter(x=>x.lines);Promise.all(_its.map(x=>loadPack(x.id))).then(()=>setNat(_its.some(x=>packs[x.id])));
  const head='<div class="ltitle"><em class="ic" aria-hidden="true">'+(ICON[S.topic]||'')+'</em><div><h2>'+esc(it.title)+'</h2><p class="zh">'+esc(it.zh)+'</p></div></div>';
  const chips='<div class="chips"><span class="chip">Level '+S.lvl+'</span>'+(phr?"":'<span class="chip">'+esc(FMTNAME[it.format]||"Dialogue")+'</span>')+(!phr&&it.zh_status==="draft"&&!(E[it.id]&&E[it.id].ok)?'<span class="chip draft" title="Chinese is a computer draft and has not been proofread yet">中文：草稿 draft</span>':"")+'<span class="chip">'+esc(TOPICS[S.topic].en)+' › '+esc(curSub().en)+'</span><span class="chip">'+L.length+(phr?" phrases":" lines")+'</span><span class="chip ok" id="pchip" hidden></span></div>';
  const fmtSeg='<div class="fmtbox"><div class="seg" id="fmts" role="group" aria-label="Format">'+fmtList(curSub().items).map(f=>'<button data-ff="'+f+'" aria-pressed="'+(!phr&&!nts&&(curItem().format||"conv")===f)+'">'+esc(FMTBTN[f]||"Lessons")+'</button>').join("")+'<button data-fmt="notes" aria-pressed="'+nts+'">Notes</button><button data-fmt="phrases" aria-pressed="'+phr+'"'+(hasPts?"":" disabled title=\"No key phrases for these lessons yet\"")+'>Key Phrases</button></div><span class="tag" title="Short Talks · Interviews · Discussions · Pro &amp; Con · Formal Speeches">More formats soon</span></div>';
  const items=sameFmt();
  const scriptSeg=(items.length>1)?'<div class="lessons" id="scripts" role="group" aria-label="Lessons"><span class="lcount">Lessons in this subtopic: <b>'+items.length+'</b></span> '+items.map((o,n)=>'<button class="lbtn'+(isLL(o.k)?" last":"")+'"'+(o.x.zh?' title="'+esc(o.x.zh)+'"':'')+' data-script="'+o.k+'" aria-pressed="'+(S.script===o.k)+'">'+(n+1)+'. '+esc(o.x.title)+'</button>').join("")+'</div>':"";
  const modes=[["listen","Listen"],["repeat","Repeat after me"]].concat(phr?[]:[["role","Role-play"]]);
  const names=it.names;
  const roleSel=(!phr&&S.mode==="role")?'<div class="seg" id="roleSel" role="group" aria-label="Your role">'+names.map((n,k)=>'<button data-role="'+k+'" aria-pressed="'+(S.role===k)+'">I am '+esc(n)+'</button>').join("")+'</div>':"";
  const rows=L.map((l,i)=>(phr&&l.grp&&(i===0||L[i-1].grp!==l.grp)?'<li class="grp">Key Phrases \u00B7 \u5173\u952E\u77ED\u8BED</li>':'')+'<li class="line s'+l.spk+'" data-i="'+i+'"><div class="who">'+(phr?'<span class="av n">'+(i+1)+'</span>':'<span class="av a'+l.spk+'" aria-hidden="true">'+esc((names[l.spk]||"?").charAt(0))+'</span><span class="nm">'+nameHtml(names[l.spk])+'</span>')+'</div><div><p class="en">'+cueHtml(l.en)+'</p><p class="zhl">'+esc(l.zh)+'</p><div class="fb"></div></div><div class="acts">'+(spoken(l.en)?'<button class="btn sm" data-a="play" aria-label="Listen to line '+(i+1)+'">Listen</button><button class="btn sm" data-a="mic" aria-label="Say line '+(i+1)+'">Say it</button>':'')+'<button class="btn sm" data-a="zh" aria-label="Show Chinese for line '+(i+1)+'">中</button>'+(TEACHER&&!phr?'<button class="btn sm" data-a="edit" aria-label="Edit line '+(i+1)+'">✎</button>':"")+'</div></li>').join("");
  let tabs="";
  if(!phr){
    tabs='<div class="tabs"><div class="seg" id="tabs" role="group" aria-label="Tutor">'+
     [["points","Practice points"],["teacher","For teachers"]].filter(t=>t[0]!=="teacher"||TEACHER).map(t=>'<button data-tab="'+t[0]+'" aria-pressed="'+(S.tab===t[0])+'">'+t[1]+'</button>').join("")+'</div><div class="panel" id="panel">'+tabHtml(it)+'</div></div>';
  }
  if(RECSRC&&(phr||nts||!it.audio||RECSRC!==recSrc(it)))releaseRec();
  if(nts){
    st.innerHTML='<div class="stage-head"><div>'+head+chips+'</div>'+fmtSeg+'</div>'+scriptSeg+'<div id="notesBox">'+notesHtml(it)+'</div>';
    if(NOTES===null)loadNotes().then(()=>{if(S.fmt==="notes")renderStageNow()});
    setPchip();return;
  }
  st.innerHTML='<div class="stage-head"><div>'+head+chips+'</div>'+fmtSeg+'</div>'+scriptSeg+
   proofBar(it,phr)+'<div class="banner" id="banner" hidden></div>'+
   '<div class="modebar">'+(phr?"":aboutBtnHtml())+'<div class="seg" id="modes" role="group" aria-label="Practice mode">'+modes.map(m=>'<button data-mode="'+m[0]+'" aria-pressed="'+(S.mode===m[0])+'">'+m[1]+'</button>').join("")+'</div>'+roleSel+
   '<button class="btn primary" id="start">Start</button>'+
   '<label class="chk"><input type="checkbox" id="zhToggle"'+(S.zh?" checked":"")+'> Show Chinese</label><label class="chk"><input type="checkbox" id="hideToggle"'+(S.hide?" checked":"")+'> Hide English</label></div>'+(phr?"":'<div id="aboutBox">'+aboutBoxHtml(it)+'</div>')+
   (it.credit?'<p class="credit">'+esc(it.credit)+'</p>':'')+(!phr&&it.audio?'<div class="orig"><b>\uD83C\uDFA7 Original recording \u00B7 \u539F\u58F0</b><audio controls preload="none" src="'+CONTENT+'recordings/'+encodeURIComponent(it.audio)+'"></audio></div>':'')+'<p class="modehint">'+modeHint()+'</p><div class="ctl" id="ctl"></div><ol class="lines'+(!phr&&isPassage(it)?' passage':'')+'">'+rows+'</ol>'+tabs;
  setCtl(false);setPchip();
}
function tabHtml(it){
  if(S.tab==="about")return '<p style="margin:0">'+esc(it.about)+'</p>';
  if(S.tab==="points")return '<ul>'+it.pts.map(p=>'<li><b>'+esc(p[0])+'</b> <span class="zhp">'+esc(p[1])+'</span>'+(p[2]?' <i class="qsrc">— '+esc(p[2])+'</i>':'')+' <button class="btn sm" data-pt="'+esc(p[0])+'">Listen</button></li>').join("")+'</ul>';
  return '<p style="margin:0 0 8px">'+esc(it.tip)+'</p><ul><li>Play once with English hidden. Ask what learners understood.</li><li>Repeat mode: aim for 70% or more on each line.</li><li>Role-play in pairs, then swap roles.</li></ul>';
}
function renderReport(){
  const ta=$("#report");if(!ta)return;
  const rows=[];let opened=0,done=0;
  const times=n=>n+(n===1?" time":" times");
  Object.keys(LEVELDATA||{}).forEach(l=>LEVELDATA[l].forEach(t=>t.subs.forEach(sb=>sb.scripts.forEach(x=>{
    const a=A[x.id],p=P[x.id],k=P["P"+x.id];if(!a&&!p&&!k)return;
    const o=[];
    if(a){
      if(a.o){o.push("opened "+times(a.o));opened++}
      if(a.st)o.push("Start "+a.st);
      if(a.ls)o.push("Listen "+a.ls);
      if(a.sa)o.push("Say it "+a.sa);
      if(a.nt)o.push("Notes "+a.nt);
      if(a.kp)o.push("Key Phrases "+a.kp);
    }
    if(p){o.push("rounds finished "+p.n+(p.best!=null?" (best "+p.best+"%)":""));done+=p.n}
    if(k){o.push("key-phrase rounds finished "+k.n+(k.best!=null?" (best "+k.best+"%)":""));done+=k.n}
    o.push("last "+[a&&a.l,p&&p.last,k&&k.last].filter(Boolean).sort().pop());
    rows.push("Level "+l+"  "+x.id+"  "+x.title+"\n    "+o.join("  \u00B7  "));
  }))));
  ta.value="Speak Like a Native \u00B7 Practice report\nName: "+(WHO.name||"(not given)")+"   Learner code: "+WHO.code+(WHO.cls?"   Class or student no.: "+WHO.cls:"")+"\nDate: "+today()+
    (rows.length?"\nLessons opened: "+opened+"   Rounds finished: "+done+"\n\n"+rows.join("\n"):"\n\nNo practice recorded yet.");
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
  if(d.topic!==undefined){S.topic=+d.topic;S.sub=0;S.script=0;S.fmt="conv";OPENID=null;renderPicker();renderStage();return}
  if(d.sub!==undefined){S.sub=+d.sub;S.script=0;S.fmt="conv";saveLast(true);renderPicker();renderStage();$("#stage").scrollIntoView({behavior:"smooth",block:"start"});return}
  if(d.about){S.about=!S.about;b.setAttribute('aria-expanded',String(S.about));const bx=$('#aboutBox');if(bx)bx.innerHTML=aboutBoxHtml(curItem());return}
  if(d.nzh){const it=b.closest('.nitem');if(it)it.classList.toggle('open');return}
  if(d.goto){goLesson(d.goto,d.part,d.term);return}
  if(d.fmt!==undefined||d.script!==undefined||d.ff!==undefined||d.topic!==undefined||d.sub!==undefined||d.lvl!==undefined){S.notePart=null;S.noteTerm=""}
  if(d.fmt!==undefined){if(S.fmt!==d.fmt)act(d.fmt==="notes"?"nt":"kp");S.fmt=d.fmt;renderStage();return}
  if(d.ff!==undefined){if((curItem().format||"conv")!==d.ff){const k=curSub().items.findIndex(x=>(x.format||"conv")===d.ff);if(k>=0)S.script=k}S.fmt="conv";saveLast();renderStage();return}
  if(d.script!==undefined){S.script=+d.script;saveLast(true);renderStage();return}
  if(d.mode){S.mode=d.mode;renderStage();return}
  if(d.role!==undefined){S.role=+d.role;renderStage();return}
  if(d.tab){S.tab=d.tab;document.querySelectorAll("#tabs button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.tab===S.tab));$("#panel").innerHTML=tabHtml(curItem());return}
  if(d.pt){act("ls");stopAll();const id=++run;speak(d.pt,0);return}
  if(d.r){S.rate=+d.r;saveVoices();document.querySelectorAll("#pace button").forEach(x=>x.setAttribute("aria-pressed",x.dataset.r===d.r));return}
  if(b.id==="start"){act("st");session(S.mode);return}
  if(d.c==="resume"){session(S.mode,true);return}
  if(d.c==="stop"){stopAll();return}
  if(d.c==="next"||d.c==="retry"||d.c==="hear"){if(waiter){const w=waiter;waiter=null;w(d.c)}return}
  if(d.a){
    const li=b.closest(".line");const i=+li.dataset.i;
    if(PAUSED===i&&waiter&&(d.a==="play"||d.a==="mic")){act(d.a==="play"?"ls":"sa");const w=waiter;waiter=null;w(d.a==="play"?"hear":"retry");return}
    if(d.a==="play"){act("ls");playLine(i)}
    else if(d.a==="mic"){act("sa");quickSpeak(i)}
    else if(d.a==="zh")li.classList.toggle("open");
    else if(d.a==="edit")openEditor(i);
    return}
  if(b.id==="copyRep"){
    const ta=$("#report");const m=$("#repMsg");
    const fallback=()=>{ta.select();m.textContent="Selected. Press Ctrl+C (or Copy) to copy."};
    try{navigator.clipboard.writeText(ta.value).then(()=>{m.textContent="Copied."},fallback)}catch(err){fallback()}
    return}
  if(b.id==="clearRep"){if(!confirm("Delete the whole practice record in this browser? This cannot be undone.\n\u5220\u9664\u672C\u6D4F\u89C8\u5668\u4E2D\u7684\u5168\u90E8\u5B66\u4E60\u8BB0\u5F55\uFF1F\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\u3002"))return;P={};saveP();A={};OPENID=null;try{localStorage.removeItem("sln-activity")}catch(e){}renderReport();setPchip();$("#repMsg").textContent="Log cleared.";return}
});
document.addEventListener("change",e=>{
  if(e.target.id==="pfOk"){const it=curItem();const r=E[it.id]=E[it.id]||{lines:{}};r.ok=e.target.checked;saveE();renderStageNow();return}
  if(e.target.id==="scriptSel"){S.script=+e.target.value;saveLast();renderStage();return}
  if(e.target.id==="zhToggle"){S.zh=e.target.checked;document.body.classList.toggle("zh-on",S.zh)}
  if(e.target.id==="hideToggle"){S.hide=e.target.checked;document.body.classList.toggle("hide-text",S.hide)}
});
[["#whoName","name"],["#whoCls","cls"]].forEach(([q,k])=>{const x=$(q);if(!x)return;x.value=WHO[k]||"";x.addEventListener("input",()=>{WHO[k]=x.value.trim();saveWho();renderReport()})});
window.addEventListener("storage",e=>{if(e.key==="sln-activity"){readA();renderReport()}});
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
  S.lvl=k;S.topic=0;S.sub=0;S.script=0;S.fmt="conv";OPENID=null;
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
  renderReport();renderLevels();renderPicker();renderStage();resumeBanner();
}
boot();
/* ---------- search (v18.14): topic, subtopic and lesson titles at all levels, English or Chinese ---------- */
(function(){
  const box=$("#findBox"),list=$("#findList"),wrap=$("#find");if(!box||!list)return;
  const SAME={theatre:"theater",colour:"color",neighbour:"neighbor",centre:"center",travelling:"traveling",enquiry:"inquiry",enquiries:"inquiries",programme:"program",organisation:"organization"};
  const plain=t=>String(t||"").toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/'s\b/g,"").replace(/'/g,"").replace(/[^a-z0-9\u4e00-\u9fff]+/g," ").trim().split(" ").map(w=>SAME[w]||SAME[w.replace(/s$/,"")]||w).join(" ");
  const has=(hay,w)=>{ /* English: beginning of a word, singular or plural; Chinese: anywhere */
    if(/[\u4e00-\u9fff]/.test(w))return hay.replace(/ /g,"").includes(w);
    const h=" "+hay+" ";if(w.length<3)return h.includes(" "+w+" ");
    if(h.includes(" "+w))return true;
    return w.length>3&&/s$/.test(w)&&!/ss$/.test(w)&&(h.includes(" "+w.slice(0,-1))||(/ies$/.test(w)&&h.includes(" "+w.slice(0,-3)+"y")));
  };
  const all=(hay,ws)=>ws.every(w=>has(hay,w));
  const STOP=new Set(["a","an","the","of","to","in","at","for","and","about"]);
  function search(q){
    let ws=plain(q).split(" ").filter(Boolean);const main=ws.filter(w=>!STOP.has(w));if(main.length)ws=main;
    const top=[],les=[];if(!ws.length)return{top,les};
    Object.keys(LEVELDATA||{}).forEach(l=>LEVELDATA[l].forEach((t,ti)=>{
      const tn=plain(t.en+" "+t.zh),tHit=all(tn,ws);
      if(tHit)top.push({l:+l,t:ti,s:-1,en:t.en,zh:t.zh,at:"Level "+l+" \u203A Topic"});
      t.subs.forEach((s,si)=>{
        const sn=plain(s.en+" "+s.zh),sHit=all(sn,ws);
        if(sHit)top.push({l:+l,t:ti,s:si,en:s.en,zh:s.zh,at:"Level "+l+" \u203A "+t.en});
        s.scripts.forEach(x=>{
          const n=plain(x.title+" "+x.zh);
          const r=all(n,ws)?((" "+n).startsWith(" "+ws.join(" "))?0:1):(sHit?2:(all(n+" "+sn+" "+tn,ws)?3:-1));
          if(r>=0)les.push({r,id:x.id,en:x.title,zh:x.zh,at:"Level "+l+" \u203A "+t.en+" \u203A "+s.en});
        });
      });
    }));
    les.sort((a,b)=>a.r-b.r);return{top,les};
  }
  const MAX=40;
  const row=(o,attr)=>'<button type="button" class="fitem" '+attr+'><span class="fen">'+esc(o.en)+' <small>'+esc(o.zh||"")+'</small></span><span class="fat">'+esc(o.at)+'</span></button>';
  function close(){list.hidden=true}
  function draw(){
    const q=box.value.trim();if(!q){list.innerHTML="";close();return}
    const {top,les}=search(q);let h="";
    if(!top.length&&!les.length&&/^[a-z0-9]{1,2}$/i.test(q)){close();return} /* still typing */
    if(top.length)h+='<p class="fh">Topics ('+top.length+')</p>'+top.map(o=>row(o,'data-find="'+[o.l,o.t,o.s].join(",")+'"')).join("");
    if(les.length)h+='<p class="fh">Lessons ('+les.length+(les.length>MAX?", first "+MAX+" shown":"")+')</p>'+les.slice(0,MAX).map(o=>row(o,'data-findid="'+esc(o.id)+'"')).join("");
    list.innerHTML=h||'<p class="fnone" role="status">Nothing found. Try one shorter word, for example <b>hotel</b>, <b>doctor</b> or <b>\u8D2D\u7269</b>.</p>';
    list.hidden=false;list.scrollTop=0;
  }
  function show(l,t,s,id){
    close();box.value="";list.innerHTML="";BANNER=false;const slot=$("#resumeSlot");if(slot)slot.innerHTML="";
    setLevel(l);S.topic=t;S.sub=Math.max(0,s);S.notePart=null;S.noteTerm="";S.fmt="conv";
    S.script=id?Math.max(0,curSub().items.findIndex(y=>y.id===id)):0;
    if(id||s>=0)saveLast(true);
    renderLevels();renderPicker();renderStage();
    (id||s>=0?$("#stage"):$("#picker")).scrollIntoView({behavior:"smooth",block:"start"});
  }
  box.addEventListener("input",draw);box.addEventListener("focus",draw);
  list.addEventListener("click",e=>{const b=e.target.closest(".fitem");if(!b)return;
    if(b.dataset.findid){const f=findLesson(b.dataset.findid);if(f)show(f.lvl,f.topic,f.sub,f.id)}
    else{const p=b.dataset.find.split(",").map(Number);show(p[0],p[1],p[2])}});
  wrap.addEventListener("keydown",e=>{
    const it=[...list.querySelectorAll(".fitem")],k=it.indexOf(document.activeElement);
    if(e.key==="Escape"){close();box.focus({preventScroll:true});close();e.preventDefault()}
    else if(e.key==="ArrowDown"&&it.length){(it[k+1]||it[0]).focus();e.preventDefault()}
    else if(e.key==="ArrowUp"&&k>=0){(k?it[k-1]:box).focus();e.preventDefault()}
    else if(e.key==="Enter"&&document.activeElement===box&&it.length&&!e.isComposing){it[0].click();e.preventDefault()}
  });
  document.addEventListener("pointerdown",e=>{if(!wrap.contains(e.target))close()});
})();
(function(){const d=$("#helpDlg");if(!d)return;
  const open=()=>{try{d.showModal()}catch(e){d.setAttribute("open","")}};
  ["#helpBtn","#helpBtn2"].forEach(i=>{const x=$(i);if(x)x.addEventListener("click",open)});
  $("#helpClose").addEventListener("click",()=>d.close());
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
})();
window.__S=S;window.__Mic=Mic;
})();

/* v18.2 Chinese tooltips on buttons */
(function(){
  const Z={"Conversations":"\u5BF9\u8BDD","Speeches":"\u6F14\u8BB2","Talks":"\u8C08\u8BDD","Interviews":"\u8BBF\u8C08","Discussions":"\u8BA8\u8BBA","Notes":"\u6559\u5B66\u7B14\u8BB0\uFF1A\u96BE\u70B9\u548C\u6587\u5316\u80CC\u666F","Key Phrases":"\u5173\u952E\u77ED\u8BED","Listen":"\u542C","Say it":"\u8BF4\u4E00\u8BF4\uFF08\u8DDF\u8BFB\uFF09","\u4E2D":"\u663E\u793A\u8FD9\u53E5\u7684\u4E2D\u6587","Start":"\u5F00\u59CB","Stop":"\u505C\u6B62","Listen again":"\u518D\u542C\u4E00\u904D","Next line":"\u4E0B\u4E00\u53E5","Finish":"\u5B8C\u6210","Repeat after me":"\u8DDF\u6211\u8BFB","Role-play":"\u89D2\u8272\u626E\u6F14","Test":"\u6D4B\u8BD5\u9EA6\u514B\u98CE","Help ?":"\u5E2E\u52A9","Copy report":"\u590D\u5236\u5B66\u4E60\u62A5\u544A","Clear my log":"\u6E05\u9664\u6211\u7684\u8BB0\u5F55","0.75":"\u6162\u901F","1":"\u6B63\u5E38\u901F\u5EA6","1.25":"\u5FEB\u901F","Try again":"\u518D\u8BD5\u4E00\u6B21","Try the next lesson":"\u8BD5\u8BD5\u4E0B\u4E00\u8BFE","No thanks":"\u4E0D\u7528\u4E86","Save":"\u4FDD\u5B58","Cancel":"\u53D6\u6D88","\u270E":"\u7F16\u8F91\u8FD9\u4E00\u884C","Browser voices":"\u6D4F\u89C8\u5668\u8BED\u97F3","Exit teacher mode":"\u9000\u51FA\u6559\u5E08\u6A21\u5F0F","Download corrections":"\u4E0B\u8F7D\u4FEE\u6539","Clear my edits":"\u6E05\u9664\u6211\u7684\u4FEE\u6539","Continue \u25B6":"\u7EE7\u7EED\u4E0A\u6B21\u7684\u5B66\u4E60","Show all notes \u00B7 \u663E\u793A\u5168\u90E8\u7B14\u8BB0":"\u663E\u793A\u8FD9\u8BFE\u7684\u5168\u90E8\u7B14\u8BB0","Level 1 \u00B7 Foundation":"\u4E00\u7EA7\u00B7\u57FA\u7840","Level 2 \u00B7 Intermediate":"\u4E8C\u7EA7\u00B7\u4E2D\u7EA7","Level 3 \u00B7 Advanced":"\u4E09\u7EA7\u00B7\u9AD8\u7EA7"};
  const ZL={"Hide English":"\u9690\u85CF\u82F1\u6587\uFF0C\u505A\u542C\u529B\u7EC3\u4E60"};
  let busy=false;
  function tip(){
    busy=false;
    document.querySelectorAll("button,label.chk").forEach(b=>{
      if(b.getAttribute("title")&&!b.dataset.ztip)return;
      let t=(b.textContent||"").replace(/\s+/g," ").trim();
      let z=Z[t]||ZL[t]||(b.matches("label.chk")&&/Show Chinese/.test(t)?"\u663E\u793A\u4E2D\u6587\u7FFB\u8BD1":"")||(b.matches("label.chk")&&/Hide English/.test(t)?ZL["Hide English"]:"");
      if(!z&&b.dataset.goto)z="\u8DF3\u5230\u8FD9\u8BFE\u67E5\u770B";
      if(z){b.setAttribute("title",z);b.dataset.ztip="1"}
    });
  }
  new MutationObserver(()=>{if(!busy){busy=true;requestAnimationFrame(tip)}}).observe(document.body,{childList:true,subtree:true});
  tip();
})();
