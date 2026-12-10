(()=>{
'use strict';
const agreementDetails=document.getElementById('request-agreement');
const agreementText=document.getElementById('request-agreement-text');
const dialog=agreementDetails.closest('dialog');
const widget=document.getElementById('request-widget')||dialog;
const loading=document.getElementById('request-loading');
const fallback=document.getElementById('request-fallback');
const optionsPanel=document.getElementById('request-options');
const topic=document.getElementById('request-topic');
const city=document.getElementById('request-city');
const otherCity=document.getElementById('request-other-city');
const note=document.getElementById('request-note');
const comment=document.getElementById('request-comment');
let agreementAvailable=false;
let formReady=false;
let crmComment=null;

// Bitrix form 10 accepts a phone and one comment. Keep the visitor's text
// separate so changing a selection never overwrites it or duplicates a prefix.
function syncRequest(){
 const customCity=city.value==='other';
 otherCity.parentElement.hidden=!customCity;
 if(!crmComment)return;
 const place=customCity?otherCity.value.trim():city.value;
 const lines=[];
 if(topic.value)lines.push('Задача: '+topic.value);
 if(place)lines.push(place==='Онлайн'?'Формат: Онлайн':'Город: '+place);
 if(comment.value.trim())lines.push(comment.value.trim());
 const value=lines.join('\n');
 if(crmComment.value===value)return;
 crmComment.value=value;
 crmComment.dispatchEvent(new Event('input',{bubbles:true}));
}

dialog.addEventListener('request-topic',event=>{
 const selected=event.detail;
 topic.querySelector('[data-service]')?.remove();
 if(selected&&!Array.from(topic.options).some(option=>option.value===selected)){
  const option=new Option(selected,selected);
  option.dataset.service='';
  topic.add(option);
 }
 topic.value=selected;
 city.value=selected==='Онлайн-встреча'||selected==='Онлайн и гибридный перевод'?'Онлайн':'';
 otherCity.value='';
 syncRequest();
});
topic.addEventListener('change',()=>{
 if(topic.value==='Онлайн-встреча')city.value='Онлайн';
 else if(city.value==='Онлайн')city.value='';
 syncRequest();
});
city.addEventListener('change',syncRequest);
otherCity.addEventListener('input',syncRequest);
comment.addEventListener('input',syncRequest);

function attachRequestFields(){
 const native=widget.querySelector('form .b24-form-field-text textarea');
 const phone=widget.querySelector('form .b24-form-field-phone');
 if(!native||!phone||native===crmComment)return;
 crmComment=native;
 const original=native.closest('.b24-form-field');
 original.hidden=true;
 phone.before(optionsPanel);
 original.after(note);
 optionsPanel.hidden=false;
 note.hidden=false;
 syncRequest();
}

function showFallback(){
 if(formReady||!fallback)return;
 loading.hidden=true;
 fallback.hidden=false;
}

const loadTimeout=setTimeout(showFallback,7000);
window.addEventListener('error',event=>{
 if(event.target instanceof HTMLScriptElement&&event.target.src.includes('/upload/crm/form/loader_10_uol1zm.js'))showFallback();
},true);

function updateWidget(){
 attachRequestFields();
 const consent=widget.querySelector('form .b24-form-field-agreement');
 const submit=widget.querySelector('form button[type="submit"]');
 if(submit&&submit.textContent.trim()==='Отправить запрос')submit.textContent='Отправить заявку';
 if(!formReady&&widget.querySelector('form input[type="tel"]')&&widget.querySelector('form button[type="submit"]')){
  formReady=true;
  clearTimeout(loadTimeout);
  if(loading)loading.hidden=true;
  if(fallback)fallback.hidden=true;
 }
 if(agreementAvailable&&consent&&consent.nextElementSibling!==agreementDetails){
  consent.after(agreementDetails);
  agreementDetails.hidden=false;
 }
}
new MutationObserver(updateWidget).observe(widget,{childList:true,subtree:true});

window.addEventListener('b24:form:init:before',event=>{
 const options=event.detail?.data;
 if(String(options?.identification?.id)!=='10'||!Array.isArray(options.agreements))return;
 const agreement=options.agreements.find(item=>item?.id==='AGREEMENT_1');
 const content=agreement?.content;
 if(agreement?.required!==true||agreement.checked!==false||!content)return;
 if(content.url!==null&&content.url!=='')return;
 if(typeof content.text!=='string'||!content.text.trim()||/<[^>]*>|&(?:lt|gt);/i.test(content.text))return;

 // Link mode keeps Bitrix validation and storage, without its consent window.
 const agreementUrl=new URL(location.href);
 if(!['http:','https:'].includes(agreementUrl.protocol))return;
 agreementUrl.hash=agreementDetails.id;
 content.url=agreementUrl.href;
 agreement.label='Даю согласие на обработку персональных данных';
 agreementText.textContent=content.text;
 agreementAvailable=true;
});

dialog.addEventListener('click',event=>{
 const checkbox=event.target.closest('.b24-form input[type="checkbox"][aria-required="true"]');
 if(!agreementDetails.hidden&&event.detail===0&&checkbox)checkbox.focus({preventScroll:true});
});
})();
