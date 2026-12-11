/* Teacher's phone remote that keeps working on every page.
   The menu creates a room code (kept for this browser tab); every game page re-opens the same room,
   so the phone reconnects by itself after a game opens. On the menu the phone picks games; inside a game it
   can go back to the menu, show the students' QR (the game's phone mode), start a class battle or change level. */
(function(){
 const me=document.currentScript,ROOT=new URL('../',me.src).href;
 const isMenu=!!document.getElementById('remoteB');
 const KEY='srsc-remote-room';
 let code=null;try{code=sessionStorage.getItem(KEY)}catch(e){}
 const load=src=>new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
 const css=`.rmM{position:fixed;inset:0;background:#0009;display:grid;place-items:center;z-index:60;padding:16px}.rmM[hidden]{display:none}
.rmS{background:#fff;color:#14286b;border-radius:26px;padding:22px;max-width:560px;width:100%;font-family:Andika,system-ui,sans-serif;text-align:center}
.rmS h2{margin:0 0 4px;font:800 28px "Baloo 2",sans-serif}.rmQ{display:inline-block;background:#fff;padding:10px;border:2px solid #eee;border-radius:14px;margin:10px 0}
.rmC{font:800 36px "Baloo 2",sans-serif;letter-spacing:4px;color:#0d7b8f}.rmB{border:0;border-radius:16px;padding:0 22px;min-height:48px;font:800 18px "Baloo 2",sans-serif;cursor:pointer;color:#fff;background:#0d7b8f;margin:6px}
.rmChip{position:fixed;left:50%;transform:translateX(-50%);bottom:10px;z-index:59;background:#2fb35b;color:#fff;border:0;border-radius:999px;padding:0 14px;min-height:40px;font:800 14px "Baloo 2",sans-serif;cursor:pointer;box-shadow:0 4px 0 #1d7a3c}`;
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 let peer=null,conns=new Set(),modal=null,chip=null;
 function ui(){
  modal=document.createElement('div');modal.className='rmM';modal.hidden=true;
  modal.innerHTML=`<div class="rmS" role="dialog" aria-label="Alat kawalan telefon"><h2>📱 Alat Kawalan Guru</h2><p>Imbas dengan telefon guru. Telefon akan kekal tersambung walaupun permainan bertukar.</p><div class="rmQ"></div><div>Kod bilik</div><div class="rmC">····</div><p class="rmT">Menyambung…</p><button class="rmB rmX">Tutup</button><button class="rmB rmOff" style="background:#e5483a">Matikan alat kawalan</button></div>`;
  document.body.appendChild(modal);modal.querySelector('.rmX').onclick=()=>modal.hidden=true;modal.querySelector('.rmOff').onclick=stop;
  chip=document.createElement('button');chip.className='rmChip';chip.hidden=true;chip.textContent='📱 Alat kawalan';chip.onclick=()=>{modal.hidden=false};document.body.appendChild(chip)}
 const send=(c,m)=>{try{c.open&&c.send(m)}catch(e){}};
 // what the phone can do on this page
 const first=sels=>sels.map(s=>document.querySelector(s)).find(e=>e&&!e.hidden&&e.offsetParent!==null);
 function pageInfo(){
  if(isMenu){const list=[...document.querySelectorAll('.band')].map(s=>({title:[...s.querySelector('h2').childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim(),icon:(s.querySelector('h2 .ic')||{}).textContent||'',
   games:[...s.querySelectorAll('a.card')].map(a=>({href:a.getAttribute('href'),name:a.querySelector('b').textContent,em:a.dataset.em||(a.querySelector('.big')||{textContent:'🎮'}).textContent}))}));return {t:'page',menu:true,list}}
  const h1=document.querySelector('h1');const title=h1?([...h1.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()||h1.textContent):document.title;
  return {t:'page',menu:false,title:title.replace(/\s+/g,' ').trim().slice(0,40),can:{qr:!!first(QR),battle:!!first(BATTLE),levels:document.querySelectorAll('#tabs button').length}}}
 const QR=['#sPhone','#phone','#phB'],BATTLE=['#sBattle','#btB','#rush'];
 function onMsg(c,m){if(!m||typeof m!=='object')return;
  if(m.t==='hello'){send(c,pageInfo());return}
  if(isMenu){const card=h=>document.querySelector(`a.card[href="${CSS.escape(h)}"]`);
   if(m.t==='focus'){const el=card(m.href);if(!el)return;document.querySelectorAll('a.card.focus').forEach(x=>x.classList.remove('focus'));el.classList.add('focus');el.scrollIntoView({behavior:'smooth',block:'center'})}
   else if(m.t==='open'){const el=card(m.href);if(el){send(c,{t:'opening',name:el.querySelector('b').textContent});setTimeout(()=>location.href=el.href,300)}}
   else if(m.t==='top')window.scrollTo({top:0,behavior:'smooth'});
   else if(m.t==='music'){const b=document.getElementById('music');b&&b.click()}
   return}
  if(m.t==='menu'){send(c,{t:'opening',name:'Menu'});setTimeout(()=>location.href=ROOT,300)}
  else if(m.t==='qr'){const b=first(QR);b&&b.click()}
  else if(m.t==='battle'){const b=first(BATTLE);b&&b.click()}
  else if(m.t==='level'){const tabs=[...document.querySelectorAll('#tabs button')];if(!tabs.length)return;let i=tabs.findIndex(t=>t.getAttribute('aria-pressed')==='true'||t.getAttribute('aria-selected')==='true'||t.classList.contains('on'));i=(i+(m.d||1)+tabs.length)%tabs.length;tabs[i].click()}
  else if(m.t==='closeqr'){document.querySelectorAll('.phM').forEach(x=>x.hidden=true)}}
 function start(tries=0){
  if(!code){code=String(Math.floor(1000+Math.random()*9000));try{sessionStorage.setItem(KEY,code)}catch(e){}}
  Promise.all([load('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'),isMenu?load('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'):Promise.resolve()]).then(()=>{
   peer=new Peer('srsc-menu-'+code);
   peer.on('open',()=>{chip.hidden=isMenu;const q=modal.querySelector('.rmQ');modal.querySelector('.rmC').textContent=code;modal.querySelector('.rmT').textContent='Sedia! Imbas kod QR.';
    if(isMenu&&window.QRCode){q.innerHTML='';new QRCode(q,{text:ROOT+'remote.html?room='+code,width:200,height:200})}
    const b=document.getElementById('remoteB');if(b)b.setAttribute('aria-pressed','true')});
   peer.on('connection',c=>{conns.add(c);c.on('open',()=>send(c,pageInfo()));c.on('data',m=>onMsg(c,m));c.on('close',()=>conns.delete(c))});
   peer.on('error',e=>{if(e.type==='unavailable-id'&&tries<12){try{peer.destroy()}catch(x){}setTimeout(()=>start(tries+1),1500)}});
  }).catch(()=>{})}
 function stop(){try{peer&&peer.destroy()}catch(e){}peer=null;code=null;try{sessionStorage.removeItem(KEY)}catch(e){}modal.hidden=true;chip.hidden=true;const b=document.getElementById('remoteB');if(b)b.setAttribute('aria-pressed','false')}
 function init(){ui();
  const b=document.getElementById('remoteB');if(b)b.addEventListener('click',()=>{modal.hidden=false;if(!peer)start()});
  if(code)start();     // the teacher turned the remote on earlier in this tab: reopen the same room
  window.addEventListener('pagehide',()=>{try{peer&&peer.destroy()}catch(e){}})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
