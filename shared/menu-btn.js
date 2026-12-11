/* Adds a "🏠 Menu" button to the top of every game, linking back to the SRSC Games menu. */
(function(){
 const css=`.srsc-home{display:inline-flex;align-items:center;gap:6px;min-height:48px;padding:0 16px;border-radius:999px;background:#fff;color:#14286b;font:800 16px/1 "Baloo 2",system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 0 #0003;border:3px solid #14286b;flex:none;order:-1;margin-right:4px}
.srsc-home:hover{transform:translateY(-2px)}.srsc-home:active{transform:translateY(2px);box-shadow:0 1px 0 #0003}.srsc-home:focus-visible{outline:4px solid #ffcf3f;outline-offset:2px}`;
 function add(){
  if(document.querySelector('.srsc-home'))return;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const a=document.createElement('a');a.className='srsc-home';a.href='../';a.innerHTML='<span aria-hidden="true">🏠</span> Menu';a.setAttribute('aria-label','Kembali ke menu permainan');
  const top=document.querySelector('header.top')||document.querySelector('header')||document.body;
  top.insertBefore(a,top.firstChild);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
