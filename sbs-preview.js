
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const logo=document.querySelector('[data-sbs-idea]');
const steps=[...logo.querySelectorAll('[data-logo-step]')];
const pin=logo.querySelector('.sbs-wordmark-pin');
const logoCopy=logo.querySelector('.sbs-logo-copy');
const arrowStep=logoCopy.querySelector('[data-logo-step="arrow"]');
const wideLogo=matchMedia('(width > 700px)');
function updateRelease(){
 if(!wideLogo.matches||motion.matches){
  pin.style.removeProperty('margin-block-end');
  return;
 }
 const style=getComputedStyle(pin);
 const height=pin.getBoundingClientRect().height;
 const start=parseFloat(style.marginBlockStart)||0;
 const edge=parseFloat(style.top)+height;
 const textEnd=logoCopy.getBoundingClientRect().bottom;
 const finalStep=textEnd-arrowStep.getBoundingClientRect().top;
 const travel=Math.max(0,logoCopy.getBoundingClientRect().height-start-height);
 // Shorten the available area without adding any padding under the text.
 // Keep the logo pinned long enough to show the final highlighted symbol.
 const release=Math.max(0,Math.min(travel*.2,finalStep+Math.max(0,innerHeight*.52-edge)));
 pin.style.marginBlockEnd=release+'px';
}
const releaseObserver=new ResizeObserver(updateRelease);
releaseObserver.observe(logoCopy);
releaseObserver.observe(pin);
window.addEventListener('resize',updateRelease);
wideLogo.addEventListener('change',updateRelease);
motion.addEventListener('change',updateRelease);
document.fonts.ready.then(updateRelease);
updateRelease();

let scheduled=false;
function paint(){
 scheduled=false;
 if(motion.matches){
  pin.removeAttribute('data-cover-top');
  logo.dataset.logoState='plain';
  return;
 }
 const stickyTop=Number.parseFloat(getComputedStyle(pin).top);
 if(!wideLogo.matches){
  const bounds=pin.getBoundingClientRect();
  pin.toggleAttribute('data-cover-top',bounds.top<=stickyTop+.5&&bounds.bottom>0);
 }else{
  pin.removeAttribute('data-cover-top');
 }
 // Switch only below the reserved logo area. Use its resting edge, not
 // its moving position during entry or release, to avoid a shifting cue.
 const pinnedEdge=stickyTop+pin.offsetHeight;
 const line=Math.max(innerHeight*(innerWidth<=700?.46:.52),pinnedEdge);
 let current='plain';
 for(const el of steps){if(el.getBoundingClientRect().top<=line)current=el.dataset.logoStep;else break;}
 if(logo.dataset.logoState!==current)logo.dataset.logoState=current;
}
function onScroll(){if(!scheduled){scheduled=true;requestAnimationFrame(paint);}}
window.addEventListener('scroll',onScroll,{passive:true});
document.querySelector('.case-content').addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
motion.addEventListener('change',onScroll);
document.fonts.ready.then(onScroll);


document.querySelectorAll('#sbs-search-video, #sbs-app-video').forEach(video => {
 const source=video.getAttribute('src');
 let ready, blobUrl, canPlay=false, started=false, autoPaused=false;
 let autoPausing=false;
 video.muted=true;
 video.addEventListener('play',()=>{started=true;autoPaused=false;});
 video.addEventListener('pause',()=>{if(!autoPausing)autoPaused=false;autoPausing=false;});
 const pauseForVisibility=()=>{
  if(video.paused)return;
  autoPausing=true;
  autoPaused=true;
  video.pause();
 };
 const prepare=()=>{
  if(!ready)ready=fetch(source).then(response=>{
   if(!response.ok)throw Error('Video unavailable');
   return response.blob();
  }).then(blob=>{
   if(started)return;
   blobUrl=URL.createObjectURL(blob);
   video.src=blobUrl;
  }).catch(()=>{ /* Direct source remains available through native controls. */ });
  return ready;
 };
 const playWhenVisible=async()=>{
  if(!canPlay||motion.matches||(started&&!autoPaused))return;
  await prepare();
  if(canPlay&&!motion.matches&&(!started||autoPaused))video.play().catch(()=>{});
 };
 const observer=new IntersectionObserver(([entry])=>{
  canPlay=entry.isIntersecting&&entry.intersectionRatio>=.25;
  if(canPlay)playWhenVisible();
  else if(!entry.isIntersecting)pauseForVisibility();
 },{threshold:[0,.25]});
 observer.observe(video);
 motion.addEventListener('change',()=>{if(motion.matches)pauseForVisibility();else playWhenVisible();});
 window.addEventListener('pagehide',event=>{if(!event.persisted&&blobUrl)URL.revokeObjectURL(blobUrl);});
});
