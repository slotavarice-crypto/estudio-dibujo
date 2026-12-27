let symN=6;
function syms(){
  const o=[(x,y)=>[x,y]],cx=W/2,cy=H/2;
  if(sym==='v'||sym==='q')o.push((x,y)=>[W-x,y]);
  if(sym==='h'||sym==='q')o.push((x,y)=>[x,H-y]);
  if(sym==='q')o.push((x,y)=>[W-x,H-y]);
  if(sym==='r'||sym==='k'){o.length=0;for(let i=0;i<symN;i++){const c=Math.cos(TAU*i/symN),s=Math.sin(TAU*i/symN);for(const f of sym==='k'?[1,-1]:[1])o.push((x,y)=>{x=(x-cx)*f;y-=cy;return[cx+x*c-y*s,cy+x*s+y*c]})}}
  return o;
}
