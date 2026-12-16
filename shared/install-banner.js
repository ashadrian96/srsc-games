/* "Add SRSC Games to your home screen" banner, used on the three menu pages.
   - Android (Chrome, Samsung Internet, Edge): when the browser says the site can be installed, a big banner
     slides up with a "Pasang" (Install) button. Tapping it opens the browser's own install box.
     Browsers only allow this after the person has tapped the page and stayed about 30 seconds,
     so the banner never appears the moment the page opens.
   - iPhone and iPad: Safari has no install button for websites, so the banner shows the two steps instead
     (Share, then Add to Home Screen).
   - "Nanti" (Later) hides the banner for 7 days on that device. It never shows inside the installed app.
   This script also registers sw.js, which the browser needs before it offers to install. */
(function(){
 const me=document.currentScript;
 const root=me&&me.src?new URL('../',me.src).href:'./';          // the site's top folder
 const KEY='srsc-install-later', WAIT_DAYS=7;

 // the browser needs a service worker before it offers to install
 if('serviceWorker' in navigator){
  window.addEventListener('load',()=>{navigator.serviceWorker.register(root+'sw.js',{scope:root}).catch(()=>{})});
 }

 const standalone=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
 const later=()=>{try{const t=+localStorage.getItem(KEY);return t&&Date.now()-t<WAIT_DAYS*864e5}catch(e){return false}};
 if(standalone())return;                                          // already opened as an app

 const isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

 const css=`.srsc-inst{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));z-index:40;width:min(560px,calc(100% - 24px));transform:translate(-50%,160%);transition:transform .35s ease;background:#fff;color:#14286b;border:3px solid #14286b;border-radius:26px;box-shadow:0 7px 0 #14286b;padding:14px 16px;display:flex;gap:14px;align-items:center;font:700 16px/1.35 Andika,system-ui,sans-serif}
.srsc-inst.show{transform:translate(-50%,0)}
.srsc-inst img{width:64px;height:64px;border-radius:16px;flex:none}
.srsc-inst .t{flex:1}
.srsc-inst b{display:block;font:800 21px/1.1 "Baloo 2",system-ui,sans-serif}
.srsc-inst small{display:block;color:#4a5a8c;font-size:14px;margin-top:2px}
.srsc-inst ol{margin:6px 0 0;padding-left:22px;font-size:15px}
.srsc-inst .b{display:flex;flex-direction:column;gap:8px;flex:none}
.srsc-inst button{min-height:50px;padding:0 20px;border-radius:999px;border:3px solid #14286b;font:800 19px "Baloo 2",system-ui,sans-serif;cursor:pointer;color:#14286b;background:#fff}
.srsc-inst button.go{background:#2fb35b;color:#fff;box-shadow:0 4px 0 #14286b}
.srsc-inst button:active{transform:translateY(2px)}
.srsc-inst button:focus-visible{outline:4px solid #e5483a;outline-offset:2px}
@media(max-width:460px){.srsc-inst{flex-wrap:wrap}.srsc-inst .b{flex-direction:row;width:100%}.srsc-inst .b button{flex:1}}
@media(prefers-reduced-motion:reduce){.srsc-inst{transition:none}}
@media print{.srsc-inst{display:none}}`;

 let box=null;
 function show(inner,onGo){
  if(box||later()||standalone())return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  box=document.createElement('div');box.className='srsc-inst';box.setAttribute('role','dialog');box.setAttribute('aria-label','Letak SRSC Games di skrin utama');
  box.innerHTML=`<img src="${root}shared/img/app/icon-192.png" alt=""><div class="t">${inner}</div><div class="b">${onGo?'<button type="button" class="go">📲 Pasang</button>':''}<button type="button" class="no">Nanti</button></div>`;
  document.body.appendChild(box);
  requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('show')));
  box.querySelector('.no').onclick=e=>{e.stopPropagation();try{localStorage.setItem(KEY,Date.now())}catch(x){}hide()};
  if(onGo)box.querySelector('.go').onclick=e=>{e.stopPropagation();onGo()};
 }
 function hide(){if(!box)return;const b=box;b.classList.remove('show');setTimeout(()=>b.remove(),400);box=null}

 // Android: the browser tells us when the site can be installed
 let prompt=null;
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();prompt=e;                                     // keep it for our own button
  show('<b>Letak SRSC Games di skrin telefon!</b><small>Add SRSC Games to your home screen and open it with one tap.</small>',async()=>{
   if(!prompt)return hide();
   prompt.prompt();
   try{const r=await prompt.userChoice;if(r&&r.outcome!=='accepted'){try{localStorage.setItem(KEY,Date.now())}catch(x){}}}catch(x){}
   prompt=null;hide();                                             // the browser lets us ask only once per event
  });
 });
 window.addEventListener('appinstalled',()=>{prompt=null;hide()});

 // iPhone and iPad: no install event, so show the steps after a short while
 if(isIOS){
  setTimeout(()=>show('<b>Letak SRSC Games di skrin iPhone/iPad</b><ol><li>Tekan butang <strong>Kongsi</strong> (Share) ⬆️ di bawah atau di atas.</li><li>Pilih <strong>Tambah ke Skrin Utama</strong> (Add to Home Screen).</li></ol>',null),15000);
 }
})();
