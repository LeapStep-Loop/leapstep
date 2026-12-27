const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
const white='#f8faff',soft='#a8baff',light='#d7e2ff',coral='#ff8052';
const mesh=document.createElement('canvas');mesh.width=1400;mesh.height=1100;
let m=mesh.getContext('2d');m.scale(2,2);terrain(m);
function label(s,x,y,size=44,color=ink,w=560,align='left',mono=false){
  c.font=w+' '+size+'px '+(mono?'monospace':'DM');
  c.textAlign=align;c.fillStyle=color;c.fillText(s,x,y)
}
function small(s,x,y,color=slate,align='left'){label(s,x,y,28,color,500,align,true)}
function box(x,y,w,h,color,r=12){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function fade(f,fn){
  if(f<=0)return;
  c.save();c.globalAlpha*=clamp(f);c.translate(0,20*(1-clamp(f)));fn();c.restore()
}
function arrow(a,b,color,t=1,w=8){
  const [x,y]=a,[X,Y]=b,p=[x+t*(X-x),y+t*(Y-y)],d=Math.atan2(Y-y,X-x);
  if(t<.03)return;
  line(c,[a,p],color,w);
  const tip=(ang)=>[p[0]-Math.cos(ang)*w*2.45,p[1]-Math.sin(ang)*w*2.45];
  line(c,[tip(d-.52),p,tip(d+.52)],color,w);
}
function plot(x,y,s,t,p){
  c.save();c.translate(x,y);c.scale(s,s);c.drawImage(mesh,0,0,700,550);
  trajectory(c,t,p);c.restore()
}
function draw([i,t,D,cues]){
  const at=(start,d=.7)=>ease((t-start)/d),after=(n,d=.7)=>at(cues[n],d);
  const night=i===4||i===7, bg=night?ink:white, fg=night?white:ink, muted=night?soft:slate;
  const A=night?soft:blue,B=night?coral:orange;
  box(0,0,1920,1080,bg,0);
  if(i===0||i===8){
    plot(820-22*at(0,6),115,1.55,i===0?.21+.79*at(0,7):at(-1,4),t);
    fade(at(-.2),()=>{
      small(i?'github.com/LeapStep-Loop/leapstep':'LOOPED TRANSFORMERS',115,218,blue);
      label('LeapStep',106,438,161,ink,780);
      label(i?'Steer, then measure again.':'Learning to Reduce',116,536,51);
      if(!i){label('Recurrent Computation',116,598,51);label('in Looped Transformers',116,660,51)}
      label('Xuanqi Zhang   ·   Yushu Li   ·   Xiaoxiao Li',116,768,35,ink,620);
      label('University of British Columbia   /   Vector Institute',116,823,32,slate,460)
    });
    small('SCHEMATIC',1770,900,slate,'right');
  }else{
    const names=['','The residual','Geometry','One correction','Repeated use','Calibration','Decoding','Results'];
    const heads=['','How much can one pass predict?','A longer step stays on the same line.','Two ways to predict the same target.','The same exit rule gives opposite results.','Learn from the frozen model.','Steer the next pass.','A third fewer layers per token.'];
    small('LEAPSTEP    /    0'+i+'    '+names[i].toUpperCase(),120,104,A);
    line(c,[[120,142],[1800,142]],night?'#344767':mist,2);
    fade(at(-.06,.55),()=>label(heads[i],116,255,76,fg,680));
    if(i===1){
      const p=[[158,700],[420,577],[541,410],[790,484],[871,674]];
      line(c,p,mist,5);
      for(let j=0;j<4;j++){
        arrow(p[j],p[j+1],j?ink:A,at(.3+j*.87,.82));
        dot(c,p[j+1],12*at(.92+j*.87,.4),j?ink:A)
      }
      dot(c,p[0],12,ink);label('r₁',242,588,55,A);
      label('Residual = output − input',143,790,42,ink);
      fade(after(1),()=>{
        small('NEXT UPDATE    /    CENTERED R²',1060,344);
        const rows=[['LoopUS 1.7B',.83],['LoopUS 4B',.66],['Huginn¹',.64],['OLMo',.48],['Llama',.44],['TinyLlama',.36],['Ouro 2.6B',.25],['Ouro 1.4B',.23]];
        rows.forEach(([name,v],j)=>{
          let y=390+58*j;label(name,1060,y+12,30);
          box(1290,y-12,430,23,mist);box(1290,y-12,430*v*after(1,2+j*.45),23,j===0||j===7?B:A);
          label(Math.round(100*v)+'%',1800,y+12,30,ink,650,'right')
        });label('¹ Learned start',1060,847,27,slate)
      });
    }
    if(i===2){
      const a=[160,785],b=[525,785],d=[667,360],h=[667,785];
      line(c,sample(80,u=>[525+142*u+120*Math.sin(Math.PI*u),785-425*u]),'#aebdeb',5,at(.1,2),[10,12]);
      dot(c,d,15,ink);label('Pass 32',704,366,37);arrow(a,b,A,at(.1,1));dot(c,a,10,A);
      label('Pass 2',500,833,36,A);line(c,[b,[980,785]],A,5,after(1,2),[13,11]);dot(c,b,10,A);
      arrow(b,d,B,after(2,1.35));line(c,[d,h],ink,4,after(2,2.2),[9,11]);
      fade(at(cues[2]+.8),()=>{
        line(c,[[667,749],[703,749],[703,785]],ink,3);
        label('90%',1110,580,202,B,720);
        label('of squared displacement',1120,676,44);
        label('is perpendicular to r₂',1120,735,44);
        small('HUGINN    /    PASSES 2–32',1120,816)
      })
    }
    if(i===3||i===4){
      const repeated=i===4;
      small(repeated?'LAYERS PER TOKEN    /    HUGINN    /    400 GSM8K DEV PROBLEMS':'DISTANCE TO PASS 32    /    RELATIVE TO A PLAIN PASS',124,372,muted);
      const vals=repeated?['40.09','47.17','31.97']:['1.000','0.892','0.854'];
      const ref=repeated?40.09:1,scale=repeated?20:960;
      const start=565,base=start+ref*scale;
      line(c,[[base,423],[base,819]],muted,2,1,[6,11]);
      vals.forEach((v,j)=>{
        const y=480+142*j,color=[night?'#7d90b2':'#99a9c5',A,B][j];
        const a=j===0?1:repeated?after(j,1.4):at(cues[2]+(j-1)*.45,1.4);
        const end=start+scale*(ref+(+v-ref)*a);
        fade(repeated?1:j===0?at(.15):at(cues[1]+(j-1)*2.8),()=>{
          label(['Warm start only','State map','Residual map'][j],125,y+14,43,fg);
          box(start,y-28,end-start,56,color,7);
          if(a>.99)label(v,end+30,y+16,46,fg,710);
          if(repeated&&j)fade((a-.97)*32,()=>label(j===1?'+7.08':'−8.12',1800,y+16,46,color,650,'right'))
        })
      });
      small(repeated?'CHANGE RELATIVE TO WARM START ONLY':'RANK 256    /    4,766 POSITIONS',125,840,muted)
    }
    if(i===5){
      const r=after(1,7),round=Math.min(2,Math.floor(Math.max(0,t-cues[1])/2.5)+1);
      for(let j=0;j<6;j++){
        const y=435+67*j;
        let pts=[[150,y],[324,y+27*Math.sin(j)],[487,y-29+21*Math.cos(j*2)],[667,y-40+28*Math.sin(j*3)]];
        line(c,pts,mist,5);arrow(pts[0],pts[1],A,at(.1+j*.22,.8),5);
        arrow(pts[1],pts[3],B,at(1+j*.27,1),5);
        dot(c,pts[3],8,ink);
        if(r>0)line(c,[pts[0],pts[1],[462,y-10-38*r],pts[3]],A,3,r,[8,8]);
      }
      small('RESIDUAL  /  REMAINING MOTION',133,832);
      arrow([734,608],[864,608],ink,at(2.5));
      fade(at(2.9),()=>{
        for(let y=0;y<9;y++)for(let x=0;x<9;x++){
          const a=Math.sin(y*9+x*5+3*r);
          c.globalAlpha=.35+.63*Math.abs(a);box(928+x*35,452+y*35,30,30,a>0?A:B,3)
        } c.globalAlpha=1;
        small('RIDGE REGRESSION',1086,832,slate,'center')
      });
      fade(after(1),()=>{
        arrow([1309,608],[1420,608],ink,1);
        label(round+' / 2',1610,596,110,A,720,'center');
        label('Refinement',1610,664,41,ink,620,'center');
        label('rounds',1610,719,41,ink,620,'center')
      });
      fade(after(2),()=>label('No answer labels or backpropagation',1790,373,37,ink,550,'right'))
    }
    if(i===6){
      const pts=[[164,746],[492,746],[571,517],[817,566],[885,421],[1055,450],[1099,381],[1193,394],[1210,364],[1257,367],[1261,360]];
      const times=[.15,1.8,4.25,5.49,6.5,7.42,8.28,9,9.6,10.22];
      times.forEach((s,j)=>{
        const a=at(s,j<2?1.5:1);
        arrow(pts[j],pts[j+1],j%2?B:A,a,Math.max(3,10-.78*j));
        dot(c,pts[j],Math.max(4,10-j*.8)*a,ink);
      });
      label('rₖ',290,818,51,A);fade(at(2),()=>label('Cₖ rₖ',367,623,48,B));
      fade(at(2.9),()=>label('hₖ = fₖ + Cₖ rₖ',1301,614,65,ink,680));
      fade(after(2),()=>label('rₖ = 0   →   Cₖ rₖ = 0',1303,721,46,B));
      small('SCHEMATIC    /    HUGINN CORRECTS PASSES 2–14',135,843)
    }
    if(i===7){
      small('HUGINN    /    5,078 MATH PROBLEMS    /    UPDATED WARM START',125,365,muted);
      ['Native','LeapStep'].forEach((name,j)=>{
        const y=464+139*j,v=j?47.49-16.12*at(2.4,4.8):47.49;
        label(name,125,y+15,46,fg);
        box(416,y-33,v*16.5,66,j?B:A,8);if(!j || t>6.85)label(j?'31.37':'47.49',445+v*16.5,y+17,48,fg,690);
        fade(after(1),()=>label(j?'56.01%':'55.83%',1690,y+16,54,fg,700,'right'))
      });
      small('LAYERS / TOKEN',415,706,muted);fade(after(1),()=>small('ACCURACY',1690,706,muted,'right'));
      fade(at(6.85),()=>label('−33.9% depth',125,810,58,B,670));
      fade(after(2),()=>label('A100      1.51× at batch 1     /     1.95× at batch 16',1792,810,42,fg,580,'right'))
    }
  }
  if(i>0&&i<8)box(0,1072,1920*t/D,8,B,0);
  if(t>D-.29&&i!==8)box(0,0,1920,1080,'rgba(248,250,255,'+clamp((t-D+.29)/.29)+')',0);
}
