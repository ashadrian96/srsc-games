/* Phone side of SRSC phone mode: connect to the big screen and STAY connected.
   If the screen locks, the student switches apps or the Wi-Fi blips, the phone reconnects by itself
   (no rescanning). A saved player id (pid) lets the big screen give back the same name, team and turn.
   PhoneLink({id, hello:()=>msg, onOpen(first), onData(msg), onStatus(state,tries)})  state: connecting | open | retry */
(function(){
window.PhoneLink=function(o){
 const L={conn:null,peer:null,stopped:false,first:true,last:0,tries:0,opening:false};
 try{L.pid=localStorage.getItem('srsc-pid')||Math.random().toString(36).slice(2,10);localStorage.setItem('srsc-pid',L.pid)}catch(e){L.pid=Math.random().toString(36).slice(2,10)}
 let rt=null;
 const st=s=>{try{o.onStatus&&o.onStatus(s,L.tries)}catch(e){}};
 const later=()=>{if(L.stopped)return;clearTimeout(rt);const d=Math.min(1500*Math.pow(1.6,L.tries),8000);L.tries++;st('retry');rt=setTimeout(go,d)};
 function peerReady(){return new Promise((ok,no)=>{const p=L.peer;if(p&&p.open&&!p.destroyed&&!p.disconnected)return ok(p);
  try{p&&p.destroy()}catch(e){}const np=new Peer();L.peer=np;const t=setTimeout(()=>no('timeout'),12000);
  np.on('open',()=>{clearTimeout(t);ok(np)});np.on('error',e=>{clearTimeout(t);no(e.type||'error')});
  np.on('disconnected',()=>{if(!L.stopped)try{np.reconnect()}catch(e){}})})}
 async function go(){rt=null;if(L.stopped||L.opening||document.hidden)return;if(L.conn&&L.conn.open)return;L.opening=true;st(L.first?'connecting':'retry');
  let p;try{p=await peerReady()}catch(e){L.opening=false;later();return}
  const c=p.connect(o.id,{reliable:true});let done=false;
  const t=setTimeout(()=>{if(!done){done=true;try{c.close()}catch(e){}L.opening=false;later()}},10000);
  c.on('open',()=>{if(done&&!c.open)return;done=true;clearTimeout(t);L.opening=false;
   try{L.conn&&L.conn!==c&&L.conn.close()}catch(e){}L.conn=c;L.tries=0;L.last=Date.now();
   const h=o.hello();h.pid=L.pid;h.re=!L.first;c.send(h);[300,900,1800].forEach(d=>setTimeout(()=>{try{c.open&&c.send({t:'ping',ts:Date.now()})}catch(e){}},d));const first=L.first;L.first=false;st('open');o.onOpen&&o.onOpen(first)});
  c.on('data',m=>{if(c!==L.conn)return;L.last=Date.now();if(!m||typeof m!=='object')return;
   if(m.t==='pong'){if(m.ts){const r=Date.now()-m.ts;L.rtt=L.rtt==null?r:L.rtt*.6+r*.4;try{o.onRtt&&o.onRtt(Math.round(L.rtt))}catch(e){}}return}   /* round-trip time, so the big screen can make up for lag */if(m.t==='end')L.stopped=true;o.onData&&o.onData(m)});
  c.on('close',()=>{if(c!==L.conn)return;L.conn=null;if(!L.stopped)later()});
  c.on('error',()=>{if(!done){done=true;clearTimeout(t);L.opening=false;later()}})}
 // keep-alive: notice a silent drop and reconnect
 setInterval(()=>{if(L.stopped||document.hidden)return;const c=L.conn;
  if(c&&c.open){try{c.send({t:'ping',ts:Date.now()})}catch(e){}if(Date.now()-L.last>20000){L.conn=null;try{c.close()}catch(e){}later()}}
  else if(!L.opening&&!rt&&!L.first)go()},2500);
 // back from the lock screen / another app: reconnect straight away
 document.addEventListener('visibilitychange',()=>{if(document.hidden||L.stopped||L.first)return;L.last=Date.now();
  if(!(L.conn&&L.conn.open)){clearTimeout(rt);rt=null;L.tries=0;go()}else{try{L.conn.send({t:'ping'})}catch(e){}}});
 L.send=m=>{const c=L.conn;if(c&&c.open){try{c.send(m);return true}catch(e){}}return false};
 L.open=()=>!!(L.conn&&L.conn.open);
 L.stop=()=>{L.stopped=true;clearTimeout(rt);try{L.conn&&L.conn.close()}catch(e){}};
 L.start=()=>{L.stopped=false;go()};
 return L};
})();
