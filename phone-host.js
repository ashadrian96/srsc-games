/* Shared "phone mode" for the big-screen games.
   PhoneHost({game, button, onStart, onAnswer}) adds a QR modal; phones open ../phone.html?game=..&room=....
   Uses the free PeerJS cloud service, so the big screen and phones need internet. */
(function(){
const css=`.phM{position:fixed;inset:0;background:#0009;display:grid;place-items:center;z-index:40;padding:16px}
.phM[hidden]{display:none}.phS{background:#fff;color:#1b2a44;border-radius:26px;padding:22px;max-width:640px;width:100%;max-height:90vh;overflow:auto;font-family:Andika,system-ui,sans-serif}
.phS h2{margin:0;font:800 30px/1.1 "Baloo 2",sans-serif}.phS p{margin:4px 0 14px;color:#56627a}
.phG{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:start}
.phQ{background:#fff;padding:10px;border-radius:14px;width:220px;height:220px;border:2px solid #eee}.phQ img,.phQ canvas{width:200px!important;height:200px!important}
.phC{font:800 40px/1 "Baloo 2",sans-serif;letter-spacing:4px;color:#0d7b8f}.phU{font-size:14px;word-break:break-all;color:#56627a}
.phP{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.phP span{background:#eef3f8;border-radius:999px;padding:2px 10px;font-weight:700;font-size:15px}
.phB{border:0;border-radius:16px;padding:0 24px;min-height:48px;font:800 18px "Baloo 2",sans-serif;cursor:pointer;color:#fff;background:#0d7b8f;margin:6px 6px 0 0}
.phChip{position:fixed;right:12px;bottom:12px;z-index:35;background:#0d7b8f;color:#fff;border:0;border-radius:999px;padding:0 16px;min-height:48px;font-weight:700;cursor:pointer;box-shadow:0 4px 0 #074552}
.phChip[hidden]{display:none}@media(max-width:600px){.phG{grid-template-columns:1fr}}`;
function loadScript(src){return new Promise((ok,no)=>{if(document.querySelector(`script[src="${src}"]`))return ok();const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.PhoneHost=function(opt){
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const m=document.createElement('div');m.className='phM';m.hidden=true;
 m.innerHTML=`<div class="phS" role="dialog" aria-label="Phone mode"><h2>Phone mode</h2><p>${opt.intro||'Scan with a phone camera to join. Everyone answers on their phone; the first right answer wins the point for their team.'}</p>
 <div class="phG"><div class="phQ"></div><div><div>Room code</div><div class="phC">····</div><div class="phU"></div><p class="phT" style="font-weight:700;color:#1b2a44">Connecting…</p><div class="phP"></div></div></div>
 <button class="phB phGo">Start playing</button><button class="phB phEnd" style="background:#e5483a">End phone mode</button></div>`;
 document.body.appendChild(m);
 const chip=document.createElement('button');chip.className='phChip';chip.hidden=true;document.body.appendChild(chip);
 const q=s=>m.querySelector(s);
 const H={on:false,peer:null,conns:new Map(),cur:null,tried:new Set()};
 const send=(c,msg)=>{try{c.open&&c.send(msg)}catch(e){}};
 H.all=msg=>H.conns.forEach(p=>send(p.conn,msg));
 const list=()=>{const ps=[...H.conns.values()].filter(p=>p.name&&!p.gone);chip.textContent=`📱 ${ps.length} ${ps.length===1?'phone':'phones'} · show QR`;q('.phP').innerHTML=ps.map(p=>`<span>${p.team?'🐘':'🐅'} ${esc(p.name)}</span>`).join('')||'<span>No phones yet</span>'};
 H.question=(qid,data)=>{if(!H.on)return;H.tried=new Set();H.cur={t:'q',qid,...data};H.all(H.cur)};
 H.result=data=>{if(!H.on)return;H.cur=null;H.all({t:'res',...data})};
 async function start(){
  m.hidden=false;q('.phT').textContent='Connecting…';
  try{await loadScript('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js');await loadScript('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js')}catch(e){q('.phT').textContent='Could not load phone mode. Check the internet connection.';return}
  const code=String(Math.floor(1000+Math.random()*9000));
  const peer=new Peer(`srsc-${opt.game}-${code}`);H.peer=peer;
  peer.on('open',()=>{H.on=true;opt.button&&opt.button.setAttribute('aria-pressed',true);
   const url=new URL((opt.phoneUrl||`../phone.html?game=${opt.game}&room=`)+code,location.href).href;
   q('.phC').textContent=code;q('.phU').textContent=url;q('.phQ').innerHTML='';
   new QRCode(q('.phQ'),{text:url,width:200,height:200,correctLevel:QRCode.CorrectLevel.M});
   q('.phT').textContent='Ready! Waiting for phones…';list();opt.onOpen&&opt.onOpen()});
  peer.on('disconnected',()=>{if(H.on&&H.peer===peer)try{peer.reconnect()}catch(e){}});   // lost the PeerJS server for a moment: keep the room code alive
  peer.on('error',e=>{if(e.type==='unavailable-id'){peer.destroy();start();return}if(H.on&&['network','server-error','socket-error','socket-closed','disconnected'].includes(e.type)){q('.phT').textContent='Menyambung semula…';setTimeout(()=>{try{peer.reconnect()}catch(x){}},3000);return}q('.phT').textContent='Phone mode problem: '+e.type+'. The school Wi-Fi may block it; try mobile data.'});
  peer.on('connection',conn=>{const K=conn.connectionId||(conn.peer+':'+Date.now());H.conns.set(K,{conn,name:'',team:0});   // keyed per connection: a phone that reconnects keeps the same peer id
   conn.on('data',msg=>{const p=H.conns.get(K);if(!p||!msg||typeof msg!=='object')return;
    if(msg.t==='ping'){send(conn,{t:'pong',ts:msg.ts});return}   // keep-alive from phones that reconnect by themselves (shared/phone-link.js)
    if(msg.t==='join'){
     if(msg.pid){for(const [k,o] of H.conns)if(k!==K&&o.pid===msg.pid){   // same phone coming back: give it its old place (name, team, turn)
       H.conns.delete(k);try{o.conn.close()}catch(e){}o.conn=conn;o.gone=0;H.conns.set(K,o);break}}
     const q2=H.conns.get(K);q2.pid=msg.pid||q2.pid;q2.gone=0;q2.name=String(msg.name||'Player').slice(0,16);q2.team=msg.team===1?1:0;list();if(!msg.re||!opt.onRejoin)opt.onJoin&&opt.onJoin(q2);else opt.onRejoin(q2);if(H.cur)send(conn,H.cur);return}
    if(msg.t==='ans'){if(!H.cur||msg.qid!==H.cur.qid||H.tried.has(conn.peer))return;H.tried.add(conn.peer);
     const ok=opt.onAnswer(p,msg);if(!ok)send(conn,{t:'wrong'});return}
    if(msg.t==='again'){const now=Date.now();if(now-(H.lastAgain||0)<2500)return;H.lastAgain=now;   // a student asks to hear the question again
     if(opt.onAgain)opt.onAgain();else{const b=['#hear','#listen','#say','#pic'].map(s=>document.querySelector(s)).find(Boolean);b&&b.click()}return}
    opt.onMessage&&opt.onMessage(p,msg,m2=>send(conn,m2))});
   conn.on('close',()=>{const p=H.conns.get(K);if(!p||p.conn!==conn)return;
    if(p.pid){p.gone=Date.now();list();setTimeout(()=>{const x=H.conns.get(K);if(x&&x.gone&&Date.now()-x.gone>=59000){H.conns.delete(K);list()}},60000)}   // phones that can reconnect keep their place for a minute
    else{H.conns.delete(K);list()}})});
 }
 H.stop=()=>{H.on=false;try{H.all({t:'end'});H.peer&&H.peer.destroy()}catch(e){}H.conns.clear();H.peer=null;opt.button&&opt.button.setAttribute('aria-pressed',false);m.hidden=true;chip.hidden=true;opt.onStop&&opt.onStop()};
 if(opt.button)opt.button.addEventListener('click',()=>{if(H.on)m.hidden=false;else start()});
 q('.phGo').onclick=()=>{m.hidden=true;chip.hidden=false;opt.onStart&&opt.onStart()};
 q('.phEnd').onclick=H.stop;chip.onclick=()=>{m.hidden=false};
 document.addEventListener('keydown',e=>{if(e.key==='Escape')m.hidden=true});
 return H;
};
})();
