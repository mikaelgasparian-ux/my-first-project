(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const keys = new Set();
  const player = {x:480,y:390,r:13,speed:2.55,dir:0,walk:0};
  const stations = [
    {x:190,y:180,name:'Лаборатория объектов',sub:'Удаление фона',color:'#67e5bd',id:0},
    {x:390,y:120,name:'Зона визуальных эффектов',sub:'Размытие',color:'#75cbe9',id:1},
    {x:650,y:145,name:'Зал невидимых объектов',sub:'Слой-маска',color:'#b8a4ff',id:2},
    {x:790,y:330,name:'Башня слоёв',sub:'Порядок слоёв',color:'#e6c27a',id:3},
    {x:630,y:465,name:'Энергетическая лаборатория',sub:'Внешнее свечение',color:'#ff9bc2',id:4},
    {x:365,y:465,name:'Мастерская мокапов',sub:'Смарт-объекты',color:'#8ed5ff',id:5},
    {x:170,y:365,name:'Финальная студия',sub:'Режимы наложения',color:'#f0a86b',id:6}
  ];
  const npc={x:480,y:255};
  let xp=0, crystals=0, activeStation=null, last=0, toastTimer=0, soundOn=false, missionSolved=false;
  const $=id=>document.getElementById(id);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
  function glow(x,y,r,color){const g=ctx.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function drawFloor(){
    ctx.fillStyle='#172c2c';ctx.fillRect(0,0,W,H);
    for(let y=0;y<H;y+=48)for(let x=0;x<W;x+=48){ctx.fillStyle=((x/48+y/48)%2?'#1a3030':'#1b3231');ctx.fillRect(x+1,y+1,46,46);ctx.strokeStyle='#294340';ctx.strokeRect(x+1,y+1,46,46)}
    ctx.strokeStyle='#31534b';ctx.lineWidth=3;ctx.strokeRect(22,22,W-44,H-44);
    // luminous pathways
    ctx.strokeStyle='#527b6b55';ctx.lineWidth=22;ctx.beginPath();ctx.moveTo(480,275);ctx.lineTo(480,345);ctx.lineTo(190,345);ctx.lineTo(190,180);ctx.moveTo(480,345);ctx.lineTo(365,465);ctx.moveTo(480,345);ctx.lineTo(630,465);ctx.moveTo(480,275);ctx.lineTo(390,120);ctx.moveTo(480,275);ctx.lineTo(650,145);ctx.moveTo(480,345);ctx.lineTo(790,330);ctx.stroke();
    ctx.strokeStyle='#8de5bf25';ctx.lineWidth=2;ctx.stroke();
    // floor lights
    for(let x=55;x<W-40;x+=48){glow(x,48,17,'#70e8be14');ctx.fillStyle='#78d9b64d';ctx.fillRect(x,45,3,3)}
    // planted corners
    [[62,90],[875,80],[70,520],[875,520],[285,80],[710,520]].forEach(([x,y])=>plant(x,y));
  }
  function plant(x,y){glow(x,y+5,28,'#62d49a14');ctx.fillStyle='#244e40';ctx.beginPath();ctx.arc(x,y,13,0,7);ctx.fill();ctx.fillStyle='#39775a';ctx.beginPath();ctx.arc(x-5,y-5,8,0,7);ctx.arc(x+6,y-7,7,0,7);ctx.fill();ctx.fillStyle='#9bd7a4';ctx.fillRect(x-1,y-2,2,7)}
  function drawStation(s,t){
    const done=s.id===0&&missionSolved;
    const c=done?'#80f3bd':s.color;
    glow(s.x,s.y+5,done?55:39,c+'35');
    // machine pedestal
    rounded(s.x-31,s.y-21,62,47,9,'#0c1a20','#45605a');
    rounded(s.x-25,s.y-16,50,31,5,'#182c32',c+'88');
    rounded(s.x-19,s.y-11,38,21,3,'#0b171d');
    ctx.fillStyle=c;ctx.globalAlpha=.8;ctx.fillRect(s.x-14,s.y-6,28,2);ctx.fillRect(s.x-14,s.y,19,2);ctx.fillRect(s.x-14,s.y+6,23,2);ctx.globalAlpha=1;
    ctx.fillStyle=c;ctx.fillRect(s.x-3,s.y+29,6,3);
    // floating hologram icon
    const bob=Math.sin(t/450+s.id)*4;
    ctx.save();ctx.translate(s.x,s.y-42+bob);ctx.rotate(Math.sin(t/800+s.id)*.08);
    ctx.strokeStyle=c;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,12,0,Math.PI*2);ctx.stroke();ctx.fillStyle=c;ctx.font='bold 12px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(done?'✓':String(s.id+1),0,1);ctx.restore();
    ctx.fillStyle='#d5e7dc';ctx.font='10px Manrope';ctx.textAlign='center';ctx.fillText(s.sub,s.x,s.y+49);
    if(s.id!==0){ctx.fillStyle='#829a96';ctx.font='8px Manrope';ctx.fillText('СКОРО',s.x,s.y+62)}
  }
  function drawNpc(t){
    glow(npc.x,npc.y+8,40,'#6ce0bf38');
    ctx.fillStyle='#17232b';ctx.beginPath();ctx.ellipse(npc.x,npc.y+14,12,5,0,0,7);ctx.fill();
    ctx.fillStyle='#d8a77e';ctx.beginPath();ctx.arc(npc.x,npc.y-4,9,0,7);ctx.fill();
    ctx.fillStyle='#273d50';ctx.fillRect(npc.x-10,npc.y+4,20,19);
    ctx.fillStyle='#70e7c1';ctx.fillRect(npc.x-9,npc.y+6,18,3);
    ctx.fillStyle='#eaf4ee';ctx.beginPath();ctx.arc(npc.x+13,npc.y-25,10,0,7);ctx.fill();
    ctx.fillStyle='#17322d';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText('N',npc.x+13,npc.y-21);
    ctx.fillStyle='#c8e9da';ctx.font='9px Manrope';ctx.fillText('НАСТАВНИК',npc.x,npc.y+37);
  }
  function drawPlayer(t){
    const moving=keys.size>0;
    const bob=moving?Math.sin(t/65)*2:Math.sin(t/500)*1.2;
    ctx.save();ctx.translate(player.x,player.y+bob);
    ctx.fillStyle='#07101488';ctx.beginPath();ctx.ellipse(0,12,14,6,0,0,7);ctx.fill();
    // backpack
    rounded(-12,-5,9,16,3,'#bd8150','#e9b27b');
    // body
    rounded(-9,-7,18,22,5,'#e6e9df','#aabbb0');
    rounded(-7,-3,14,10,3,'#284d55');
    // head and hair
    ctx.fillStyle='#d99f79';ctx.beginPath();ctx.arc(0,-14,9,0,7);ctx.fill();
    ctx.fillStyle='#4b342d';ctx.beginPath();ctx.arc(0,-18,9,Math.PI,Math.PI*2);ctx.lineTo(8,-14);ctx.lineTo(4,-17);ctx.lineTo(-8,-14);ctx.fill();
    ctx.fillStyle='#182a2b';ctx.fillRect(player.dir===1?2:-5,-14,2,2);
    // shoes
    ctx.fillStyle='#79e0bd';ctx.fillRect(-8,13,7,4);ctx.fillRect(2,13,7,4);
    if(moving){ctx.fillStyle='#d7fff0';ctx.globalAlpha=.45;ctx.fillRect(-14,3,3,5);ctx.fillRect(11,3,3,5)}
    ctx.restore();
  }
  function draw(t){
    ctx.clearRect(0,0,W,H);drawFloor();
    stations.forEach(s=>drawStation(s,t));drawNpc(t);drawPlayer(t);
    // ambient particles
    for(let i=0;i<18;i++){let x=(i*173+Math.sin(t/900+i)*20)%W,y=(i*97+Math.cos(t/1100+i)*16)%H;ctx.fillStyle='#b7f9d5';ctx.globalAlpha=.16+Math.sin(t/400+i)*.08;ctx.fillRect(x,y,2,2)}ctx.globalAlpha=1;
  }
  function nearest(){
    let best=null,dist=Infinity;
    [...stations.filter(s=>s.id===0),{...npc,name:'Наставник',kind:'npc'}].forEach(o=>{let d=Math.hypot(player.x-o.x,player.y-o.y);if(d<dist){dist=d;best=o}});
    return dist<62?best:null;
  }
  function showToast(msg){const el=$('toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2200)}
  function openDialog(title,text,tag='НАСТАВНИК'){ $('dialogTitle').textContent=title;$('dialogText').textContent=text;$('dialogTag').textContent=tag;$('dialog').classList.remove('hidden');}
  function interact(){
    const obj=nearest();if(!obj){showToast('Подойди ближе к объекту');return}
    if(obj.kind==='npc'){openDialog('Добро пожаловать, дизайнер!','Я Нова, наставник академии. Центральное дизайн-ядро повреждено. Подойди к терминалу «Удаление фона» слева, чтобы начать первое испытание. Исследуй лабораторию и возвращайся ко мне за новыми заданиями.');return}
    if(obj.id===0){if(missionSolved){openDialog('Модуль восстановлен','Отличная работа! Ты научился определять, что значит корректно отделить объект от фона. Остальные лаборатории пока закрыты: сначала добавим следующие практические испытания.','МОДУЛЬ 01 • ВЫПОЛНЕН')}else{$('mission').classList.remove('hidden');$('missionFeedback').textContent='';$('missionContinue').disabled=true;$('missionContinue').textContent='ПРОВЕРИТЬ ОТВЕТ';document.querySelectorAll('.option').forEach(b=>b.classList.remove('selected'));}}
  }
  function updateModules(){
    $('xp').textContent=xp+' XP';$('crystals').textContent=crystals+' / 7';$('progressText').textContent=missionSolved?'14%':'0%';$('progressBar').style.width=missionSolved?'14%':'0%';
    const first=document.querySelector('.module');if(missionSolved){first.classList.remove('active');first.classList.add('done');first.querySelector('.module-state').textContent='✓'}
  }
  function loop(t){const dt=Math.min(32,t-last||16);last=t;
    let dx=0,dy=0;if(keys.has('ArrowUp')||keys.has('w'))dy--;if(keys.has('ArrowDown')||keys.has('s'))dy++;if(keys.has('ArrowLeft')||keys.has('a'))dx--;if(keys.has('ArrowRight')||keys.has('d'))dx++;
    if(dx||dy){const len=Math.hypot(dx,dy);player.x+=dx/len*player.speed*dt/16;player.y+=dy/len*player.speed*dt/16;player.walk++;player.dir=dx<0?-1:dx>0?1:player.dir}
    player.x=clamp(player.x,42,W-42);player.y=clamp(player.y,75,H-42);
    const n=nearest();$('interactHint').classList.toggle('visible',!!n);
    draw(t);requestAnimationFrame(loop);
  }
  window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys.add(k);if((k==='e'||k===' ')&&!e.repeat&&!$('dialog').classList.contains('hidden')===false&&!$('mission').classList.contains('hidden')===false)interact();});
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener('blur',()=>keys.clear());
  document.querySelectorAll('[data-dir]').forEach(btn=>{const d=btn.dataset.dir;const map={up:'w',down:'s',left:'a',right:'d'};btn.addEventListener('pointerdown',e=>{e.preventDefault();keys.add(map[d]);btn.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>keys.delete(map[d])))});
  $('mobileAction').addEventListener('click',interact);
  $('closeDialog').addEventListener('click',()=>$('dialog').classList.add('hidden'));
  $('dialogPrimary').addEventListener('click',()=>$('dialog').classList.add('hidden'));
  $('closeMission').addEventListener('click',()=>$('mission').classList.add('hidden'));
  let selected=null;
  document.querySelectorAll('.option').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.option').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');selected=btn.dataset.answer;$('missionContinue').disabled=false;$('missionContinue').textContent='ПРОВЕРИТЬ ОТВЕТ';$('missionFeedback').textContent=''}));
  $('missionContinue').addEventListener('click',()=>{
    if(!selected)return;
    if(selected==='correct'){
      if(!missionSolved){missionSolved=true;xp+=100;crystals=1;updateModules()}
      $('missionFeedback').textContent='Верно! Объект отделён от фона и готов к размещению на другой сцене.';
      $('missionContinue').textContent='ЗАВЕРШИТЬ МИССИЮ';$('missionContinue').onclick=()=>{$('mission').classList.add('hidden');showToast('Модуль 01 восстановлен • +100 XP');};
    }else{$('missionFeedback').textContent='Не совсем. Подумай, какое действие позволяет сохранить объект отдельно от фона.';$('missionContinue').textContent='ПОПРОБОВАТЬ ЕЩЁ';$('missionContinue').onclick=()=>{$('missionFeedback').textContent='';$('missionContinue').textContent='ПРОВЕРИТЬ ОТВЕТ';$('missionContinue').onclick=null;selected=null;document.querySelectorAll('.option').forEach(b=>b.classList.remove('selected'));$('missionContinue').disabled=true;};}
  });
  $('soundBtn').addEventListener('click',()=>{soundOn=!soundOn;$('soundBtn').textContent=soundOn?'♫':'♪';showToast(soundOn?'Звуковые эффекты включены в следующем обновлении':'Звук выключен')});
  updateModules();requestAnimationFrame(loop);
})();