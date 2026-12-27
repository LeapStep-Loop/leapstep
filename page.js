const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const surface=$('#surface'), ctx=surface.getContext('2d');
const layer=document.createElement('canvas');
layer.width=surface.width;layer.height=surface.height;
const pen=layer.getContext('2d');pen.scale(2,2);terrain(pen);
let task;
function play(animate){
  cancelAnimationFrame(task);
  const start=performance.now();
  function frame(now){
    const t=animate?clamp((now-start)/2300):1;
    ctx.clearRect(0,0,surface.width,surface.height);
    ctx.drawImage(layer,0,0);ctx.save();ctx.scale(2,2);
    trajectory(ctx,.06+.94*ease(t),t*2.5);ctx.restore();
    if(t<1)task=requestAnimationFrame(frame)
  }
  task=requestAnimationFrame(frame)
}
play(!reduced.matches);
$('#replay').onclick=()=>play(true);
function choose(key,fn){
  const buttons=document.querySelectorAll('[data-'+key+']');
  buttons.forEach(btn=>btn.onclick=()=>{
    buttons.forEach(el=>el.setAttribute('aria-pressed',el===btn));
    fn(Number(btn.dataset[key]))
  });
}
let moving;
function illustrate(step,animate=true){
  cancelAnimationFrame(moving);
  const c=$('#arrows').getContext('2d'),start=performance.now();
  function frame(now){
    const t=reduced.matches||!animate?1:clamp((now-start)/900);
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,600,380);
    function text(s,x,y,color=ink){c.fillStyle=color;c.font='600 23px DM, sans-serif';c.fillText(s,x,y)}
    function arrow(a,b,color,v){
      if(v<.04)return;
      const x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v,d=Math.atan2(y-a[1],x-a[0]);
      const tip=angle=>[x-14*Math.cos(angle),y-14*Math.sin(angle)];
      line(c,[a,[x,y]],color,5);line(c,[tip(d+.5),[x,y],tip(d-.5)],color,5)
    }
    const a=[68,285],b=[258,285],h=[330,139],g=[445,170],end=[510,68];
    line(c,[b,[548,285]],'#839bd5',2,1,[7,7]);
    line(c,[b,end],'#7787ac',2,1,[6,8]);
    dot(c,end,14,'#ffffff',ink,2);dot(c,end,6,ink);
    text('Pass 32',400,58);text('Input',46,330);text('Output',223,330);
    arrow(a,b,blue,step?1:ease(t));dot(c,a,7,ink);text('rₖ',145,263,blue);
    if(step===0){arrow(b,[508,285],blue,ease((t-.32)*1.5));text('Scalar step',370,263,blue)}
    if(step>0){
      arrow(b,h,orange,step===2?1:ease(t));text('Cₖ rₖ',218,191,'#c84410');
      text('hₖ',305,119);
    }
    if(step===2){
      arrow(h,g,blue,ease(t*1.5));arrow(g,[478,108],orange,ease((t-.43)*1.7));
      text('Next pass',374,213,blue)
    }
    if(t<1)moving=requestAnimationFrame(frame)
  }
  moving=requestAnimationFrame(frame)
}
choose('step',illustrate);
document.fonts.ready.then(()=>illustrate(1,false));
choose('measure',repeated=>{
  const data=repeated?['40.09','47.17','31.97']:['1.000','0.892','0.854'];
  $('#measure').textContent=repeated?'Layers per token ↓':'Distance to pass 32, relative to a plain pass ↓';
  $('#measureNote').textContent=repeated?'Huginn · 400 GSM8K development problems · Rank-256 maps applied on passes 2–14 without refinement.':'Huginn · 4,766 positions · Relative distance averaged over passes 2, 3, 6 and 10.';
  document.querySelectorAll('.bar').forEach((row,i)=>{
    row.querySelector('i').style.width=(+data[i]/(repeated?50:1)*100)+'%';
    row.querySelector('strong').textContent=data[i]
  })
});
// Huginn main table. Each row gives depth, batch 1 and 16 speedups,
// then pooled, GSM8K, SVAMP, MultiArith and ASDiv accuracies.
const native=[47.49,1,1,55.83,35.48,54.30,80,62.25];
const panels=[
  [native,[40.48,1.18,1.40,56.03,33.21,55.30,80.67,63.46],
   [36.95,1.22,1.49,56.36,35.56,54.80,80,63.22],
   [36.42,1.24,1.43,56.16,34.72,53.90,79.17,63.92],
   [33.55,1.45,1.82,56.54,35.63,53.40,81.50,63.83]],
  [native,[32.23,1.40,1.68,53.86,32.22,52.60,76,61.51],
   [31.14,1.37,1.66,53.17,30.78,52,76.33,60.95],
   [32.37,1.40,1.55,54.35,32.98,53.40,77.17,61.51],
   [31.37,1.51,1.95,56.01,34.34,53.30,80,63.83]]
];
let panel=1;
function scores(){
  const task=$('#benchmark').selectedIndex;
  const methods=['Native','FlyingStart','FlyingStart + TAPS','FlyingStart + Broyden','LeapStep'];
  $('#scores').innerHTML=panels[panel].map((data,i)=>'<tr><th scope="row">'+methods[i]+'</th>'+
    [0,1,2,3+task].map(j=>'<td>'+data[j].toFixed(2)+(j===0?'':j<3?'×':'%')+'</td>').join('')+'</tr>').join('');
  $('#metric').textContent=(task?$('#benchmark').value:'Pooled accuracy')+' ↑';
  $('#tableNote').textContent=(panel?'Native is the reference. The other four methods run at roughly 32 layers per token.':'Baselines use the standard threshold. LeapStep uses a stricter exit threshold.')+' Batch columns show end-to-end speedup over native decoding.';
}
choose('panel',value=>{panel=value;scores()});
$('#benchmark').onchange=scores;scores();
const video=$('video');
function watch(t){
  video.currentTime=t;
  video.play().catch(()=>{video.controls=true});
}
$('#watch').onclick=()=>watch(0);
document.querySelectorAll('[data-time]').forEach(btn=>btn.onclick=()=>watch(+btn.dataset.time));
