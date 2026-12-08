const $ = id => document.getElementById(id);
const videoInput=$("videoInput"), source=$("sourceVideo"), preview=$("previewVideo");
let objectUrl=null, targetSeconds=30, deferredPrompt=null;
const status=(s)=>$("status").textContent=s;
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});
$("installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").hidden=true});
videoInput.addEventListener("change",()=>{
 const f=videoInput.files?.[0]; if(!f)return;
 if(objectUrl)URL.revokeObjectURL(objectUrl);
 objectUrl=URL.createObjectURL(f);source.src=objectUrl;preview.src=objectUrl;
 source.hidden=false;$("fileName").textContent=f.name;
 source.onloadedmetadata=()=>{
   const dur=source.duration;
   $("startTime").value=0;$("endTime").value=Math.min(targetSeconds,dur).toFixed(1);
   $("exportBtn").disabled=false;status(`Video yüklendi. Süre: ${dur.toFixed(1)} saniye.`);
 };
});
document.querySelectorAll(".presets button").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".presets button").forEach(x=>x.classList.remove("active"));
 btn.classList.add("active");targetSeconds=Number(btn.dataset.seconds);
 const s=Math.max(0,Number($("startTime").value)||0);
 if(source.duration)$("endTime").value=Math.min(s+targetSeconds,source.duration).toFixed(1);
}));
$("startTime").addEventListener("change",()=>syncRange());
$("endTime").addEventListener("change",()=>syncRange());
function syncRange(){
 if(!source.duration)return;
 let s=Math.max(0,Number($("startTime").value)||0);
 let e=Math.min(source.duration,Math.max(s,Number($("endTime").value)||s));
 $("startTime").value=s.toFixed(1);$("endTime").value=e.toFixed(1);
}
$("subtitleText").addEventListener("input",()=>{$("subtitlePreview").textContent=$("subtitleText").value||"Altyazın burada görünecek"});
source.addEventListener("timeupdate",()=>{if(!preview.paused)return;});
$("titleBtn").addEventListener("click",()=>{
 const topic=$("topic").value.trim()||"Bu video";
 const ideas=[`${topic}: Herkesin bilmesi gereken gerçek`,`${topic} hakkında fikrini değiştirecek 3 şey`,`Bunu daha önce neden kimse anlatmadı?`,`${topic}: Sonuna kadar izle!`];
 const box=$("titles");box.innerHTML="";
 ideas.forEach(t=>{const b=document.createElement("button");b.className="title-option";b.textContent=t;b.addEventListener("click",()=>{navigator.clipboard?.writeText(t);b.textContent=t+" ✓ Kopyalandı"});box.appendChild(b)});
});
$("exportBtn").addEventListener("click",async()=>{
 if(!source.src)return;
 const start=Math.max(0,Number($("startTime").value)||0), end=Math.min(source.duration,Number($("endTime").value)||0);
 if(end<=start){status("Bitiş zamanı başlangıçtan büyük olmalı.");return;}
 status("Bu ön sürümde dışa aktarma motoru henüz eklenmedi. Video seçimi ve kesit önizlemesi çalışıyor.");
});
source.addEventListener("loadeddata",()=>{preview.currentTime=0;});
preview.addEventListener("click",()=>{});
