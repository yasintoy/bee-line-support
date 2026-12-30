'use strict';
const el = id => document.getElementById(id);
const board = el('board'), bee = el('bee'), tip = el('tip');
const x = n => 20 + n%3*30, y = n => 20 + Math.floor(n/3)*30;
const adjacent = (a,b) => Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))===30;
const flowers = Array.from({length:9},(_,i)=>{
  const flower = document.createElement('button');
  flower.className='flower'+(i===8?' end':'');
  flower.style.left=x(i)+'%';
  flower.style.top=y(i)+'%';
  flower.onclick=()=>visit(i);
  board.append(flower);
  return flower;
});
let path,ended,pointer;
const current=()=>path[path.length-1];
function draw(){
  const n=current();
  el('count').textContent=path.length+' / 9';
  el('track').setAttribute('points',path.map(i=>x(i)+','+y(i)).join(' '));
  flowers.forEach((f,i)=>{
    const seen=path.includes(i);
    f.classList.toggle('used',seen&&i!==8);
    f.setAttribute('aria-label',(i===8?'Crown':'Flower')+' '+(i+1)+(i===n?', bee here':seen?', visited':''));
    f.setAttribute('aria-disabled',String(seen||ended));
  });
  bee.style.left=x(n)+'%';bee.style.top=(y(n)-9)+'%';
}
function reset(){
  pointer=null;ended=false;path=[0];bee.style.scale='1 1';bee.style.transform='translate(-50%,-50%)';
  tip.textContent='Tap a flower next to the bee';draw();
}
function visit(i){
  if(ended||i===current())return;
  if(path.includes(i)){tip.textContent='Already visited. Try a white flower.';return}
  if(!adjacent(current(),i)){tip.textContent='Follow a connecting line';return}
  if(i===8&&path.length!==8){tip.textContent='Save the crown for last';return}
  if(x(current())!==x(i))bee.style.transform='translate(-50%,-50%) scaleX('+(x(i)>x(current())?1:-1)+')';
  path.push(i);
  const win=path.length===9;
  ended=win||!flowers.some((_,j)=>!path.includes(j)&&adjacent(i,j)&&(j!==8||path.length===8));
  tip.textContent=win?'Garden complete!':ended?'Dead end. Restart to try again.':path.length===8?'Fly to the crown!':'Visit each flower once';
  draw();
}
board.addEventListener('keydown',e=>{
  const delta={ArrowLeft:-1,ArrowRight:1,ArrowDown:3,ArrowUp:-3}[e.key];
  if(!delta)return;
  e.preventDefault();
  const next=current()+delta;
  if(next>=0&&next<9&&adjacent(current(),next))visit(next);
});
function drag(e){
  if(e.pointerId!==pointer)return;
  const r=board.getBoundingClientRect();
  const samples=e.getCoalescedEvents?.()||[];
  for(const p of [...samples,e]){
    const a=100*(p.clientX-r.left)/r.width,b=100*(p.clientY-r.top)/r.height;
    const i=flowers.findIndex((_,j)=>Math.hypot(x(j)-a,y(j)-b)<11);
    if(i>=0)visit(i);
  }
}
board.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  pointer=e.pointerId;board.setPointerCapture(pointer);drag(e);
};
board.onpointermove=drag;
board.onpointerup=e=>{drag(e);if(pointer===e.pointerId)pointer=null};
board.onlostpointercapture=()=>{pointer=null};
el('restart').onclick=()=>{reset();board.focus({preventScroll:true})};
document.querySelector('.cta').onclick=()=>board.focus();
reset();
