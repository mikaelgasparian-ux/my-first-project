(()=>{const $=id=>document.getElementById(id),world=$("world"),ctx=world.getContext("2d");let px=480,py=400,dx=0,dy=0,near="nova",xp=0,gems=0,metNova=false,missionDone=false,step=0,tool="select",selected=false,bgVisible=true,maskApplied=false;const keys={};const objects=[{id:"nova",x:360,y:300,r:45},{id:"terminal",x:700,y:190,r:48}];
function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function drawWorld(){ctx.clearRect(0,0,960,600);
 // tiled floor
 for(let y=0;y<600;y+=40)for(let x=0;x<960;x+=40){rounded(x+1,y+1,38,38,3,((x+y)/40)%2?"#29364a":"#2d3b50");ctx.strokeStyle="#43536a";ctx.strokeRect(x+1,y+1,38,38)}
 // rear wall and windows, no signage/text baked into scenery
 rounded(0,0,960,115,0,"#172337");for(let x=22;x<940;x+=110){rounded(x,15,88,74,5,"#293c59");rounded(x+5,20,78,64,3,"#553d72");ctx.fillStyle="#f1a86c";ctx.fillRect(x+5,65,78,19);ctx.fillStyle="#4a8fbb";ctx.fillRect(x+5,20,78,43)}
 // wall trim
 ctx.fillStyle="#65758c";ctx.fillRect(0,108,960,9);ctx.fillStyle="#53e7f2";ctx.fillRect(0,115,960,3);
 // lab portal
 rounded(615,75,170,170,15,"#263d5a");rounded(630,88,140,145,12,"#0d2138");ctx.strokeStyle="#51eaff";ctx.lineWidth=5;ctx.strokeRect(622,82,156,158);ctx.fillStyle="#49eaff";ctx.font="bold 44px Manrope";ctx.textAlign="center";ctx.fillText("Ps",700,177);ctx.font="bold 11px Manrope";ctx.fillStyle="#d6e8f5";ctx.fillText("ЛАБОРАТОРИЯ",700,64);ctx.textAlign="left";
 // workstations
 for(const x of [85,790]){rounded(x,265,105,58,7,"#725b62");rounded(x+13,225,78,48,5,"#aab8c7");rounded(x+18,230,68,36,3,"#163f5d");ctx.fillStyle="#58eaff";ctx.font="bold 17px Manrope";ctx.fillText("Ps",x+39,254);rounded(x+43,273,20,13,2,"#43546a")}
 // sofa
 rounded(70,150,180,60,15,"#b17b42");rounded(83,160,154,37,8,"#d69b50");rounded(285,160,62,48,8,"#a7b2c2");rounded(295,170,42,28,5,"#435a70");
 // plants
 for(const [x,y] of [[45,275],[290,105],[870,140],[880,400],[110,490]]){rounded(x-15,y+10,30,27,5,"#b3a5bd");ctx.fillStyle="#478a62";for(let a=0;a<6;a++){ctx.beginPath();ctx.ellipse(x+Math.cos(a)*13,y-Math.sin(a)*16,8,18,a*.5,0,Math.PI*2);ctx.fill()}}
 // guide
 drawCharacter(360,300,"#e86ed5");drawCharacter(px,py,"#6ec9e9");
 // quest marker
 ctx.fillStyle="#caff70";ctx.beginPath();ctx.arc(360,247,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#152436";ctx.font="bold 14px Manrope";ctx.textAlign="center";ctx.fillText("!",360,252);ctx.textAlign="left";
 // interaction rings
 if(near){let o=objects.find(o=>o.id===near);ctx.strokeStyle="#baff70";ctx.lineWidth=2;ctx.beginPath();ctx.arc(o.x,o.y,40+Math.sin(Date.now()/180)*3,0,Math.PI*2);ctx.stroke()}
}
function drawCharacter(x,y,color){ctx.fillStyle="#111827";ctx.beginPath();ctx.ellipse(x,y+20,17,7,0,0,Math.PI*2);ctx.fill();rounded(x-12,y-8,24,28,6,color);rounded(x-11,y-29,22,23,8,"#d8a47f");rounded(x-12,y-32,24,10,5,"#3a2a30");rounded(x-10,y+16,8,13,3,"#d4ddeb");rounded(x+2,y+16,8,13,3,"#d4ddeb")}
function loop(){let ax=dx,ay=dy;if(keys.ArrowLeft||keys.a)ax=-1;if(keys.ArrowRight||keys.d)ax=1;if(keys.ArrowUp||keys.w)ay=-1;if(keys.ArrowDown||keys.s)ay=1;let l=Math.hypot(ax,ay)||1;px=Math.max(35,Math.min(925,px+ax/l*2.7));py=Math.max(145,Math.min(565,py+ay/l*2.7));near=objects.find(o=>Math.hypot(px-o.x,py-o.y)<70)?.id||null;$("interaction").textContent=near==="nova"?"E · поговорить с Новой":near==="terminal"?"E · открыть Photoshop":"Исследуй холл";drawWorld();requestAnimationFrame(loop)}
function show(id){$(id).classList.remove("hidden")}function close(){document.querySelectorAll(".overlay").forEach(e=>e.classList.add("hidden"))}
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=close);$("menuBtn").onclick=()=>show("menu");
function interact(){if($("editor").classList.contains("hidden")===false)return;if(near==="nova"){metNova=true;$("dialogText").textContent="Привет! Добро пожаловать в академию. В лаборатории тебя ждёт первый настоящий практический этап: выделить объект, добавить маску и скрыть фон. Подойди к светящемуся порталу с Ps.";show("dialog");$("goal").textContent="Найди терминал Photoshop"}else if(near==="terminal"){if(!metNova){$("dialogText").textContent="Сначала познакомься с Новой. Она объяснит, что делать в лаборатории.";show("dialog")}else{show("editor");resetEditor()}}else $("interaction").textContent="Подойди ближе к Нове или терминалу"}
$("dialogOk").onclick=close;$("actionBtn").onclick=interact;window.addEventListener("keydown",e=>{let k=e.key.toLowerCase();keys[k]=true;if(k==="e")interact();if(k==="escape")close()});window.addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
// joystick with pointer capture
const joy=$("joystick"),knob=$("joyKnob");let joyId=null;function joyMove(e){let r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,ox=e.clientX-cx,oy=e.clientY-cy,max=34,len=Math.hypot(ox,oy)||1;if(len>max){ox=ox/len*max;oy=oy/len*max}knob.style.transform=`translate(${ox}px,${oy}px)`;dx=ox/max;dy=oy/max}
joy.addEventListener("pointerdown",e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e)});joy.addEventListener("pointermove",e=>{if(e.pointerId===joyId)joyMove(e)});function joyEnd(){joyId=null;dx=dy=0;knob.style.transform="translate(0,0)"}["pointerup","pointercancel","lostpointercapture"].forEach(ev=>joy.addEventListener(ev,joyEnd));
// practical editor: draw object, selectable outline, layer visibility and mask application
const art=$("art"),ac=art.getContext("2d");function drawArt(){ac.clearRect(0,0,520,330);if(bgVisible){ac.fillStyle="#86a4bd";ac.fillRect(0,0,520,330);ac.fillStyle="#6b8da9";for(let x=0;x<520;x+=32)for(let y=0;y<330;y+=32){ac.fillRect(x,y,16,16)}}else{for(let x=0;x<520;x+=20)for(let y=0;y<330;y+=20){ac.fillStyle=((x+y)/20)%2?"#c6c6c6":"#eeeeee";ac.fillRect(x,y,20,20)}}
 // foreground object: stylized backpack
 ac.save();ac.translate(260,166);ac.fillStyle="#192e48";ac.beginPath();ac.roundRect(-62,-76,124,154,24);ac.fill();ac.fillStyle="#36b9c6";ac.beginPath();ac.roundRect(-45,-59,90,113,18);ac.fill();ac.fillStyle="#d9e8f0";ac.beginPath();ac.roundRect(-34,-37,68,56,10);ac.fill();ac.fillStyle="#eab45f";ac.beginPath();ac.arc(0,-5,13,0,Math.PI*2);ac.fill();ac.fillStyle="#1d344c";ac.fillRect(-18,58,36,13);ac.restore();
 if(selected){ac.save();ac.strokeStyle="#00eaff";ac.lineWidth=3;ac.setLineDash([8,5]);ac.beginPath();ac.ellipse(260,166,75,91,0,0,Math.PI*2);ac.stroke();ac.restore()}
}
function resetEditor(){step=0;tool="select";selected=false;bgVisible=true;maskApplied=false;$("selectTool").classList.add("selected");$("maskTool").classList.remove("selected");$("backgroundLayer").querySelector("b").textContent="●";$("editorStatus").textContent="Шаг 1/3 · Выдели объект на холсте."; $("canvasHelp").textContent="Нажми или проведи пальцем по объекту, чтобы выделить его.";$("editorAction").textContent="ПРИМЕНИТЬ МАСКУ";$("editorAction").disabled=true;$("editorFeedback").textContent="";drawArt()}
$("selectTool").onclick=()=>{tool="select";$("selectTool").classList.add("selected");$("maskTool").classList.remove("selected")};$("maskTool").onclick=()=>{tool="mask";$("maskTool").classList.add("selected");$("selectTool").classList.remove("selected")};
art.addEventListener("pointerdown",e=>{if(tool!=="select"||step!==0)return;let r=art.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*520,y=(e.clientY-r.top)/r.height*330;if(x>165&&x<355&&y>65&&y<275){selected=true;$("editorAction").disabled=false;$("editorFeedback").textContent="Объект выделен. Теперь выбери инструмент «Маска слоя».";drawArt()}});
$("objectLayer").onclick=()=>{toastLayer("Объект — основной слой")};$("backgroundLayer").onclick=()=>{bgVisible=!bgVisible;$("backgroundLayer").querySelector("b").textContent=bgVisible?"●":"○";drawArt()};
function toastLayer(t){$("editorFeedback").textContent=t}
$("editorAction").onclick=()=>{if(step===0&&selected){step=1;$("editorStatus").textContent="Шаг 2/3 · Выбери «Маска слоя»."; $("editorAction").textContent="СОЗДАТЬ МАСКУ";$("editorFeedback").textContent="Выделение готово. Маска позволит скрыть фон без удаления пикселей."}else if(step===1&&tool==="mask"){step=2;maskApplied=true;drawArt();$("editorStatus").textContent="Шаг 3/3 · Скрываем фоновый слой."; $("editorAction").textContent="СКРЫТЬ ФОН";$("editorFeedback").textContent="Маска создана. Теперь выключи видимость фонового слоя."}else if(step===2&&!bgVisible){step=3;missionDone=true;xp=100;gems=1;$("xp").textContent=xp;$("gems").textContent=gems;$("progress").textContent="14%";$("progressFill").style.width="14%";$("goal").textContent="Первая миссия выполнена";$("editorAction").disabled=true;$("editorAction").textContent="ГОТОВО";$("editorStatus").textContent="Миссия завершена!";$("editorFeedback").textContent="Отлично: выделение + маска + скрытый фон. Награда: 100 XP и кристалл."}else if(step===1){$("editorFeedback").textContent="Сначала выбери инструмент «Маска слоя»."}else if(step===2){$("editorFeedback").textContent="Нажми на слой «Фон», чтобы выключить его видимость."}};
$("resetEditor").onclick=resetEditor;function toastLayer(t){$("editorFeedback").textContent=t}resetEditor();loop();
})();