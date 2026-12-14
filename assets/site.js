/* Shared localized navigation labels for Plague-Strike Zombie pages. */
(function(){
 "use strict";
 const labels={en:["Support","Privacy Policy","Terms of Service","Account Deletion"],ru:["Поддержка","Политика конфиденциальности","Пользовательское соглашение","Удаление аккаунта"],uk:["Підтримка","Політика конфіденційності","Умови користування","Видалення акаунта"],de:["Support","Datenschutzerklärung","Nutzungsbedingungen","Kontolöschung"],zh:["客户支持","隐私政策","服务条款","账号删除"],ar:["الدعم","سياسة الخصوصية","شروط الخدمة","حذف الحساب"]};
 function update(){const selector=document.querySelector("#language,#ls");let lang=selector&&selector.value?selector.value:(document.documentElement.lang||"en").toLowerCase();if(lang==="zh-cn")lang="zh";if(!labels[lang])lang="en";document.querySelectorAll("[data-psz-label]").forEach(node=>{const i=Number(node.getAttribute("data-psz-label"));node.textContent=labels[lang][i]||labels.en[i]||"";});document.querySelectorAll(".psz-i18n").forEach(node=>node.classList.toggle("active",node.getAttribute("data-psz-lang")===lang));}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",update);else update();
 document.addEventListener("change",e=>{if(e.target&&e.target.matches("#language,#ls"))update();});
 window.addEventListener("pageshow",update);
})();