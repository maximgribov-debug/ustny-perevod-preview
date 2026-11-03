(()=>{
'use strict';
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const canAnimate=()=>!!window.Motion&&!reduced.matches;
const ease=[.22,1,.36,1];
const move=(element,frames,options={})=>{if(canAnimate())return Motion.animate(element,frames,{duration:.4,ease,...options});};
const navigation=document.getElementById('navigation');
const menu=document.querySelector('.menu-toggle');
function closeMenu(){navigation.classList.remove('open');menu.setAttribute('aria-expanded','false');}
menu.addEventListener('click',event=>{const open=navigation.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));if(open&&event.detail)move(navigation,{opacity:[.35,1],transform:['translateY(-8px)','translateY(0px)']},{duration:.2});});
navigation.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&navigation.classList.contains('open')){closeMenu();menu.focus();}});
const dialog=document.getElementById('request-dialog');
const form=document.getElementById('request-form');
const service=document.getElementById('service');
const result=document.getElementById('result');
let returnFocus=null;
document.querySelectorAll('[data-request]').forEach(button=>button.addEventListener('click',event=>{
 returnFocus=button;service.value=button.dataset.request||'Помогите выбрать';result.hidden=true;closeMenu();dialog.showModal();document.body.classList.add('modal-open');
 if(event.detail)move(dialog,{opacity:[.2,1],transform:['translateY(18px)','translateY(0px)']},{duration:.26});
}));
document.querySelector('.close').addEventListener('click',()=>dialog.close());
document.querySelector('.cancel').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(returnFocus)returnFocus.focus({preventScroll:true});});
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();});
const contact=document.getElementById('contact');
document.getElementById('contact-method').addEventListener('change',event=>{const email=event.target.value==='email';contact.type=email?'email':'tel';contact.inputMode=email?'email':'tel';document.getElementById('contact-label').textContent=email?'Электронная почта *':'Телефон *';});
const task=document.getElementById('task');
const taskError=document.getElementById('task-error');
task.addEventListener('input',()=>{task.setCustomValidity('');taskError.hidden=true;task.removeAttribute('aria-invalid');});
form.addEventListener('submit',event=>{
 event.preventDefault();const empty=!task.value.trim();task.setCustomValidity(empty?'Кратко опишите задачу':'');taskError.hidden=!empty;if(empty)task.setAttribute('aria-invalid','true');if(!form.reportValidity())return;
 const data=new FormData(form);const rows=[['Услуга',data.get('service')],['Контакт',data.get('contact')],['Задача',String(data.get('task')).trim()],['Компания',data.get('company')],['Имя',data.get('name')],['С какого языка',data.get('from')],['На какой язык',data.get('to')],['Дата',data.get('date')],['Продолжительность',data.get('duration')],['Формат',data.get('format')],['Место или платформа',data.get('place')],['Оборудование',data.get('equipment')]];
 document.getElementById('result-text').textContent=rows.filter(row=>row[1]).map(row=>row[0]+': '+row[1]).join('\n')+'\n\nЭто пример. Данные не отправлены.';result.hidden=false;document.getElementById('result-title').focus();
});
const scenarios={
 meeting:{title:'Переговоры с партнёрами',copy:'Деловые обсуждения, презентации и встречи с зарубежными коллегами. Укажите тему и состав участников, чтобы обсудить формат перевода.',recommendation:'Подходящий вариант: последовательный перевод.',service:'Последовательный перевод',image:'meeting.png',alt:'Иллюстрация: переговоры с участием переводчика'},
 event:{title:'Многоязычное мероприятие',copy:'Конференции, форумы, обучение и корпоративные события. Для расчёта пригодятся программа, языки, число залов и продолжительность.',recommendation:'Подходящий вариант: синхронный перевод. При необходимости добавим оборудование.',service:'Синхронный перевод',image:'hero-documentary.jpg',alt:'Переводчики на конференции. Фото Dean Calma / IAEA'},
 visit:{title:'Деловой визит или поездка',copy:'Приём делегаций, посещение производства и выставки. Расскажите о маршруте, расписании и тематике встреч.',recommendation:'Подходящий вариант: сопровождение с переводом.',service:'Сопровождение',image:'meeting.png',alt:'Иллюстрация: деловая встреча с переводчиком'},
 online:{title:'Встреча на расстоянии',copy:'Видеоконференции, вебинары и телефонные разговоры. Укажите способ связи и языки, если они уже определены.',recommendation:'Подходящий вариант: онлайн-перевод. Для звонка можно выбрать телефонный перевод.',service:'Онлайн и гибридный перевод',image:'online.png',alt:'Иллюстрация: переводчик во время видеовстречи'}
};
const tabs=[...document.querySelectorAll('[data-scenario]')];
const panel=document.getElementById('scenario-panel');
const picture=document.getElementById('scenario-image');
let lastScenario='meeting';
function selectScenario(key,animate=true){
 const data=scenarios[key];if(!data)return;
 tabs.forEach(tab=>{const selected=tab.dataset.scenario===key;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;});
 panel.setAttribute('aria-labelledby','tab-'+key);document.getElementById('scenario-heading').textContent=data.title;document.getElementById('scenario-copy').textContent=data.copy;document.getElementById('scenario-recommendation').textContent=data.recommendation;document.getElementById('scenario-request').dataset.request=data.service;picture.src='Материалы/Дизайн%20главной/'+data.image;picture.alt=data.alt;
 if(animate&&key!==lastScenario){move(panel.querySelector('.scenario-text'),{opacity:[.5,1],transform:['translateY(8px)','translateY(0px)']},{duration:.24});move(picture,{opacity:[.5,1]},{duration:.24});}
 lastScenario=key;
}
tabs.forEach((tab,index)=>{tab.addEventListener('click',event=>selectScenario(tab.dataset.scenario,!!event.detail));tab.addEventListener('keydown',event=>{let next=index;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;event.preventDefault();tabs[next].focus();selectScenario(tabs[next].dataset.scenario,false);});});
document.querySelectorAll('.faq details').forEach(details=>details.addEventListener('toggle',()=>{if(details.open)move(details.querySelector('p'),{opacity:[.4,1]},{duration:.18});}));
function intro(){
 if(!canAnimate())return;
 Motion.animate('[data-hero]',{opacity:[.3,1],transform:['translateY(18px)','translateY(0px)']},{duration:.65,ease,delay:Motion.stagger(.08)});
 move(document.querySelector('.hero-media img'),{transform:['scale(1.035)','scale(1)']},{duration:1.2});
 reduced.addEventListener('change',event=>{if(event.matches)document.getAnimations().forEach(animation=>animation.finish());});
}
intro();
})();
