(()=>{
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const canAnimate=()=>!!window.Motion&&!reduced.matches;
const ease=[.22,1,.36,1];
const animations=new Map();
function stopMotion(element){
 const animation=animations.get(element);
 if(!animation)return;
 animation.cancel();
 animations.delete(element);
}
function move(element,frames,options={}){
 if(!canAnimate())return;
 stopMotion(element);
 const animation=Motion.animate(element,frames,{duration:.4,ease,...options});
 animations.set(element,animation);
 animation.finished.then(()=>{
  if(animations.get(element)===animation)animations.delete(element);
 },()=>{});
}
const navigation=document.getElementById('navigation');
const menu=document.querySelector('.menu-toggle');
function closeMenu(){
 stopMotion(navigation);
 navigation.classList.remove('open');
 menu.setAttribute('aria-expanded','false');
}
menu.addEventListener('click',event=>{
 if(navigation.classList.contains('open'))return closeMenu();
 navigation.classList.add('open');
 menu.setAttribute('aria-expanded','true');
 if(event.detail)move(navigation,{opacity:[.78,1],transform:['translateY(-5px)','translateY(0px)']},{duration:.2});
});
navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&navigation.classList.contains('open')){closeMenu();menu.focus();}});
const dialog=document.getElementById('request-dialog');
function mountBitrixWindows(){
 const windows=document.body.querySelector(':scope > .b24-window-mounts');
 if(windows)dialog.append(windows);
}
// Bitrix mounts consent windows on body, where a modal dialog makes them inert.
const bitrixWindowsObserver=new MutationObserver(mountBitrixWindows);
bitrixWindowsObserver.observe(document.body,{childList:true});
mountBitrixWindows();
let returnFocus=null;
document.querySelectorAll('[data-request]').forEach(button=>button.addEventListener('click',event=>{
 returnFocus=button;
 dialog.dispatchEvent(new CustomEvent('request-topic',{detail:button.dataset.request}));
 dialog.scrollTop=0;
 closeMenu();dialog.showModal();document.body.classList.add('modal-open');
 if(event.detail)move(dialog,{opacity:[.8,1],transform:['translateY(10px)','translateY(0px)']},{duration:.24});
}));
dialog.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.querySelector('.cancel')?.addEventListener('click',()=>dialog.close());
dialog.addEventListener('cancel',event=>{
 const closeConsent=dialog.querySelector('.b24-window-popup-on-top .b24-window-close');
 if(!closeConsent?.getClientRects().length)return;
 event.preventDefault();
 closeConsent.click();
});
dialog.addEventListener('close',()=>{
 stopMotion(dialog);
 document.body.classList.remove('modal-open');
 (returnFocus?.getClientRects().length?returnFocus:menu).focus({preventScroll:true});
});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
const scenarios={
 meeting:{title:'Переговоры с партнёрами',copy:'Деловые обсуждения, презентации и встречи с зарубежными коллегами. Укажите тему и состав участников, чтобы обсудить формат перевода.',recommendation:'Подходящий вариант: последовательный перевод.',topic:'Переговоры',image:'meeting.png',alt:'Иллюстрация: переговоры с участием переводчика'},
 event:{title:'Многоязычное мероприятие',copy:'Конференции, форумы, обучение и корпоративные события. Для расчёта пригодятся программа, языки, число залов и продолжительность.',recommendation:'Подходящий вариант: синхронный перевод. При необходимости добавим оборудование.',topic:'Конференция',image:'conference-audience.webp?v=2',alt:'Мужчина и женщина в наушниках для синхронного перевода в конференц-зале'},
 visit:{title:'Деловой визит или поездка',copy:'Приём делегаций, посещение производства и выставки. Расскажите о маршруте, расписании и тематике встреч.',recommendation:'Подходящий вариант: сопровождение с переводом.',topic:'Деловой визит',image:'factory-visit.webp',alt:'Переводчица сопровождает делегацию по цеху, пока инженер показывает производственную линию'},
 online:{title:'Встреча на расстоянии',copy:'Видеоконференции, вебинары и телефонные разговоры. Укажите способ связи и языки, если они уже определены.',recommendation:'Подходящий вариант: онлайн-перевод. Для звонка можно выбрать телефонный перевод.',topic:'Онлайн-встреча',image:'online.png',alt:'Иллюстрация: переводчик во время видеовстречи'}
};
const tabs=[...document.querySelectorAll('[data-scenario]')];
const panel=document.getElementById('scenario-panel');
const picture=document.getElementById('scenario-image');
const scenarioText=panel.querySelector('.scenario-text');
let activeScenario='meeting';
let imageRevision=0;
function selectScenario(key,animate=true){
 const data=scenarios[key];
 if(!data||key===activeScenario)return;
 activeScenario=key;
 tabs.forEach(tab=>{const selected=tab.dataset.scenario===key;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
 panel.setAttribute('aria-labelledby','tab-'+key);
 document.getElementById('scenario-heading').textContent=data.title;
 document.getElementById('scenario-copy').textContent=data.copy;
 document.getElementById('scenario-recommendation').textContent=data.recommendation;
 document.getElementById('scenario-request').dataset.request=data.topic;
 stopMotion(panel);
 stopMotion(scenarioText);
 stopMotion(picture);
 const revision=++imageRevision;
 picture.src='Материалы/Дизайн%20главной/'+data.image;
 picture.alt=data.alt;
 if(!animate||!canAnimate())return;
 move(scenarioText,{opacity:[.72,1],transform:['translateY(8px)','translateY(0px)']},{duration:.28});
 picture.decode().then(()=>{
  if(revision===imageRevision){
   move(picture,{opacity:[.65,1]},{duration:.36});
  }
 },()=>{});
}
tabs.forEach((tab,index)=>{tab.addEventListener('click',event=>selectScenario(tab.dataset.scenario,!!event.detail));tab.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tabs[next].focus();selectScenario(tabs[next].dataset.scenario,false);});});
document.querySelectorAll('.faq details').forEach(details=>{
 const answer=details.querySelector('p');
 details.addEventListener('toggle',()=>{
  if(details.open&&details.matches(':focus-within,:hover'))move(answer,{opacity:[.85,1]},{duration:.18});
  else stopMotion(answer);
 });
});

