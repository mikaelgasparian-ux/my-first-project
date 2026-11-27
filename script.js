(() => {
  const $ = id => document.getElementById(id);
  const canvas = $("game"), ctx = canvas.getContext("2d");
  const WORLD = {w:1800,h:1200}, view = {x:0,y:0};
  const player = {x:470,y:380,w:24,h:30,speed:2.7,dir:1,step:0};
  const keys = {};
  let xp=0,gems=0,missionDone=false,near=null,dialogOpen=false,missionOpen=false;
  const walls = [
    {x:0,y:0,w:1800,h:90},{x:0,y:0,w:90,h:1200},{x:1710,y:0,w:90,h:1200},{x:0,y:1110,w:1800,h:90},
    {x:300,y:210,w:8,h:560},{x:300,y:210,w:460,h:8},{x:760,y:210,w:8,h:560},{x:300,y:770,w:468,h:8},
    {x:1010,y:210,w:8,h:560},{x:1010,y:210,w:470,h:8},{x:1480,y:210,w:8,h:560},{x:1010,y:770,w:478,h:8},
    {x:760,y:480,w:250,h:8},{x:760,y:480,w:8,h:290}
  ];
  const stations = [
    {id:"nova",x:520,y:430,name:"Нова",type:"npc"},
    {id:"terminal",x:1190,y:430,name:"Терминал Photoshop",type:"terminal"},
    {id:"door",x:885,y:760,name:"Дверь в лабораторию",type:"door"}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function drawRoom(x,y,w,h,label,sub){
    rect(x,y,w,h,"#1b2a20");rect(x+5,y+5,w-10,h-10,"#213328");
    ctx.strokeStyle="#344b38";ctx.lineWidth=2;ctx.strokeRect(x+5,y+5,w-10,h-10);
    ctx.fillStyle="#a5bb9e";ctx.font="bold 13px Manrope";ctx.fillText(label,x+22,y+34);
    ctx.fillStyle="#718878";ctx.font="10px Manrope";ctx.fillText(sub,x+22,y+52);
  }
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();ctx.translate(-view.x,-view.y);
    rect(0,0,WORLD.w,WORLD.h,"#152219");
    // floor tiles
    for(let y=90;y<1110;y+=48)for(let x=90;x<1710;x+=48){
      rect(x,y,46,46,((x/48+y/48)%2<1)?"#1b2a20":"#1d2d22");
      ctx.strokeStyle="#26392b";ctx.strokeRect(x,y,46,46);
    }
    drawRoom(300,210,460,560,"ЛАБОРАТОРИЯ ОБЪЕКТОВ","Модуль 01 · Чистый контур");
    drawRoom(1010,210,470,560,"СТУДИЯ ЭФФЕКТОВ","Модули 02–04 · Заблокировано");
    // hallway decorations
    rect(90,90,1620,120,"#24382a");rect(90,90,1620,4,"#415a43");
    ctx.fillStyle="#c3d6b7";ctx.font="bold 19px Manrope";ctx.fillText("KIBER ONE  /  DIGITAL ACADEMY",125,155);
    ctx.fillStyle="#809985";ctx.font="10px Manrope";ctx.fillText("LEARN · CREATE · EXPLORE",126,176);
    // plants and furniture
    for(const [x,y] of [[145,290],[1600,300],[145,900],[1600,900],[820,160],[960,160]]){
      rect(x,y,28,28,"#314b34");rect(x+6,y+6,16,16,"#78965c");rect(x+10,y+10,8,8,"#a8c97b");
    }
    // desks
    for(const [x,y] of [[390,330],[620,330],[390,620],[620,620],[1100,340],[1370,340],[1100,630],[1370,630]]){
      rect(x,y,92,42,"#344337");rect(x+5,y+5,82,30,"#536b50");rect(x+27,y+11,38,17,"#17271e");rect(x+38,y+15,16,8,"#8cb56c");
    }
    // zone signs
    ctx.fillStyle="#9fbd8e";ctx.font="bold 10px Manrope";ctx.fillText("01  /  OBJECT LAB",326,245);
    ctx.fillStyle="#687e6d";ctx.fillText("02  /  EFFECTS LAB  ·  LOCKED",1036,245);
    // walls
    walls.forEach(w=>{rect(w.x,w.y,w.w,w.h,"#52644f");rect(w.x,w.y,w.w,3,"#809276")});
    // doors
    rect(760,470,12,65,"#a5c77c");rect(1002,470,12,65,"#a5c77c");
    // stations
    stations.forEach(s=>{
      if(s.id==="nova"){rect(s.x-13,s.y-15,26,30,"#d4a47a");rect(s.x-9,s.y-23,18,12,"#5b3e31");rect(s.x-8,s.y-3,16,18,"#6d9d65");}
      else if(s.id==="terminal"){rect(s.x-25,s.y-20,50,35,"#344e3a");rect(s.x-20,s.y-15,40,25,"#7ab66b");rect(s.x-5,s.y+15,10,9,"#879985");}
      else {rect(s.x-14,s.y-34,28,68,"#657b59");rect(s.x-9,s.y-29,18,58,"#26392b");}
      if(Math.hypot(player.x-s.x,player.y-s.y)<75){ctx.fillStyle="#d8f3c4";ctx.font="bold 11px Manrope";ctx.textAlign="center";ctx.fillText("E",s.x,s.y-38);ctx.textAlign="left";}
    });
    // player shadow and sprite
    ctx.fillStyle="#080e09aa";ctx.beginPath();ctx.ellipse(player.x,player.y+13,15,6,0,0,Math.PI*2);ctx.fill();
    rect(player.x-9,player.y-15,18,23,"#6d9bce");
    rect(player.x-8,player.y-27,16,15,"#d8ad88");
    rect(player.x-9,player.y-29,18,7,"#344c3a");
    rect(player.x-7,player.y+5+(Math.sin(player.step)*2),6,9,"#d8e1d6");
    rect(player.x+1,player.y+5-(Math.sin(player.step)*2),6,9,"#d8e1d6");
    ctx.restore();
  }
  function collides(x,y){
    const r={x:x-9,y:y-12,w:18,h:25};
    return walls.some(w=>r.x<w.x+w.w&&r.x+r.w>w.x&&r.y<w.y+w.h&&r.y+r.h>w.y);
  }
  function move(){
    if(dialogOpen||missionOpen)return;
    let dx=0,dy=0;
    if(keys.ArrowLeft||keys.a)dx--;if(keys.ArrowRight||keys.d)dx++;
    if(keys.ArrowUp||keys.w)dy--;if(keys.ArrowDown||keys.s)dy++;
    if(dx&&dy){dx*=.707;dy*=.707}
    const nx=player.x+dx*player.speed,ny=player.y+dy*player.speed;
    if(!collides(nx,player.y))player.x=nx;if(!collides(player.x,ny))player.y=ny;
    if(dx||dy){player.step+=.22;if(dx)player.dir=Math.sign(dx)}
    view.x=clamp(player.x-canvas.width/2,0,WORLD.w-canvas.width);
    view.y=clamp(player.y-canvas.height/2,0,WORLD.h-canvas.height);
    near=stations.find(s=>Math.hypot(player.x-s.x,player.y-s.y)<58)||null;
    $("locationName").textContent=player.x<780?"Лабораторное крыло":"Центральная академия";
  }
  function loop(){move();draw();requestAnimationFrame(loop)}
  function showDialog(title,text){$("dialogTitle").textContent=title;$("dialogText").textContent=text;$("dialog").classList.remove("hidden");dialogOpen=true}
  function interact(){
    if(!near){toast("Подойди ближе к персонажу или терминалу");return}
    if(near.id==="nova"){
      showDialog("Нова","Добро пожаловать в академию! Здесь ты будешь не просто отвечать на вопросы, а работать с инструментами цифрового художника. Начнём с лаборатории объектов. Подойди к терминалу Photoshop и выполни первую практическую миссию.");
    } else if(near.id==="terminal"){
      if(missionDone){showDialog("Терминал Photoshop","Миссия уже выполнена. Отличная работа! Следующая лаборатория откроется в будущей версии академии.");return}
      $("mission").classList.remove("hidden");missionOpen=true;resetMission();
    } else showDialog("Лаборатория объектов", "Дверь пока закрыта. Сначала выполни практическую миссию на терминале Photoshop.");
  }
  $("dialogClose").onclick=()=>{$("dialog").classList.add("hidden");dialogOpen=false};
  $("missionClose").onclick=()=>{$("mission").classList.add("hidden");missionOpen=false};
  $("mission").addEventListener("click",e=>{if(e.target.id==="mission"){$("mission").classList.add("hidden");missionOpen=false}});
  function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1800)}
  let step=0,selected=false,tool="select";
  function resetMission(){
    step=0;selected=false;tool="select";
    $("sampleObject").classList.remove("removed");$("selectionRing").classList.add("hidden");$("bgLayer").classList.remove("hidden-bg");
    $("toolSelect").classList.add("active");$("toolRemove").classList.remove("active");
    $("taskInstruction").textContent="Шаг 1 из 2. Выбери инструмент выделения и щёлкни по объекту.";
    $("missionAction").textContent="ВЫПОЛНИТЬ ШАГ";$("missionAction").disabled=true;$("missionFeedback").textContent="";
  }
  $("toolSelect").onclick=()=>{tool="select";$("toolSelect").classList.add("active");$("toolRemove").classList.remove("active");toast("Инструмент выделения выбран")};
  $("toolRemove").onclick=()=>{tool="remove";$("toolRemove").classList.add("active");$("toolSelect").classList.remove("active");toast("Инструмент удаления фона выбран")};
  $("fakeCanvas").onclick=()=>{
    if(step!==0||tool!=="select")return;
    selected=true;$("selectionRing").classList.remove("hidden");$("missionAction").disabled=false;
    $("missionFeedback").textContent="Объект выделен. Теперь можно отделить его от фона.";
  };
  $("missionAction").onclick=()=>{
    if(step===0&&selected){
      step=1;$("taskInstruction").textContent="Шаг 2 из 2. Выбери инструмент «Удалить фон», затем нажми «Выполнить шаг».";
      $("missionAction").disabled=false;$("missionFeedback").textContent="Выделение готово. Остался один шаг.";
    }else if(step===1&&tool==="remove"){
      $("sampleObject").classList.remove("removed");$("bgLayer").classList.add("hidden-bg");$("selectionRing").classList.add("hidden");
      // Checkerboard now represents transparency; remove the flat background layer from the composition.
      step=2;$("missionAction").disabled=true;$("missionAction").textContent="МИССИЯ ВЫПОЛНЕНА";
      $("taskInstruction").textContent="Готово! Объект отделён от фонового слоя и может быть размещён на другом изображении.";
      $("missionFeedback").textContent="Верно. Ты сохранил объект, убрав фоновый слой.";
      if(!missionDone){missionDone=true;xp+=100;gems+=1;$("xp").textContent=xp;$("gems").textContent=gems;$("progressText").textContent="14%";$("progressBar").style.width="14%";toast("+100 XP · Получен кристалл");}
    }else if(step===1){$("missionFeedback").textContent="Сначала выбери инструмент «Удалить фон»."; }
  };
  $("missionReset").onclick=resetMission;
  window.addEventListener("keydown",e=>{
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(k))e.preventDefault();
    keys[k]=true;
    if((k==="e"||k===" ")&&!e.repeat&&$("dialog").classList.contains("hidden")&&$("mission").classList.contains("hidden"))interact();
    if(k==="Escape"){if(missionOpen){$("mission").classList.add("hidden");missionOpen=false}if(dialogOpen){$("dialog").classList.add("hidden");dialogOpen=false}}
  });
  window.addEventListener("keyup",e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false});
  document.querySelectorAll("[data-dir]").forEach(btn=>{
    const map={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"},key=map[btn.dataset.dir];
    btn.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true;btn.setPointerCapture(e.pointerId)});
    ["pointerup","pointercancel","lostpointercapture"].forEach(ev=>btn.addEventListener(ev,()=>keys[key]=false));
  });
  $("interactMobile").onclick=()=>{if($("dialog").classList.contains("hidden")&&$("mission").classList.contains("hidden"))interact()};
  loop();
})();