/* SRSC shared game engine: audio, voice clips, multiple-choice game flow, class battle, phone mode.
   Pages provide the scene and CSS; the engine fills #tabs, #opts, #battle and the top-bar buttons. */
(function(){
const $=id=>document.getElementById(id);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ---------- audio ----------
const A={ac:null,master:null,mus:null,vo:null,musicOn:true,voiceOn:true,timer:null,buf:{},seq:0,src:null,pattern:null};
A.init=function(){if(A.ac){try{A.ac.resume()}catch(e){}return}try{const ac=new (window.AudioContext||window.webkitAudioContext)();A.ac=ac;A.master=ac.createGain();A.master.gain.value=.5;A.master.connect(ac.destination);A.mus=ac.createGain();A.mus.gain.value=.08;A.mus.connect(A.master);A.vo=ac.createGain();A.vo.gain.value=1.7;A.vo.connect(A.master);A.startMusic()}catch(e){A.ac=null}};
A.note=function(f,t,d,type='triangle',v=.3,dest){const ac=A.ac;if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(dest||A.master);o.start(t);o.stop(t+d+.05)};
A.noise=function(t,d,type,freq,v){const ac=A.ac;if(!ac)return;const n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(A.master);s.start(t)};
const T=()=>A.ac?A.ac.currentTime:0;
A.sfx={
 tap(){A.note(660,T(),.1,'sine',.25)},
 pop(i=0){const f=[523,587,659,784,880][i%5];A.note(f,T(),.16,'sine',.3);A.note(f*2,T()+.03,.1,'sine',.1)},
 win(){[523,659,784,1047].forEach((f,i)=>A.note(f,T()+i*.09,.28,'triangle',.3));A.note(1568,T()+.42,.35,'sine',.15)},
 oops(){const ac=A.ac;if(!ac)return;const t=T(),o=ac.createOscillator(),g=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(320,t);o.frequency.exponentialRampToValueAtTime(130,t+.4);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g);g.connect(A.master);o.start(t);o.stop(t+.5)},
 whoosh(){A.noise(T(),.4,'bandpass',1200,.4)},
 splash(){A.noise(T(),.5,'lowpass',1300,.6);A.note(180,T(),.25,'sine',.3)},
 sparkle(){[1319,1568,1760,2093].forEach((f,i)=>A.note(f,T()+i*.06,.2,'sine',.12))},
 fanfare(){[523,523,659,784,659,784,1047].forEach((f,i)=>A.note(f,T()+i*.12,.22,'square',.1))},
 boom(){A.noise(T(),.6,'lowpass',400,.9);A.note(70,T(),.5,'sine',.5)}
};
A.setMusic=function(p){A.pattern=p};
A.startMusic=function(){if(A.timer||!A.ac)return;const p=A.pattern||{mel:[523,659,784,659,587,698,784,0,523,659,784,1047,988,784,659,0],bass:[131,175,147,196],ms:200,wave:'triangle'};let s=0;
 A.timer=setInterval(()=>{if(!A.musicOn||!A.ac)return;const t=T()+.02,f=p.mel[s%p.mel.length];if(f)A.note(f,t,p.ms/1000*.9,p.wave||'triangle',.45,A.mus);if(s%4===0)A.note(p.bass[(s/4)%p.bass.length],t,p.ms/1000*2,'sine',.7,A.mus);s++},p.ms)};
A.url=k=>k.startsWith('shared:')?'../shared/audio/'+k.slice(7)+'.mp3':'audio/'+k+'.mp3';
A.load=function(k){if(!A.buf[k])A.buf[k]=fetch(A.url(k)).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>A.ac.decodeAudioData(a));return A.buf[k]};
A.tts=function(text,lang){if(!A.voiceOn||!text)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang||'ms-MY';u.rate=.9;speechSynthesis.speak(u)}catch(e){}};
A.say=async function(keys,fallback,lang){if(!A.voiceOn||!keys||!keys.length)return;const id=++A.seq;try{A.src&&A.src.stop()}catch(e){}
 if(!A.ac){A.tts(fallback,lang);return}A.mus.gain.setTargetAtTime(.02,T(),.05);
 for(const k of keys){if(id!==A.seq)return;let b;try{b=await A.load(k)}catch(e){continue}if(id!==A.seq)return;
  await new Promise(r=>{const s=A.ac.createBufferSource();s.buffer=b;s.connect(A.vo);s.onended=r;A.src=s;s.start()});await new Promise(r=>setTimeout(r,140))}
 if(id===A.seq)A.mus.gain.setTargetAtTime(.08,T(),.3)};
