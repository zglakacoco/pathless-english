// Pathless visual polish: reveal blocks as they scroll into view, with a short stagger between siblings.
(()=>{
  if(!('IntersectionObserver' in window))return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const SEL=['#home>.hero','#home>section:not(.ur-retired)','.ur-steps>*','.role-shortcut','.daily-round','.ur-daily-word','.subject-card','#subjects>.econ-entry','#subjects>.notice','.practice-kpis>div','#subjects .card','#student>.grid>.card','#about .card','#teacher .card'].join(',');
  const seen=new WeakSet();
  const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('pm-in');io.unobserve(e.target)}},{rootMargin:'0px 0px -6% 0px',threshold:.06});
  function tag(){
    document.querySelectorAll(SEL).forEach(el=>{
      if(seen.has(el)||el.closest('dialog'))return;seen.add(el);
      const sibs=[...el.parentElement.children].filter(x=>x.matches(SEL));
      el.style.setProperty('--pm-d',Math.min(sibs.indexOf(el),6)*0.07+'s');
      el.classList.add('pm-reveal');io.observe(el);
    });
  }
  // Safety: anything still hidden after 2.5 s (e.g. never measured) just shows.
  const flush=()=>setTimeout(()=>document.querySelectorAll('.pm-reveal:not(.pm-in)').forEach(el=>{const r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.classList.add('pm-in')}),2500);
  const run=()=>{tag();flush()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
  addEventListener('hashchange',()=>setTimeout(run,60));
  let t;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(tag,120)}).observe(document.body,{childList:true,subtree:true});
})();
