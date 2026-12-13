/* Shared for every SRSC page:
   1. a "🏠 Menu" button at the top that goes back to the games menu (skipped with data-nohome on the script tag);
   2. a volume bar (bottom-left) that sets the loudness of ALL sound on the page and is remembered across games.
   The volume works by giving every Web Audio context a master gain in front of its speakers, so it must load
   before the game makes its first sound (any time before the first tap is fine). */
(function(){
 const me=document.currentScript;const noHome=me&&me.hasAttribute('data-nohome');
 let vol=70;try{const v=localStorage.getItem('srsc-volume');if(v!=null&&!isNaN(+v))vol=Math.max(0,Math.min(100,+v))}catch(e){}
 const gains=[];
 const curve=v=>Math.pow(v/100,1.6);           // gentler at the low end
 window.SRSCVolume={get:()=>vol,set(v){vol=Math.max(0,Math.min(100,+v||0));gains.forEach(g=>{try{g.gain.value=curve(vol)}catch(e){}});try{localStorage.setItem('srsc-volume',vol)}catch(e){}const r=document.querySelector('.srsc-vol input');if(r&&+r.value!==vol)r.value=vol;upd()}};
 const Orig=window.AudioContext||window.webkitAudioContext;
 if(Orig&&!Orig.__srsc){
  const Wrapped=function(...a){const c=new Orig(...a);try{const real=c.destination,g=c.createGain();g.gain.value=curve(vol);g.connect(real);Object.defineProperty(c,'destination',{get:()=>g,configurable:true});gains.push(g)}catch(e){}return c};
  Wrapped.prototype=Orig.prototype;Wrapped.__srsc=true;window.AudioContext=Wrapped;window.webkitAudioContext=Wrapped;
 }
 // HTML <audio> elements too
 document.addEventListener('play',e=>{if(e.target&&'volume' in e.target)try{e.target.volume=curve(vol)}catch(x){}},true);
 const css=`.srsc-home{display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:0 16px 0 6px;border-radius:999px;background:#fff;color:#14286b;font:800 16px/1 "Baloo 2",system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 0 #0003;border:3px solid #14286b;flex:none;order:-1;margin-right:4px}
.srsc-home:hover{transform:translateY(-2px)}.srsc-home:active{transform:translateY(2px);box-shadow:0 1px 0 #0003}.srsc-home:focus-visible{outline:4px solid #ffcf3f;outline-offset:2px}
.srsc-vol{position:fixed;left:12px;bottom:12px;z-index:34;display:flex;align-items:center;gap:8px;background:#fff;color:#14286b;border:3px solid #14286b;border-radius:999px;padding:4px 14px 4px 6px;box-shadow:0 4px 0 #0003;font:800 15px "Baloo 2",system-ui,sans-serif}
.srsc-vol button{border:0;background:#ffcf3f;color:#14286b;width:40px;height:40px;border-radius:50%;font-size:20px;cursor:pointer;padding:0}
.srsc-vol input{width:min(130px,28vw);accent-color:#e5483a;height:28px}
.srsc-vol span{min-width:3ch;text-align:right}
@media print{.srsc-vol{display:none}}
.srsc-vol.mini{padding:4px}.srsc-vol.mini input,.srsc-vol.mini span{display:none}`;
 let before=70;
 function upd(){const b=document.querySelector('.srsc-vol button'),s=document.querySelector('.srsc-vol span');if(b)b.textContent=vol==0?'🔇':vol<40?'🔈':'🔊';if(s)s.textContent=vol+'%'}
 function add(){
  if(document.querySelector('.srsc-vol'))return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const base=me&&me.src?new URL('img/',me.src).href:'shared/img/';
  if(!document.querySelector('link[rel~="icon"]')){const l=document.createElement('link');l.rel='icon';l.href=base+'favicon.png';document.head.appendChild(l)}
  if(!noHome&&!document.getElementById('allG')){
   const a=document.createElement('a');a.className='srsc-home';a.href=(me&&me.dataset.home)||'../';   /* Year 2 and 3 games go back to their own year page */a.innerHTML='<img src="'+base+'logo-96.png" alt="" style="width:34px;height:34px;object-fit:contain"> Menu';a.setAttribute('aria-label','Kembali ke menu permainan');
   const top=document.querySelector('header.top')||document.querySelector('header')||document.body;top.insertBefore(a,top.firstChild);
  }
  const v=document.createElement('div');v.className='srsc-vol';
  v.innerHTML=`<button type="button" aria-label="Senyap / bunyi"></button><input type="range" min="0" max="100" step="5" value="${vol}" aria-label="Kelantangan"><span></span>`;
  const slot=document.getElementById('srscVolSlot')||document.querySelector('header.top');
  if(slot){v.style.position='static';v.style.boxShadow='0 4px 0 #0004';v.style.order='99';slot.appendChild(v)}
  else{v.classList.add('mini');document.body.appendChild(v)}   // floating: only the speaker button until tapped, so it never covers answers
  upd();
  v.querySelector('input').addEventListener('input',e=>window.SRSCVolume.set(e.target.value));
  v.querySelector('button').onclick=()=>{if(v.classList.contains('mini')){v.classList.remove('mini');clearTimeout(v._t);v._t=setTimeout(()=>v.classList.add('mini'),5000);return}if(vol>0){before=vol;window.SRSCVolume.set(0)}else window.SRSCVolume.set(before||70)};
  v.querySelector('input').addEventListener('input',()=>{if(v._t){clearTimeout(v._t);v._t=setTimeout(()=>v.classList.add('mini'),5000)}});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
