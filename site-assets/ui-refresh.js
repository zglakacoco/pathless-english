// UI refresh helpers: keep anchored content clear of the sticky header.
(()=>{
  const root=document.documentElement;
  const header=document.querySelector('header');
  if(!header)return;
  const sync=()=>root.style.setProperty('--header-h',Math.ceil(header.getBoundingClientRect().height)+'px');
  sync();
  if('ResizeObserver' in window)new ResizeObserver(sync).observe(header);
  else window.addEventListener('resize',sync);
})();
