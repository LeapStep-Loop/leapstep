// Illustrative hidden-state surface. All paths are schematic.
const ink='#101d39', blue='#274ee8', orange='#f45b24', mist='#dae4fa', slate='#596884';
const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>1-(1-clamp(x))**3;
function line(c,pts,color,width=2,frac=1,dash=[]){
  if(frac<=0)return;
  c.save();c.lineJoin=c.lineCap='round';c.beginPath();c.moveTo(...pts[0]);
  const end=clamp(frac)*(pts.length-1);
  for(let i=1;i<=end;i++)c.lineTo(...pts[i]);
  const a=Math.floor(end),f=end-a;
  if(f>0)c.lineTo(...pts[a].map((v,j)=>v+(pts[a+1][j]-v)*f));
  c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=width;c.stroke();c.restore();
}
function dot(c,[x,y],r,color,stroke,w=2){
  if(r<=0)return;
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
const sample=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function field(u,v){
  let a=u*5.65-.8+v*.85;
  return [80+u*494+v*95+Math.sin(a*1.3)*27,
    358-233*u+v*94-67*Math.sin(a*1.56)-24*Math.cos(3*v+a)+17*Math.sin(v*2.4-5*u)];
}
function terrain(c){
  c.save();
  for(let i=0;i<=70;i++){
    let v=i/35-1, pts=sample(120,u=>field(u,v));
    if(i){
      const next=sample(120,u=>field(1-u,v-1/35));
      c.beginPath();for (const p of pts.concat(next)) c.lineTo(...p);
      c.closePath(); c.fillStyle='rgba(91,123,250,'+(.07+.11*(1-Math.abs(v)))+')';c.fill();
    }
    line(c,pts,'rgba(56,88,216,'+(.18+.26*(1-Math.abs(v)))+')',i%5?.74:1.15);
  }
  for(let j=0;j<=52;j++)line(c,sample(80,v=>field(j/52,2*v-1)),'rgba(84,113,219,.24)',.72);
  c.restore();
}
const pathA=sample(160,u=>field(.045+.915*u,.1*Math.sin(7*u)));
const pathB=[pathA[0],[209,307],[379,194],[502,175],pathA[160]];
function trajectory(c,t=1,pulse=0){
  const a=clamp(t*1.52),b=clamp((t-.22)/.78);
  line(c,pathA,'#ffffffde',6,a);line(c,pathA,blue,2.8,a);
  for(let i=0;i<=160*a;i+=10)dot(c,pathA[i],5.8,blue,'white',2);
  line(c,pathB,'#fff',9,b);line(c,pathB,orange,4.6,b);
  pathB.forEach((p,i)=>{
    if(i/4>b)return;
    if(i==0||i==4){
      const radius=13+((pulse+i)*12)%35;
      dot(c,p,radius,'transparent','rgba(244,91,36,'+(48-radius)/65+')',1.5);
      dot(c,p,12,ink,'white',3);dot(c,p,4,'white');
    }else dot(c,p,9,orange,'white',3);
  });
}
