const page=document.body;
const embedded=new URLSearchParams(location.search).has('embedded')&&window.parent!==window;
if(embedded)page.classList.add('embedded');
const scroller=document.querySelector('.case-content');
const story=document.querySelector('.case-story');
page.dataset.casePhase='ready';
const usesPageScroll=()=>matchMedia('(max-width: 700px)').matches;
function updateScrolledState(){page.dataset.caseScrolled=String((usesPageScroll()?window.scrollY:scroller.scrollTop)>50);}
scroller.addEventListener('scroll',updateScrolledState,{passive:true});
window.addEventListener('scroll',updateScrolledState,{passive:true});

const tocLinks=[...document.querySelectorAll('.case-toc a')];
const tocTargets=tocLinks.map(link=>document.querySelector(link.getAttribute('href')));
const menuToggle=document.querySelector('.case-menu-toggle');
const sidebarMenu=document.querySelector('.case-sidebar-menu');
const menuBackdrop=document.createElement('button');
menuBackdrop.type='button';menuBackdrop.className='case-menu-backdrop';menuBackdrop.setAttribute('aria-label','Закрыть навигацию');
document.querySelector('.case-layout')?.append(menuBackdrop);
function setMenuOpen(open){
 page.classList.toggle('case-menu-open',open);
 sidebarMenu?.classList.toggle('is-open',open);
 menuToggle?.setAttribute('aria-expanded',String(open));
 menuToggle?.setAttribute('aria-label',open?'Закрыть навигацию':'Открыть навигацию');
}
menuToggle?.addEventListener('click',()=>setMenuOpen(menuToggle.getAttribute('aria-expanded')!=='true'));
menuBackdrop.addEventListener('click',()=>setMenuOpen(false));
document.addEventListener('click',event=>{
 if(menuToggle?.getAttribute('aria-expanded')!=='true')return;
 if(event.target.closest('.case-sidebar-menu a,.case-menu-toggle'))return;
 event.preventDefault();
 event.stopImmediatePropagation();
 setMenuOpen(false);
},true);
function updateToc(){
 let active=0;
 const top=(usesPageScroll()?0:scroller.getBoundingClientRect().top)+120;
 tocTargets.forEach((target,index)=>{if(target&&target.getBoundingClientRect().top<=top)active=index;});
 // The final presentation may be shorter than the viewport and cannot reach the usual marker.
 if(page.classList.contains('presentations-page')){
  const surface=usesPageScroll()?document.scrollingElement:scroller;
  const last=tocTargets.at(-1);
  if(surface&&last&&surface.scrollTop>0&&surface.scrollHeight-surface.clientHeight-surface.scrollTop<=2)active=tocTargets.length-1;
 }
 tocLinks.forEach((link,index)=>{if(index===active)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current');});
}
scroller.addEventListener('scroll',updateToc,{passive:true});
window.addEventListener('scroll',updateToc,{passive:true});
updateToc();
tocLinks.forEach(link=>link.addEventListener('click',event=>{
 const target=document.querySelector(link.getAttribute('href'));
 if(!target)return;
 event.preventDefault();
 setMenuOpen(false);
 target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
}));
function closeCase(){
 if(embedded)window.parent.postMessage({type:'portfolio-case-close'},location.origin);
 else if(matchMedia('(max-width: 700px)').matches){
  try{sessionStorage.setItem('portfolio-return-to-works','1');}catch{}
  let fromPortfolio=false;
  try{const previous=new URL(document.referrer);fromPortfolio=previous.origin===location.origin&&previous.pathname==='/';}catch{}
  if(fromPortfolio&&history.length>1)history.back();else location.assign('/');
 }else location.assign('/');
}
document.querySelector('.case-backdrop')?.addEventListener('click',closeCase);
document.querySelector('.case-close')?.addEventListener('click',event=>{if(embedded||matchMedia('(max-width: 700px)').matches){event.preventDefault();closeCase();}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(menuToggle?.getAttribute('aria-expanded')==='true'){setMenuOpen(false);menuToggle.focus();}else closeCase();}});

if(embedded&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const targets=[document.querySelector('.case-overview'),document.querySelector('.case-sidebar')];
 requestAnimationFrame(()=>targets.forEach((target,index)=>target?.animate([{opacity:0,transform:'translateY(24px) scale(.985)'},{opacity:1,transform:'none'}],{duration:600,delay:index*140,easing:'cubic-bezier(.22,.7,.2,1)',fill:'both'})));
}

// Load short demos only on intent. A local Blob URL supports seeking even on
// static hosts that ignore HTTP Range requests (notably important for Safari).
const mediaUrls=new Set();
for(const figure of document.querySelectorAll('.case-video')){
 const video=figure.querySelector('video');
 const button=figure.querySelector('[data-video-play]');
 const status=figure.querySelector('[role="status"]');
 let loaded=false;
 button.addEventListener('click',async()=>{
  for(const other of document.querySelectorAll('.case-video video'))if(other!==video)other.pause();
  button.disabled=true;button.textContent='Загружаю видео…';status.textContent='';
  try{
   if(!loaded){
    if(video.dataset.src){
     const response=await fetch(matchMedia('(max-width: 700px)').matches?video.dataset.mobileSrc:video.dataset.src,{credentials:'same-origin'});
     if(!response.ok)throw new Error('Video response '+response.status);
     const blob=await response.blob();
     if(!blob.type.startsWith('video/'))throw new Error('Unexpected video response');
     const url=URL.createObjectURL(blob);mediaUrls.add(url);
     video.src=url;video.muted=true;
    }
    video.controls=true;loaded=true;
   }
   await video.play();button.hidden=true;
  }catch(error){
   button.disabled=false;button.textContent=loaded?'Воспроизвести видео':'Повторить загрузку';
   status.textContent=loaded?'Нажмите, чтобы начать воспроизведение.':'Не удалось загрузить видео. Попробуйте ещё раз.';
  }
 });
 video.addEventListener('playing',()=>{figure.classList.add('is-playing');button.hidden=true;status.textContent='';});
}
window.addEventListener('pagehide',event=>{if(!event.persisted){for(const url of mediaUrls)URL.revokeObjectURL(url);}});
