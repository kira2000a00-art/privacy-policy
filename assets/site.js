/* Shared localized navigation labels and accessibility text for Plague-Strike Zombie pages. */
(function(){
 "use strict";
 const labels={
  en:["Support","Privacy Policy","Terms of Service","Account Deletion","EULA","Game Rules","Plague-Strike Zombie · Pre-release Terms of Service Draft"],
  ru:["Поддержка","Политика конфиденциальности","Пользовательское соглашение","Удаление аккаунта","Лицензионное соглашение","Правила игры","Plague-Strike Zombie · Предрелизный проект пользовательского соглашения"],
  uk:["Підтримка","Політика конфіденційності","Умови користування","Видалення акаунта","Ліцензійна угода","Правила гри","Plague-Strike Zombie · Передрелізний проєкт умов користування"],
  de:["Support","Datenschutzerklärung","Nutzungsbedingungen","Kontolöschung","Endbenutzer-Lizenzvereinbarung","Spielregeln","Plague-Strike Zombie · Vorläufiger Entwurf der Nutzungsbedingungen"],
  zh:["客户支持","隐私政策","服务条款","账号删除","最终用户许可协议","游戏规则","Plague-Strike Zombie · 服务条款预发布草案"],
  ar:["الدعم","سياسة الخصوصية","شروط الخدمة","حذف الحساب","اتفاقية ترخيص المستخدم النهائي","قواعد اللعبة","Plague-Strike Zombie · مسودة شروط الخدمة قبل الإطلاق"]
 };
 const languageNames={en:"Choose language",ru:"Выбрать язык",uk:"Вибрати мову",de:"Sprache auswählen",zh:"选择语言",ar:"اختر اللغة"};
 const footerNames={en:"Site links",ru:"Ссылки сайта",uk:"Посилання сайту",de:"Seitenlinks",zh:"网站链接",ar:"روابط الموقع"};
 function update(){
  const selector=document.querySelector("#language,#ls");
  let lang=selector&&selector.value?selector.value:(document.documentElement.lang||"en").toLowerCase();
  if(lang==="zh-cn")lang="zh";
  if(!labels[lang])lang="en";
  document.querySelectorAll("[data-psz-label]").forEach(node=>{
   const i=Number(node.getAttribute("data-psz-label"));
   if(labels[lang][i]!==undefined)node.textContent=labels[lang][i];
  });
  document.querySelectorAll(".psz-i18n").forEach(node=>node.classList.toggle("active",node.getAttribute("data-psz-lang")===lang));
  document.querySelectorAll(".psz-language-select").forEach(node=>{node.setAttribute("aria-label",languageNames[lang]);node.setAttribute("title",languageNames[lang]);});
  document.querySelectorAll(".psz-site-footer").forEach(node=>node.setAttribute("aria-label",footerNames[lang]));
  const heading=document.querySelector(".header-copy.active h1,#support-title,#page-title,#t0");
  if(heading)document.title=heading.textContent.trim()+" — Plague-Strike Zombie";
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",update);else update();
 document.addEventListener("change",e=>{if(e.target&&e.target.matches("#language,#ls"))update();});
 window.addEventListener("pageshow",update);
})();