A.stop=function(){A.seq++;try{A.src&&A.src.stop();speechSynthesis.cancel()}catch(e){}};
// ---------- effects ----------
function confetti(n=44,cols=['#e5483a','#ffc83d','#2fb35b','#1f6fd1','#ff7ac6','#fff']){for(let i=0;i<n;i++){const d=document.createElement('div');d.className='srsc-conf';d.style.left=Math.random()*100+'vw';d.style.background=cols[i%cols.length];d.style.animationDuration=(1.3+Math.random()*1.4)+'s';d.style.animationDelay=Math.random()*.3+'s';document.body.appendChild(d);setTimeout(()=>d.remove(),3200)}}
const st=document.createElement('style');st.textContent=`.srsc-conf{position:fixed;top:-20px;width:12px;height:18px;border-radius:3px;pointer-events:none;z-index:60;animation:srscfall linear forwards}@keyframes srscfall{to{transform:translateY(110vh) rotate(720deg)}}
.srsc-shake{animation:srscsh .45s}@keyframes srscsh{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}
.srsc-bar button[aria-pressed=false].tg{opacity:.5;text-decoration:line-through}
.srsc-battle{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center}.srsc-battle[hidden]{display:none}
.srsc-team{background:#fff;color:#1b2a44;border-radius:18px;padding:6px 14px;display:flex;align-items:center;gap:10px;opacity:.55;transition:.2s;box-shadow:0 4px 0 #0002}
.srsc-team.on{opacity:1;outline:5px solid #ffc83d;transform:scale(1.03)}.srsc-team .e{font-size:30px}.srsc-team b{flex:1}.srsc-team .n{font:800 28px "Baloo 2",sans-serif}
.srsc-vs{text-align:center;font-weight:700;font-size:14px;line-height:1.2}.srsc-vs button{display:block;margin:4px auto 0;min-height:40px;border-radius:12px;padding:0 12px;border:0;background:#ffffff33;color:inherit;font:inherit;font-size:14px;cursor:pointer}
@media (prefers-reduced-motion:reduce){.srsc-conf,.srsc-shake{animation:none!important}}`;document.head.appendChild(st);
// ---------- strings ----------
const LANG={
 ms:{cheers:[['shared:ms_syabas','Syabas!'],['shared:ms_bagus','Bagus!'],['shared:ms_hebat','Hebat!'],['shared:ms_pandai','Pandainya!'],['shared:ms_betul','Betul!']],
     tryk:[['shared:ms_cuba','Cuba lagi.'],['shared:ms_hampir','Hampir betul! Cuba lagi.']],
     teams:[['Harimau','🐅','shared:ms_giliran_h','shared:ms_menang_h'],['Gajah','🐘','shared:ms_giliran_g','shared:ms_menang_g']],
     battle:'⚔ Lawan Kelas',phone:'📱 Mod Telefon',music:'♪ Muzik',voice:'Suara',first:'Pertama capai 10 mata',restart:'Mula semula',team:'Pasukan',turn:'giliran anda!',wins:'menang!',point:'Satu mata untuk',was:'Jawapannya:',phoneIntro:'Imbas dengan kamera telefon untuk masuk. Semua jawab di telefon; jawapan betul pertama dapat mata untuk pasukan.'},
};
LANG.en={...LANG.ms,cheers:[['shared:en_welldone','Well done!'],['shared:en_greatjob','Great job!'],['shared:en_super','Super!']],tryk:[['shared:en_again',"Let's try again."]],
 teams:[['Tiger','🐅','',''],['Elephant','🐘','','']],battle:'⚔ Class Battle',phone:'📱 Phone Mode',music:'♪ Music',voice:'Voice',first:'First to 10 points',restart:'Restart',team:'Team',turn:'your turn!',wins:'wins!',point:'One point for',was:'The answer:',phoneIntro:'Scan with the phone camera to join. Everyone answers on their phone; the first right answer wins a point for the team.'};
