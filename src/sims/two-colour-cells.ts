import { tr } from "../i18n";
import { animate, button, circle, css, FONT, NARROW, playButton, readout, row, segmented, stage } from "./lib";

type Cell = { counts: [number, number]; capacity: number };
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host,0.42,320,()=>draw(),0.89);
  const ctl=row(host), play=playButton(ctl);
  let varied=false, active=-1, colour=0, birth=true, wait=0;
  let cells: Cell[]=[];
  const weight = (c: Cell) => 2*c.capacity+c.counts[0]+c.counts[1];
  function event(){
    let pick=Math.random()*cells.reduce((sum,c)=>sum+weight(c),0);
    active=0;
    while(active<cells.length-1 && pick>=weight(cells[active])) pick-=weight(cells[active++]);
    const c=cells[active];
    birth=pick<2*c.capacity;
    colour=birth ? (pick<c.capacity?0:1) : (pick-2*c.capacity<c.counts[0]?0:1);
    c.counts[colour]+=birth?1:-1;
  }
  function seed(){
    cells=Array.from({length:8},(_,i)=>({counts:[0,0],capacity:varied ? [1,6,2,7,5,1,6,2][i] : 4}));
    for(let i=0;i<500;i++)event();
    active=-1; draw();
  }
  button(ctl,tr("走一步","One event"),()=>{play.set(false); event(); draw();});
  segmented(ctl,"",[
    {label:tr("产能相同","Equal capacity"),value:false},{label:tr("产能有差别","Capacity varies"),value:true},
  ],varied,v=>{varied=v; seed();});
  const out=readout(host);
  function draw(){
    const {ctx,w,h}=s, cols=w<NARROW?2:4, rows=8/cols;
    ctx.fillStyle=css("--water"); ctx.fillRect(0,0,w,h);
    ctx.font=`13px ${FONT}`; ctx.textBaseline="middle"; ctx.textAlign="left";
    for(const [x,shade,title] of [[12,"--blue",tr("读数 A","Reporter A")],[w*0.52,"--gold",tr("读数 B","Reporter B")]] as const){
      circle(ctx,x+5,16,5); ctx.fillStyle=css(shade); ctx.fill(); ctx.fillStyle=css("--ink"); ctx.fillText(title,x+16,16);
    }
    const cw=w/cols,ch=(h-32)/rows;
    cells.forEach((c,i)=>{
      const x=(i%cols+0.5)*cw,y=31+(Math.floor(i/cols)+0.5)*ch;
      const rw=Math.min(cw-14,142),rh=Math.min(ch-11,60);
      ctx.beginPath(); ctx.roundRect(x-rw/2,y-rh/2,rw,rh,rh/2);
      ctx.fillStyle=css("--card"); ctx.fill(); ctx.strokeStyle=css(i===active?"--accent":"--line"); ctx.lineWidth=i===active?3:1.5; ctx.stroke();
      for(const k of [0,1]){
        const count=c.counts[k], columns=Math.max(1,Math.ceil(count/2));
        const half=(rw-26)/2, start=x+(k-1)*half;
        ctx.fillStyle=css(k?"--gold":"--blue");
        for(let j=0;j<count;j++){
          const r=Math.min(3.2,half/(2.4*columns));
          circle(ctx,start+(Math.floor(j/2)+0.5)*half/columns,y-3+(j%2)*7,r); ctx.fill();
        }
      }
      ctx.fillStyle=css("--ink"); ctx.font=`11px ${FONT}`; ctx.textAlign="center"; ctx.fillText(String(i+1),x,y-rh/2+8);
    });
    const sign=birth?"+1":"−1", which=colour?"B":"A";
    out.textContent=active<0?tr("每个点都是一个分子。走一步，只看一个细胞。","Each dot is one molecule. Step through one event in one cell."):
      tr(`细胞 ${active+1} · ${which} ${sign} · 现在 A 有 ${cells[active].counts[0]} 个，B 有 ${cells[active].counts[1]} 个`,
         `Cell ${active+1} · ${which} ${sign} · now ${cells[active].counts[0]} A, ${cells[active].counts[1]} B`);
  }
  seed();
  animate(host,dt=>{if(!play.isPlaying())return; wait+=dt; if(wait>0.38){ wait=0; event(); draw(); }});
}
