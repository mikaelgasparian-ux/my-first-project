(() => {
 const $=id=>document.getElementById(id);
 let xp=0,gems=0,step=0,tool="select",selected=false,done=false;
 const panels={quests:["Задания","1. Поговорить с Новой. 2. Найти терминал Photoshop. 3. Выполнить практическую миссию «Удаление фона». За миссию: +100 XP и +1 кристалл."],inventory:["Рюкзак","Пока пусто. Награды за выполненные миссии будут появляться здесь."],achievements:["Достижения","Первый контур — выполни первую практическую миссию Photoshop."]};
 function open(id){$(id).classList.remove("hidden")}
 function closeAll(){document.querySelectorAll(".modal").forEach(m=>m.classList.add("hidden"))}
 document.querySelectorAll("[data-close]").forEach(b=>b.onclick=closeAll);
 document.querySelectorAll("[data-panel]").forEach(b=>b.onclick=()=>{let p=panels[b.dataset.panel];$("panelTitle").textContent=p[0];$("panelText").textContent=p[1];open("panel")});
 function toast(s){let t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1700)}
 document.querySelectorAll("[data-action]").forEach(h=>h.onclick=()=>act(h.dataset.action));
 function act(a){
  if(a==="nova"){
   $("dialogText").textContent=done?"Ты отлично справился с первым заданием! Продолжай исследовать академию.":"Привет! Добро пожаловать в Photoshop World. Найди светящийся терминал с символом Ps в верхней центральной части лаборатории. Там тебя ждёт первая практическая миссия: отделить объект от фона.";
   open("dialog");
  } else {open("mission");reset();}
 }
 $("dialogNext").onclick=closeAll;
 function reset(){step=0;selected=false;tool="select";$("object").classList.remove("hidden");$("outline").classList.add("hidden");$("bgRow").style.opacity="1";$("selectTool").classList.add("selected");$("removeTool").classList.remove("selected");$("instruction").textContent="Шаг 1. Выбери «Выделение» и нажми на объект.";$("doStep").disabled=true;$("doStep").textContent="ВЫПОЛНИТЬ ШАГ";$("feedback").textContent="";}
 $("selectTool").onclick=()=>{tool="select";$("selectTool").classList.add("selected");$("removeTool").classList.remove("selected");toast("Инструмент выделения выбран")};
 $("removeTool").onclick=()=>{tool="remove";$("removeTool").classList.add("selected");$("selectTool").classList.remove("selected");toast("Инструмент удаления фона выбран")};
 $("artboard").onclick=()=>{if(step===0&&tool==="select"){selected=true;$("outline").classList.remove("hidden");$("doStep").disabled=false;$("feedback").textContent="Объект выделен. Теперь отдели его от фона."}};
 $("doStep").onclick=()=>{
  if(step===0&&selected){step=1;$("instruction").textContent="Шаг 2. Выбери инструмент «Удалить фон» и нажми «Выполнить шаг».";$("feedback").textContent="Выделение готово. Остался один шаг."}
  else if(step===1&&tool==="remove"){step=2;done=true;$("outline").classList.add("hidden");$("bgRow").style.opacity=".3";$("doStep").disabled=true;$("doStep").textContent="МИССИЯ ВЫПОЛНЕНА";$("instruction").textContent="Готово! Объект отделён от фонового слоя.";$("feedback").textContent="Отлично! +100 XP и +1 кристалл.";if(xp===0){xp=100;gems=1;$("xp").textContent=xp;$("gems").textContent=gems;$("percent").textContent="14%";$("bar").style.width="14%";$("questTitle").textContent="Первый контур выполнен";$("questDesc").textContent="Ты получил 100 XP и кристалл. Следующий этап скоро откроется."}}
  else if(step===1){$("feedback").textContent="Сначала выбери инструмент «Удалить фон»."}
 };
 $("reset").onclick=reset;
 window.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll();if(e.key==="1")act("nova");if(e.key==="2")act("terminal");if(e.key.toLowerCase()==="e"){if(!$("mission").classList.contains("hidden"))return;act("terminal")}});
})();