LANG.ar={...LANG.ms,cheers:[['shared:ar_ahsanta','أَحْسَنْتَ!'],['shared:ar_mumtaz','مُمْتَازٌ!'],['shared:ar_jayyid','جَيِّدٌ!'],['shared:ar_ahsanta','أَحْسَنْتَ!']],tryk:[['shared:ar_hawil','حَاوِلْ مَرَّةً أُخْرَى'],['shared:ms_cuba','Cuba lagi.']]};
// ---------- pick game ----------
window.SRSC={$,shuffle,pick,esc,A,confetti,
 create(cfg){
  const L=LANG[cfg.lang||'ms'];const G={cfg,L,lv:0,q:null,round:0,locked:false,score:0,streak:0,started:false,
   bt:{on:false,s:[0,0],t:0,over:false,target:cfg.target||10},PH:null};
  if(cfg.music)A.setMusic(cfg.music);
  // top bar
  const bar=$('bar');bar.classList.add('srsc-bar');
  bar.insertAdjacentHTML('beforeend',`<button class="pill" id="sBattle" aria-pressed="false">${L.battle}</button><button class="pill" id="sPhone" aria-pressed="false">${L.phone}</button><button class="pill tg" id="sMus" aria-pressed="true">${L.music}</button><button class="pill tg" id="sVoi" aria-pressed="true">${L.voice}</button>`);
  // battle panel
  const bp=$('battle');bp.className='srsc-battle';bp.hidden=true;
  bp.innerHTML=L.teams.map((t,i)=>`<div class="srsc-team" id="sT${i}"><span class="e">${t[1]}</span><b>${L.team} ${t[0]}</b><span class="n" id="sN${i}">0</span></div>`).join(`<div class="srsc-vs">${L.first}<button id="sRst">${L.restart}</button></div>`);
  const drawBattle=()=>{for(const i of [0,1]){$('sN'+i).textContent=G.bt.s[i];$('sT'+i).classList.toggle('on',G.bt.on&&!G.bt.over&&!(G.PH&&G.PH.on)&&G.bt.t===i)}};
  G.drawBattle=drawBattle;
  // tabs
  const tabs=$('tabs');
  const drawTabs=()=>{tabs.innerHTML=cfg.levels.map((l,i)=>`<button data-l="${i}" aria-pressed="${i===G.lv}">${esc(l.name)}<small>${esc(l.sub||'')}</small></button>`).join('')};
  tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;A.init();G.started=true;A.sfx.tap();G.lv=+b.dataset.l;drawTabs();G.next()});
  // question flow
  G.next=function(){
   G.round++;G.locked=false;
   // no repeats: every question in a level is used once before any comes back, and never twice in a row
   const L=cfg.levels[G.lv],H=L._seen||(L._seen={set:new Set(),last:null});const key=x=>[x.text,x.answer,(x.say||[]).join(),x.phonePrompt,x.phonePic].join('|');
   let q,k;for(let i=0;i<(L.seq?1:60);i++){q=L.make(G);k=key(q);if(!H.set.has(k))break;if(i===39){H.set.clear();H.set.add(H.last)}if(i>=39&&k!==H.last)break}
   H.set.add(k);H.last=k;G.q=q;
   const o=$('opts');o.innerHTML='';
   q.opts.forEach(op=>{const b=document.createElement('button');b.className='opt'+(op.cls?' '+op.cls:'');b.dataset.id=op.id;if(op.html!=null)b.innerHTML=op.html;else b.textContent=op.label;if(op.aria)b.setAttribute('aria-label',op.aria);o.appendChild(b)});
   cfg.onQuestion&&cfg.onQuestion(q,G);
   if(G.PH&&G.PH.on)G.PH.question(G.round,{kind:'pick',pic:q.phonePic||'',prompt:q.phonePrompt||q.text||'',opts:q.opts.map(op=>({id:op.id,label:op.phone||op.label||''}))});
   drawBattle();
   if(G.started){const pre=G.bt.on&&!(G.PH&&G.PH.on)?[L.teams[G.bt.t][2]]:[];setTimeout(()=>A.say([...pre,...(q.say||[])],q.sayText,q.lang),300)}
  };
  G.right=function(btn,teamOverride){
   G.locked=true;btn&&btn.classList.add('right');A.sfx.win();confetti();const c=pick(L.cheers);G.score++;G.streak++;
   if(teamOverride!=null)G.bt.t=teamOverride;
   cfg.onRight&&cfg.onRight(G.q,G,btn);
   const r=G.round;
   if(G.bt.on){G.bt.s[G.bt.t]++;drawBattle();
    if(G.bt.s[G.bt.t]>=G.bt.target){G.bt.over=true;drawBattle();const T=L.teams[G.bt.t];setTimeout(()=>{A.sfx.fanfare();confetti(90);cfg.onMessage&&cfg.onMessage(`${L.team} ${T[0]} ${L.wins} ${T[1]}`,'win');A.say([T[3]],'')},1100);return}}
   setTimeout(()=>A.say([c[0],...(G.q.sayAnswer||[])],c[1],G.q.lang),250);
   cfg.onMessage&&cfg.onMessage(c[1]+(G.q.reveal?' '+G.q.reveal:''),'right');
   const auto=G.bt.on||(G.PH&&G.PH.on)||cfg.autoNext!==false;
   if(auto)setTimeout(()=>{if(r===G.round&&!G.bt.over){if(G.bt.on&&!(G.PH&&G.PH.on))G.bt.t^=1;G.next()}},cfg.nextDelay||2600);
  };
  G.wrong=function(btn){
   A.sfx.oops();btn&&(btn.classList.add('wrong'),btn.disabled=true);
   const o=$('opts');o.classList.remove('srsc-shake');void o.offsetWidth;o.classList.add('srsc-shake');G.streak=0;
   cfg.onWrong&&cfg.onWrong(G.q,G,btn);
   const t=pick(L.tryk);
   if(G.bt.on){G.locked=true;const ok=[...o.children].find(b=>b.dataset.id===G.q.answer);ok&&ok.classList.add('right');cfg.onMessage&&cfg.onMessage(L.was+' '+(G.q.reveal||''),'wrong');A.say([t[0]],t[1],G.q.lang);
    const r=G.round;setTimeout(()=>{if(r===G.round&&!G.bt.over){G.bt.t^=1;G.next()}},2800);return}
   cfg.onMessage&&cfg.onMessage(t[1],'wrong');setTimeout(()=>A.say([t[0],...(G.q.say||[])],t[1],G.q.lang),250);
  };
  $('opts').addEventListener('click',e=>{const b=e.target.closest('.opt');if(!b||G.locked||b.disabled)return;A.init();G.started=true;if(G.PH&&G.PH.on)return;b.dataset.id===G.q.answer?G.right(b):G.wrong(b)});
  // buttons
  $('sMus').onclick=()=>{A.init();A.musicOn=!A.musicOn;$('sMus').setAttribute('aria-pressed',A.musicOn)};
  $('sVoi').onclick=()=>{A.voiceOn=!A.voiceOn;$('sVoi').setAttribute('aria-pressed',A.voiceOn);if(!A.voiceOn)A.stop()};
  $('sBattle').onclick=()=>{A.init();G.started=true;G.bt.on=!G.bt.on;G.bt.s=[0,0];G.bt.t=0;G.bt.over=false;$('sBattle').setAttribute('aria-pressed',G.bt.on);bp.hidden=!G.bt.on;A.sfx.fanfare();G.next()};
  $('sRst').onclick=()=>{G.bt.s=[0,0];G.bt.t=0;G.bt.over=false;G.next()};
  if(cfg.replay)$(cfg.replay).addEventListener('click',()=>{A.init();G.started=true;G.q&&A.say(G.q.sayAgain||G.q.say,G.q.sayText,G.q.lang)});
  // phone mode
  try{if(window.PhoneHost)G.PH=PhoneHost({game:cfg.game,button:$('sPhone'),phoneUrl:`../phone.html?game=${cfg.game}&l=ms&t=${encodeURIComponent(cfg.title)}&room=`,intro:L.phoneIntro,
   onOpen(){A.init();G.started=true},
   onStart(){G.bt.on=true;G.bt.s=[0,0];G.bt.over=false;$('sBattle').setAttribute('aria-pressed',true);bp.hidden=false;G.next()},
   onAnswer(p,m){if(G.locked||G.bt.over)return true;if(m.id!==G.q.answer){A.sfx.oops();return false}
    const b=[...$('opts').children].find(x=>x.dataset.id===G.q.answer);G.right(b,p.team);
    cfg.onMessage&&cfg.onMessage(p.name+' — '+L.point+' '+L.team+' '+L.teams[p.team][0]+'!','right');
    G.PH.result({name:p.name,team:p.team,id:G.q.answer,answer:G.q.reveal||''});return true}})}catch(e){G.PH=null}
  // start
  drawTabs();drawBattle();
  const first=()=>{if(G.started)return;A.init();G.started=true;cfg.intro?A.say(cfg.intro,'',cfg.lang):0;setTimeout(()=>G.q&&A.say(G.q.say,G.q.sayText,G.q.lang),cfg.intro?3800:200)};
  if(cfg.startOn)$(cfg.startOn).addEventListener('click',e=>{if(!e.target.closest('button'))first()});
  setTimeout(()=>G.next(),0);
  window.SRSC._G=G;return G;
 }
};
})();
