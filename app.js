const shell=document.querySelector('.bubble-shell');
const toggles=[document.getElementById('works-toggle'),document.getElementById('about-toggle')];
const mobileMedia=matchMedia('(max-width:700px)');
const identityElement=document.querySelector('.identity-bubble');
const identityAnchor=document.createComment('identity');identityElement.before(identityAnchor);
const toggleAnchors=toggles.map(button=>{const anchor=document.createComment('toggle');button.before(anchor);return anchor;});
const mobileHeader=document.createElement('header');mobileHeader.className='mobile-header';
const mobileNav=document.createElement('nav');mobileNav.className='mobile-nav';mobileNav.setAttribute('aria-label','Разделы портфолио');mobileHeader.append(mobileNav);
function arrangeMobileHeader(){
 if(mobileMedia.matches){shell.append(mobileHeader);mobileHeader.prepend(identityElement);mobileNav.append(...toggles);}
 else{identityAnchor.after(identityElement);toggles.forEach((button,i)=>toggleAnchors[i].after(button));mobileHeader.remove();}
}
arrangeMobileHeader();
mobileMedia.addEventListener('change',()=>{arrangeMobileHeader();intro();});
let timers=[];
let introRun=0;
let introAnimations=[];
const identitySurface=document.createElement('div');identitySurface.className='identity-surface';identitySurface.setAttribute('aria-hidden','true');identityElement.prepend(identitySurface);
async function mobileIntro(run,role){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const ease='cubic-bezier(.22,.7,.2,1)';
 const play=(element,keyframes,options={})=>{
  const animation=element.animate(keyframes,{duration:reduced?0:600,easing:ease,fill:'both',...options,...(reduced?{duration:0,delay:0}:{})});
  introAnimations.push(animation);return animation.finished;
 };
 const check=()=>{if(run!==introRun||!mobileMedia.matches)throw new Error('Intro cancelled');};
 shell.dataset.phase='mobile-intro';shell.dataset.mobileIntro='true';shell.dataset.introStep='name';
 role.style.visibility='visible';role.setAttribute('aria-hidden','false');
 const center=innerHeight/2-8-identityElement.getBoundingClientRect().height/2;
 const nameWidth=identityElement.querySelector('strong').getBoundingClientRect().width;
 // Measure unconstrained text, never the animated zero-width label (Safari may report 0).
 const measure=document.createElement('span');measure.textContent=role.textContent;
 Object.assign(measure.style,{position:'fixed',visibility:'hidden',whiteSpace:'pre',width:'max-content',maxWidth:'none',transition:'none'});
 document.body.append(measure);const roleWidth=Math.ceil(measure.getBoundingClientRect().width)+4;measure.remove();
 try{
  await play(identityElement,[{opacity:0,transform:`translate3d(0,${center+24}px,0)`},{opacity:1,transform:`translate3d(0,${center}px,0)`}],{duration:600});check();
  shell.dataset.introStep='cloud';
  await Promise.all([
   play(identitySurface,[{opacity:0,width:(nameWidth+36)+'px'},{opacity:1,width:'100%'}],{duration:800}),
   play(role,[{opacity:0,maxWidth:'0px'},{opacity:1,maxWidth:roleWidth+'px'}],{duration:800})
  ]);check();
  shell.dataset.introStep='rise';
  // Activate and resize the row as soon as it begins its upward movement.
  getComputedStyle(mobileNav).gridTemplateColumns;
  selectSection('works');toggles.forEach(button=>button.disabled=true);
  await Promise.all([
   play(identityElement,[{transform:`translate3d(0,${center}px,0)`},{transform:'translate3d(0,0,0)'}],{duration:950}),
   play(mobileNav,[{opacity:0,transform:`translate3d(0,${center+56}px,0)`},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:950})
  ]);check();
  shell.dataset.phase='ready';
  shell.dataset.switching='false';shell.dataset.introStep='cards';
  await play(document.getElementById('works-content'),[{opacity:0,transform:'translate3d(0,36px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:600});check();
  shell.dataset.mobileIntro='false';shell.dataset.introStep='done';
  introAnimations.forEach(animation=>animation.cancel());introAnimations=[];
  toggles.forEach(button=>button.disabled=button.getAttribute('aria-expanded')==='true');
 }catch(error){if(run===introRun){shell.dataset.mobileIntro='false';}}
}
function selectSection(name){shell.dataset.active=name; shell.dataset.scrolled='false';['works','about'].forEach((key,i)=>{const selected=key===name;toggles[i].setAttribute('aria-expanded',String(selected));toggles[i].disabled=selected;document.getElementById(key+'-content').inert=!selected;});}
function intro(){
 const run=++introRun;introAnimations.forEach(animation=>animation.cancel());introAnimations=[];shell.dataset.mobileIntro='false';
 document.querySelectorAll('.bubble-section').forEach(section=>section.scrollTop=0);
 document.querySelectorAll('.bubble-content').forEach(content=>content.getAnimations().forEach(animation=>animation.cancel()));
 const role=document.querySelector('.identity-bubble span');role.getAnimations().forEach(a=>a.cancel());role.style.visibility='hidden';role.setAttribute('aria-hidden','true');timers.forEach(clearTimeout);selectSection('none');shell.dataset.phase='intro';shell.dataset.switching='true';
 updateBubbleWidths();toggles.forEach(button=>button.disabled=true);
 if(mobileMedia.matches){mobileIntro(run,role);return;}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 timers=[setTimeout(()=>{shell.dataset.phase='ready';selectSection('works');},reduced?0:750),setTimeout(()=>{
  shell.dataset.switching='false';role.style.visibility='visible';role.setAttribute('aria-hidden','false');role.animate([{opacity:0},{opacity:1}],{duration:reduced?0:350,easing:'ease-out'});
  document.getElementById('works-content').animate([{opacity:0,transform:'translateY(35px)'},{opacity:1,transform:'translateY(0)'}],{duration:reduced?0:400,easing:'cubic-bezier(.2,.7,.2,1)'});
  toggles.forEach(button=>button.disabled=button.getAttribute('aria-expanded')==='true');
 },reduced?0:1750)];
}
// Match CSS ease-in-out while controlling native scrollTop for an exact duration.
function scrollEaseInOut(progress){
 let low=0,high=1,t=progress;
 for(let i=0;i<14;i++){
  const x=3*(1-t)*(1-t)*t*.42+3*(1-t)*t*t*.58+t*t*t;
  if(x<progress)low=t;else high=t;t=(low+high)/2;
 }
 return t*t*(3-2*t);
}
function returnSectionToStart(section,reduced){
 const start=section.scrollTop;
 if(start<=0)return Promise.resolve();
 shell.dataset.returning='true';shell.dataset.scrolled='false';
 const previousBehavior=section.style.scrollBehavior,previousOverflow=section.style.overflowY;
 section.style.scrollBehavior='auto';section.style.overflowY='hidden';
 const begun=performance.now();
 return new Promise(resolve=>{
  function step(now){
   const progress=reduced?1:Math.min((now-begun)/300,1);
   section.scrollTop=start*(1-scrollEaseInOut(progress));
   if(progress<1){requestAnimationFrame(step);return;}
   section.scrollTop=0;section.style.scrollBehavior=previousBehavior;section.style.overflowY=previousOverflow;
   shell.dataset.returning='false';resolve();
  }
  requestAnimationFrame(step);
 });
}
let switching=false;
async function switchSection(name){
 if(switching||name===shell.dataset.active)return;
 switching=true;shell.dataset.sectionTransition='true';timers.forEach(clearTimeout);toggles.forEach(b=>b.disabled=true);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const old=shell.dataset.active;
 if(old!=='none'){
  const outgoing=document.getElementById(old+'-content');
  await returnSectionToStart(outgoing.closest('.bubble-section'),reduced);
  const exitFrames=[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(35px)'}];
  const exitOptions={duration:reduced?0:500,easing:'cubic-bezier(.44,-.11,.29,.98)',fill:'forwards'};
  const exitAnimations=[outgoing.animate(exitFrames,exitOptions)];
  if(old==='about')for(const element of document.querySelectorAll('.about-extra,.about-contact'))exitAnimations.push(element.animate(exitFrames,exitOptions));
  await Promise.all(exitAnimations.map(animation=>animation.finished));
 }
 shell.dataset.switching='true';shell.dataset.phase='ready';
 selectSection(name);
 document.querySelectorAll('.bubble-content').forEach(c=>c.getAnimations().forEach(a=>a.cancel()));
 const aboutContact=document.querySelector('.about-contact');
 const aboutExtra=document.querySelector('.about-extra');
 aboutContact.getAnimations().forEach(animation=>animation.cancel());
 aboutExtra.getAnimations().forEach(animation=>animation.cancel());
 if(name==='about'){aboutContact.style.opacity='0';aboutExtra.style.opacity='0';}
 document.querySelectorAll('.bubble-section').forEach(c=>c.scrollTop=0);
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 await Promise.all((mobileMedia.matches?mobileNav:shell).getAnimations({subtree:true}).map(animation=>animation.finished.catch(()=>{})));
 shell.dataset.switching='false';
 if(name!=='none'){
  const enterFrames=[{opacity:0,transform:'translateY(35px)'},{opacity:1,transform:'translateY(0)'}];
  const enterOptions={duration:reduced?0:500,easing:'cubic-bezier(.44,-.11,.29,.98)'};
  const enterAnimations=[document.getElementById(name+'-content').animate(enterFrames,enterOptions)];
  if(name==='about')for(const element of [aboutExtra,aboutContact])enterAnimations.push(element.animate(enterFrames,enterOptions));
  await Promise.all(enterAnimations.map(animation=>animation.finished));
  aboutContact.style.opacity='';
  aboutExtra.style.opacity='';
 }
 toggles.forEach(b=>b.disabled=b.getAttribute('aria-expanded')==='true');shell.dataset.sectionTransition='false';switching=false;
}
toggles.forEach((button,i)=>button.addEventListener('click',()=>{const key=i===0?'works':'about';switchSection(key);}));
document.getElementById('identity').addEventListener('click',()=>{if(!switching)intro();});

updateBubbleWidths();
const returningToWorks=(()=>{try{const value=sessionStorage.getItem('portfolio-return-to-works');sessionStorage.removeItem('portfolio-return-to-works');return value==='1';}catch{return false;}})();
if(returningToWorks){
 const role=document.querySelector('.identity-bubble span');
 role.style.visibility='visible';role.setAttribute('aria-hidden','false');
 shell.dataset.phase='ready';shell.dataset.switching='false';shell.dataset.mobileIntro='false';shell.dataset.introStep='done';
 selectSection('works');
}else intro();
// The section, including its initial whitespace and sticky label, owns the scroll.
['works','about'].forEach(key=>{const content=document.getElementById(key+'-content');content.removeAttribute('tabindex');const section=content.closest('.bubble-section');section.tabIndex=0;section.setAttribute('aria-label',key==='works'?'Избранные работы':'Обо мне');});

document.querySelectorAll('.bubble-section').forEach(section=>section.addEventListener('scroll',()=>{if(shell.dataset.returning==='true')return;if(section.classList.contains(shell.dataset.active+'-bubble'))shell.dataset.scrolled=String(section.scrollTop>(mobileMedia.matches?8:50));},{passive:true}));

function updateBubbleWidths(){
 const contact=document.querySelector('.global-contact');
 if(contact&&innerWidth>=1200){
  const clone=contact.cloneNode(true);Object.assign(clone.style,{position:'fixed',visibility:'hidden',width:'max-content',maxWidth:'none',top:'0',left:'0',transition:'none'});
  document.body.append(clone);shell.style.setProperty('--contact-width',Math.ceil(clone.getBoundingClientRect().width)+'px');clone.remove();
 }

 for(const [key,button] of [['about',toggles[1]],['works',toggles[0]]]){
  const clone=button.cloneNode(true);clone.removeAttribute('id');clone.querySelector('.works-years')?.remove();clone.setAttribute('aria-expanded','false');clone.setAttribute('aria-hidden','true');
  Object.assign(clone.style,{position:'fixed',visibility:'hidden',width:'max-content',maxWidth:'none',top:'0',left:'0',margin:'0',transition:'none'});
  document.body.append(clone);shell.style.setProperty('--'+key+'-width',Math.ceil(clone.getBoundingClientRect().width)+'px');clone.remove();
 }
 const identity=document.querySelector('.identity-bubble').cloneNode(true);identity.removeAttribute('id');identity.querySelector('button').removeAttribute('id');
 Object.assign(identity.style,{position:'fixed',visibility:'hidden',width:'max-content',top:'0',left:'0'});
 Object.assign(identity.querySelector('button').style,{width:'max-content'});identity.querySelector('span').style.display='inline';
 document.body.append(identity);shell.style.setProperty('--name-width',Math.ceil(identity.getBoundingClientRect().width)+'px');shell.style.setProperty('--intro-name-offset',(((innerWidth<=700?230:300)-identity.querySelector('strong').getBoundingClientRect().width)/2-parseFloat(getComputedStyle(identity.querySelector('button')).paddingLeft))+'px');identity.remove();
}
window.addEventListener('resize',updateBubbleWidths);
document.fonts.ready.then(updateBubbleWidths);

let caseOverlay=null;
let caseAnimating=false;
const caseMotionReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const caseMotionEase='cubic-bezier(.22,.7,.2,1)';
function openCaseOverlay(path=location.pathname){
 if(caseOverlay)return;
 caseOverlay=document.createElement('div');
 caseOverlay.className='portfolio-case-overlay';
 caseOverlay.setAttribute('role','dialog');
 caseOverlay.setAttribute('aria-modal','true');
 caseOverlay.setAttribute('aria-label',path==='/driver-app.html'?'Кейс DriverApp':'Кейс TMS');
 const frame=document.createElement('iframe');
 frame.title=path==='/driver-app.html'?'Кейс DriverApp':'Кейс TMS';
 frame.src=path+'?embedded=1';
 caseOverlay.append(frame);
 document.body.append(caseOverlay);
 document.body.classList.add('portfolio-case-open');
 shell.inert=true;
 caseOverlay.dataset.motion='opening';
 caseAnimating=true;
 frame.addEventListener('load',async()=>{
  if(!caseOverlay||!frame.isConnected)return;
  const reduced=caseMotionReduced();
  caseOverlay.dataset.motion='entering';
  if(!reduced){
   const entryAnimation=frame.getAnimations().find(animation=>animation.animationName==='case-frame-in');
   await entryAnimation?.finished.catch(()=>{});
  }
  if(caseOverlay&&frame.isConnected){caseOverlay.dataset.motion='ready';caseAnimating=false;}
 },{once:true});
}
async function closeCaseOverlay(){
 if(!caseOverlay)return;
 const overlay=caseOverlay;
 if(caseAnimating){overlay.remove();caseOverlay=null;document.body.classList.remove('portfolio-case-open');shell.inert=false;return;}
 caseAnimating=true;overlay.dataset.motion='closing';
 await overlay.animate([{opacity:1},{opacity:0}],{duration:caseMotionReduced()?0:460,easing:caseMotionEase,fill:'forwards'}).finished.catch(()=>{});
 overlay.remove();if(caseOverlay===overlay)caseOverlay=null;caseAnimating=false;
 document.body.classList.remove('portfolio-case-open');
 shell.inert=false;
}
function requestCaseClose(){
 if(history.state?.portfolioCase)history.back();
 else{history.replaceState(null,'','/');closeCaseOverlay();}
}
document.addEventListener('click',event=>{
 const link=event.target.closest?.('[data-case-link]');
 if(!link)return;
 if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const path=new URL(link.href,location.href).pathname;
 if(path!=='/driver-app.html'&&path!=='/tms-experiment.html')return;
 if(matchMedia('(max-width: 700px)').matches){try{sessionStorage.setItem('portfolio-return-to-works','1');}catch{}return;}
 event.preventDefault();
 if(caseOverlay)return;
 history.pushState({portfolioCase:true},'',link.getAttribute('href'));
 openCaseOverlay(path);
},true);
window.addEventListener('message',event=>{if(event.origin===location.origin&&event.data?.type==='portfolio-case-close')requestCaseClose();});
window.addEventListener('keydown',event=>{if(event.key==='Escape'&&caseOverlay)requestCaseClose();});
window.addEventListener('popstate',()=>{if(location.pathname==='/driver-app.html'||location.pathname==='/tms-experiment.html')openCaseOverlay(location.pathname);else closeCaseOverlay();});
window.addEventListener('pageshow',event=>{if(event.persisted&&location.pathname!=='/driver-app.html'&&location.pathname!=='/tms-experiment.html'){try{sessionStorage.removeItem('portfolio-return-to-works');}catch{}closeCaseOverlay();}});

// Keep the two mobile labels below the full-height identity, even at 24 px.
const mobileLabels=new ResizeObserver(()=>{
 const height=document.querySelector('.identity-bubble').getBoundingClientRect().height;
 shell.style.setProperty('--identity-height',height+'px');
 const sizes=toggles.map(button=>button.getBoundingClientRect().height);
 shell.style.setProperty('--mobile-nav-height',Math.max(...sizes)+'px');
 toggles.forEach((button,i)=>document.getElementById(i===0?'works-content':'about-content').closest('.bubble-section').style.setProperty('--this-nav-height',sizes[i]+'px'));
});
mobileLabels.observe(document.querySelector('.identity-bubble'));toggles.forEach(button=>mobileLabels.observe(button));

// Short about cards still need enough scroll travel to pin their section label.
const aboutCard=document.getElementById('about-content');
const aboutCardSize=new ResizeObserver(()=>{
 const height=aboutCard.getBoundingClientRect().height;
 if(height>0)document.querySelector('.about-bubble').style.setProperty('--about-card-height',height+'px');
});
aboutCardSize.observe(aboutCard);
