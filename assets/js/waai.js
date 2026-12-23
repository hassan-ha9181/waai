"use strict";
(function(){
document.documentElement.classList.add("js");
var lang=document.documentElement.lang==="en"?"en":"ar";
var WA="201015431627";
var T={
ar:{hello:"أهلًا بيك في WAAI واعي. أنا مساعدك الذكي، أقدر أساعدك تختار الخدمة المناسبة وأجاوب عن الأسئلة الشائعة. عايز تعمل إيه؟",
fallback:"فهمت عليك. عشان أخدمك صح، اختار خدمة من اللي تحت أو اكتب كلمة زي: وظائف، بحث، موقع، إعلان، فيديو، صورة، سعر. وتقدر تكلمنا واتساب على 01015431627.",
price:"السعر والمدة بيتحددوا ويتفق عليهم قبل ما الشغل يبدأ، على حسب تفاصيل طلبك. ابعت طلبك من النموذج أو واتساب 01015431627 وهنرد عليك بالسعر والمدة قبل أي التزام.",
jobs:"خدمة التقديم الإلكتروني للوظائف: بنراجع أوراقك ونجهز الـCV ونقدم لك على الوظائف المناسبة ونتابع معاك. مهم تعرف: WAAI منصة مستقلة وغير تابعة لأي جهة توظيف، والتعيين غير مضمون، والمقابل مقابل التقديم ومراجعة الأوراق. عايز تبدأ؟ املا نموذج الطلب واختار التقديم للوظائف.",
research:"الأبحاث والتقارير: بنجهز بحث أو تقرير منظم بالمصادر حسب موضوعك ومستواك وعدد الصفحات المطلوب. ابعت الموضوع والميعاد في نموذج الطلب وهنحدد السعر والمدة قبل الشغل.",
web:"تصميم المواقع والتطبيقات: بنعمل موقع أو تطبيق مناسب لنشاطك، سريع ومتجاوب مع الموبايل. قولي نوع نشاطك وإيه الصفحات اللي محتاجها، أو ابعت طلبك وهنرجع لك بخطة وسعر ومدة قبل التنفيذ.",
ads:"الإعلانات والتسويق: بنصمم إعلانك ونجهز محتوى تسويقي يوصل لعميلك. ابعت نوع المنتج أو الخدمة والجمهور المستهدف في نموذج الطلب.",
video:"إنتاج الفيديو والمونتاج: فيديوهات إعلانية وموشن ومونتاج بجودة عالية. ابعت فكرة الفيديو ومدته والمنصة اللي هيتنشر عليها.",
art:"الصور والتصميمات: بوسترات وصور سوشيال ميديا وتصميمات بالذكاء الاصطناعي. ابعت المقاس والفكرة وهنجهز لك تصميم يليق بعلامتك.",
order:"تمام، هنزلك لنموذج طلب الخدمة. اختار الخدمة واكتب تفاصيلك، وهيتفتح واتساب برسالة جاهزة تبعتها لنا.",
contact:"تقدر تكلمنا واتساب على الرقم التجاري 01015431627، أو تبعت طلبك من نموذج طلب الخدمة في الصفحة دي.",
time:"بنرد على الطلبات في أسرع وقت ممكن خلال ساعات العمل، والسعر والمدة بيتأكدوا معاك قبل بداية أي شغل.",
privacy:"بياناتك بتستخدم بس لتنفيذ طلبك والتواصل معاك عبر واتساب، ومش بتتشارك إلا مع جهة التوظيف اللي توافق عليها. راجع صفحة الخصوصية من أسفل الموقع.",
thanks:"العفو، تحت أمرك في أي وقت. لو محتاج خدمة معينة اكتب اسمها أو اختار من الأزرار.",
spam:"استنى شوية قبل ما تبعت طلب تاني، أو كلمنا واتساب مباشرة على 01015431627.",
fill:"من فضلك املا الاسم ورقم الموبايل واختار الخدمة واكتب تفاصيل الطلب.",
phone:"رقم الموبايل مش مظبوط، اكتبه 11 رقم بيبدأ بـ01.",
ready:"تمام، هيتفتح واتساب دلوقتي برسالة طلبك جاهزة، دوس إرسال هناك."},
en:{hello:"Welcome to WAAI. I am your smart assistant. I can help you pick the right service and answer common questions. What would you like to do?",
fallback:"Got it. To help you properly, pick a service below or type a word like: jobs, research, website, ads, video, design, price. You can also reach us on WhatsApp at +20 101 543 1627.",
price:"Price and timeline are agreed before any work starts, based on your request details. Send your request through the form or WhatsApp +20 101 543 1627 and we will reply with price and duration before any commitment.",
jobs:"Job application service: we review your documents, prepare your CV, apply to suitable jobs and follow up with you. Please note: WAAI is an independent platform, not affiliated with any employer, and hiring is not guaranteed. The fee covers application and document review. Fill the order form and choose Job Applications to start.",
research:"Research and reports: we prepare an organized, sourced research paper or report based on your topic, level and page count. Send the topic and deadline in the order form and we will confirm price and timeline first.",
web:"Websites and apps: we build a fast, mobile-friendly website or app for your business. Tell us your business type and the pages you need, or send your request and we will reply with a plan, price and timeline before building.",
ads:"Ads and marketing: we design your ad and prepare marketing content that reaches your customers. Send your product or service and target audience in the order form.",
video:"Video production and editing: ad videos, motion graphics and high-quality editing. Send your video idea, duration and target platform.",
art:"Images and designs: posters, social media visuals and AI-powered designs. Send the size and idea and we will craft a design that fits your brand.",
order:"Great, I will take you to the service request form. Choose the service, add your details, and WhatsApp will open with a ready message.",
contact:"You can reach us on WhatsApp at +20 101 543 1627, or send your request through the form on this page.",
time:"We reply to requests as fast as possible during working hours, and price and timeline are confirmed with you before any work begins.",
privacy:"Your data is used only to fulfil your request and contact you over WhatsApp, and is shared only with an employer you approve. See the privacy page in the footer.",
thanks:"You are welcome, anytime. If you need a specific service, type its name or use the buttons.",
spam:"Please wait a bit before sending another request, or message us directly on WhatsApp at +20 101 543 1627.",
fill:"Please fill in your name, mobile number, choose a service and describe your request.",
phone:"That mobile number looks wrong. Enter 11 digits starting with 01.",
ready:"Done. WhatsApp will open now with your request ready to send."}};
var rules=[
["price",["سعر","اسعار","أسعار","تكلفة","بكام","price","cost","how much"]],
["jobs",["وظيف","وظائف","تقديم","شغل","cv","سي في","job","career","hiring"]],
["research",["بحث","ابحاث","أبحاث","تقرير","تقارير","research","report"]],
["web",["موقع","مواقع","تطبيق","تطبيقات","website","web","app"]],
["ads",["اعلان","إعلان","اعلانات","تسويق","ads","marketing"]],
["video",["فيديو","مونتاج","موشن","video","edit"]],
["art",["صورة","صور","تصميم","بوستر","design","image","poster"]],
["order",["اطلب","طلب","ابدأ","ابدا","order","start"]],
["contact",["تواصل","واتساب","رقم","تليفون","contact","whatsapp","phone"]],
["time",["ميعاد","مدة","امتى","وقت","deadline","when","long"]],
["privacy",["خصوصية","بيانات","privacy","data"]],
["thanks",["شكرا","تسلم","thanks","thank"]]];
function answer(q){
 q=q.toLowerCase();
 for(var i=0;i<rules.length;i++){var k=rules[i][1];
  for(var j=0;j<k.length;j++){if(q.indexOf(k[j])>-1)return rules[i][0];}}
 return "fallback";}
var log=document.getElementById("chat-log");
function addMsg(text,who){
 if(!log)return;
 var d=document.createElement("div");d.className="msg "+who;d.textContent=text;
 log.appendChild(d);log.scrollTop=log.scrollHeight;}
function botReply(q){setTimeout(function(){addMsg(T[lang][answer(q)],"bot");},350);}
if(log){
 addMsg(T[lang].hello,"bot");
 var form=document.getElementById("chat-form"),input=document.getElementById("chat-input");
 form.addEventListener("submit",function(e){e.preventDefault();
  var v=input.value.trim();if(!v)return;
  addMsg(v,"user");input.value="";botReply(v);});
 document.querySelectorAll("[data-ask]").forEach(function(b){
  b.addEventListener("click",function(){addMsg(b.textContent.trim(),"user");botReply(b.getAttribute("data-ask"));});});
}
var menuBtn=document.getElementById("menu-btn"),nav=document.getElementById("main-nav");
if(menuBtn&&nav){menuBtn.addEventListener("click",function(){
 var open=nav.classList.toggle("open");
 menuBtn.setAttribute("aria-expanded",open?"true":"false");});}
var select=document.getElementById("service");
document.querySelectorAll("[data-service]").forEach(function(b){
 b.addEventListener("click",function(){
  if(select)select.value=b.getAttribute("data-service");
  var o=document.getElementById("order");
  if(o)o.scrollIntoView({behavior:"smooth"});
  var n=document.getElementById("name");if(n)setTimeout(function(){n.focus();},600);});});
try{var pre=new URLSearchParams(location.search).get("service");
 if(pre&&select){for(var i=0;i<select.options.length;i++){
  if(select.options[i].value===pre)select.value=pre;}}}catch(e){}
var orderForm=document.getElementById("order-form");
var loadedAt=Date.now();
if(orderForm){orderForm.addEventListener("submit",function(e){
 e.preventDefault();
 var msg=document.getElementById("form-msg");
 var hp=document.getElementById("waai-check-field");
 if(hp&&hp.value){return;}
 if(Date.now()-loadedAt<3000){msg.textContent=T[lang].spam;return;}
 try{var last=+localStorage.getItem("waai-last-order")||0;
  if(Date.now()-last<60000){msg.textContent=T[lang].spam;return;}}catch(err){}
 var name=document.getElementById("name").value.trim();
 var phone=document.getElementById("phone").value.replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);}).replace(/[\s-]/g,"").replace(/^\+?20/,"0").replace(/^0020/,"0");
 var service=select?select.value:"";
 var details=document.getElementById("details").value.trim();
 if(!name||!phone||!service||!details){msg.textContent=T[lang].fill;return;}
 if(!/^01[0-9]{9}$/.test(phone)){msg.textContent=T[lang].phone;return;}
 var label=select.options[select.selectedIndex].textContent;
 var text=(lang==="ar"?"طلب خدمة جديد من موقع WAAI":"New service request from WAAI website")
  +"\n"+(lang==="ar"?"الاسم: ":"Name: ")+name
  +"\n"+(lang==="ar"?"الموبايل: ":"Mobile: ")+phone
  +"\n"+(lang==="ar"?"الخدمة: ":"Service: ")+label
  +"\n"+(lang==="ar"?"التفاصيل: ":"Details: ")+details;
 try{localStorage.setItem("waai-last-order",String(Date.now()));}catch(err){}
 msg.textContent=T[lang].ready;
 window.open("https://wa.me/"+WA+"?text="+encodeURIComponent(text),"_blank","noopener");
});}
if("IntersectionObserver" in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(en){
  if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}});},{threshold:.12});
 document.querySelectorAll(".reveal").forEach(function(el){io.observe(el);});
}else{document.querySelectorAll(".reveal").forEach(function(el){el.classList.add("in");});}
})();
