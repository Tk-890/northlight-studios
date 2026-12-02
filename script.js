'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => document.querySelectorAll(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = $('#menu'), nav = $('#navigation');
function setMenu(open) { nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu'; }
menu?.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown',event=>{if(event.key==='Escape' && nav?.classList.contains('open')){setMenu(false);menu.focus();}});
document.documentElement.classList.add('js');
// NorthLight motion repair: play on each home load, honour reduced motion.
const intro=$('.intro');
const motionReady=()=>document.documentElement.classList.add('nl-motion-ready');
if(intro){
 let timer, closing, trigger, active=false;
 const skip=$('#skipintro'), replay=$('#replay');
 const background=()=>document.querySelectorAll('.mast,main > :not(.intro),footer');
 function end(){
   if(!active)return;
   active=false;clearTimeout(timer);clearTimeout(closing);
   intro.classList.add('out');
   closing=setTimeout(()=>{
     intro.hidden=true;document.documentElement.classList.remove('nl-intro-active');
     background().forEach(el=>el.inert=false);motionReady();
     (trigger||$('.brand'))?.focus({preventScroll:true});
   },reduced.matches?0:480);
 }
 function start(from){
   clearTimeout(timer);clearTimeout(closing);trigger=from;active=true;
   intro.hidden=false;intro.classList.remove('out');
   document.documentElement.classList.add('nl-intro-active');
   background().forEach(el=>el.inert=true);skip?.focus({preventScroll:true});
   timer=setTimeout(end,2470);
 }
 if(skip)skip.onclick=end;
 if(replay)replay.onclick=()=>start(replay);
 intro.onkeydown=e=>{if(e.key==='Escape')end();if(e.key==='Tab'){e.preventDefault();skip?.focus();}};
 if(!reduced.matches)start(null);else motionReady();
}else motionReady();
if(!reduced.matches && 'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target);}});document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.setProperty('--delay',(i%2)*65+'ms');observer.observe(el);});}
const rig=$('.rig');if(rig&&!reduced.matches&&matchMedia('(hover:hover) and (min-width:900px)').matches){rig.onpointermove=e=>{const r=rig.getBoundingClientRect();rig.style.setProperty('--px',((e.clientX-r.left)/r.width-.5)*9+'px');rig.style.setProperty('--py',((e.clientY-r.top)/r.height-.5)*7+'px');};rig.onpointerleave=()=>{rig.style.removeProperty('--px');rig.style.removeProperty('--py');}}
// Gallery viewer (unchanged from original)
const viewer = $('#viewer'), photo = $('#viewimg');
for (const anchor of document.querySelectorAll('[data-gallery]')) anchor.onclick = e => {
  if (!viewer?.showModal || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  const { gallery, name, built } = anchor.dataset;
  $('#viewtitle').textContent = name + ' / ' + (built === '1' ? 'Working demonstration' : 'Design Concept — Visual Preview');
  const controls = $('#views');
  controls.replaceChildren();
  function show(key, title) {
    photo.src = `assets/v2/${gallery}-${key}.webp`;
    photo.alt = name + ', ' + title + ' view';
    for (const b of controls.children) b.setAttribute('aria-pressed', String(b.textContent === title));
    if (!reduced.matches) photo.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 190 });
  }
  for (const [key, title] of [['desk', 'Desktop'], ['mobile', 'Mobile'], ...(built === '1' ? [['dash', 'Dashboard']] : [])]) {
    const b = document.createElement('button');
    b.textContent = title;
    b.onclick = () => show(key, title);
    controls.append(b);
  }
  show('desk', 'Desktop');
  viewer.showModal();
};
if ($('[data-close]') && viewer) $('[data-close]').onclick = () => viewer.close();
viewer?.addEventListener('click', e => {
  if (e.target === viewer) {
    const r = viewer.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
  }
});
const steps = [...document.querySelectorAll('.step')]; steps.forEach((step, i) => step.onclick = () => {
  steps.forEach(b => b.setAttribute('aria-pressed', String(b === step)));
  const img = $('.flowimage');
  img.src = `assets/v2/${step.dataset.image}.webp`;
  const title = step.lastChild.textContent;
  img.alt = 'Demonstration screen for ' + title;
  $('.flow figcaption').textContent = '0' + (i + 1) + ' / ' + title;
  $('.signal').style.setProperty('--progress', (i + 1) / steps.length);
  if (!reduced.matches) img.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 300 });
});
const email = $('#email'); if (email) {
  const q = new URLSearchParams(location.search);
  const subject = q.get('package') ? q.get('package') + ' enquiry' : q.get('topic') === 'workflow' ? 'Workflow enquiry' : 'NorthLight Studios project enquiry';
  email.href = 'mailto:studionorthlights@gmail.com?subject=' + encodeURIComponent(subject);
}