(()=>{
'use strict';
const agreementDetails=document.getElementById('request-agreement');
const agreementText=document.getElementById('request-agreement-text');
const dialog=agreementDetails.closest('dialog');
const widget=document.getElementById('request-widget')||dialog;
const loading=document.getElementById('request-loading');
const fallback=document.getElementById('request-fallback');
let agreementAvailable=false;
let formReady=false;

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
 const consent=widget.querySelector('form .b24-form-field-agreement');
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
