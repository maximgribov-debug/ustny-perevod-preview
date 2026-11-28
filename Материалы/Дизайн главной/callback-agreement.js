(()=>{
'use strict';
const agreementDetails=document.getElementById('request-agreement');
const agreementText=document.getElementById('request-agreement-text');
const dialog=agreementDetails.closest('dialog');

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
 agreementDetails.hidden=false;
});

dialog.addEventListener('click',event=>{
 const checkbox=event.target.closest('.b24-form input[type="checkbox"][aria-required="true"]');
 if(!agreementDetails.hidden&&event.detail===0&&checkbox)checkbox.focus({preventScroll:true});
});
})();
