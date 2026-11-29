(() => {
 const canvas=document.getElementById('snow'),ctx=canvas.getContext('2d');let flakes=[];let w,h,dpr;
 function resize(){dpr=Math.min(window.devicePixelRatio||1,2);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);flakes=Array.from({length:Math.max(70,Math.min(180,Math.floor(w/6)))} ,()=>flake(true));}
 function flake(initial=false){return{x:Math.random()*w,y:initial?Math.random()*h:-10,r:Math.random()*2.5+.6,s:Math.random()*1.1+.4,drift:(Math.random()-.5)*.8,alpha:Math.random()*.7+.25}}
 function draw(){ctx.clearRect(0,0,w,h);for(let i=0;i<flakes.length;i++){let f=flakes[i];f.y+=f.s;f.x+=f.drift+Math.sin(f.y*.008)*.35;if(f.y>h+5||f.x<-10||f.x>w+10)flakes[i]=flake();ctx.beginPath();ctx.fillStyle=`rgba(255,255,255,${f.alpha})`;ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()}requestAnimationFrame(draw)}
 resize();window.addEventListener('resize',resize);draw();
 const btn=document.getElementById('start'),toast=document.getElementById('toast');let timer;
 btn.addEventListener('click',()=>{toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),3500);btn.animate([{transform:'scale(1)'},{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:260});});
})();