function revealOnScroll(){
 if(!canAnimate()||!('IntersectionObserver' in window))return;
 const targets=document.querySelectorAll([
  '.industry-section .section-head','.industry-grid article',
  '.scenario-section .section-head','.scenario-panel',
  '#services-title','.service-list > .service',
  '.coverage-copy','[data-image-enter]','.process-section .section-head',
  '.process-list > li','.pricing-layout > div','.price-factors',
  '.partner-section .section-head','.partners-list article','.faq-layout > h2','.closing > div'
 ].join(','));
 const observer=new IntersectionObserver(entries=>{
  const staggered=new Map();
  for(const entry of entries){
   if(entry.intersectionRatio<.12)continue;
   const element=entry.target;
   observer.unobserve(element);
   if(element.matches(':focus-within'))continue;
   const group=element.closest('.industry-grid,.service-list,.process-list,.partners-list');
   const index=group?(staggered.get(group)||0):0;
   if(group)staggered.set(group,index+1);
   const distance=element.matches('[data-image-enter]')?12:20;
   move(element,{opacity:[.58,1],transform:[`translateY(${distance}px)`,'translateY(0px)']},
    {duration:.48,delay:Math.min(index,2)*.07});
  }
 },{threshold:.12});
 // The browser may still be scrolling to the initial fragment when this script runs.
 const anchor=document.getElementById(location.hash.slice(1));
 const firstViewBottom=window.innerHeight+Math.max(0,anchor?.getBoundingClientRect().top||0);
 targets.forEach(element=>{
  if(element.getBoundingClientRect().top>=firstViewBottom)observer.observe(element);
 });
 document.addEventListener('focusin',event=>{
  for(const element of targets){
   if(element.contains(event.target)){
    observer.unobserve(element);
    stopMotion(element);
   }
  }
 });
 reduced.addEventListener('change',event=>{if(event.matches)observer.disconnect();});
}

reduced.addEventListener('change',event=>{
 if(!event.matches)return;
 ++imageRevision;
 for(const element of animations.keys())stopMotion(element);
});
// Keep the heading and lead image still while giving the hero controls a short entrance.
if(!location.hash&&window.scrollY===0){
 for(const [index,element] of document.querySelectorAll('.hero-topics,.hero-actions').entries()){
  move(element,{opacity:[.75,1],transform:['translateY(10px)','translateY(0px)']},
   {duration:.38,delay:index*.06});
  element.addEventListener('focusin',()=>stopMotion(element),{once:true});
 }
}
// Measure section positions after the first paint, outside the initial layout.
requestAnimationFrame(()=>setTimeout(revealOnScroll,0));
})();
