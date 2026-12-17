import { tr } from "../i18n";
import { animate, button, circle, C, label, legend, mix, NARROW, playButton, readout, row, segmented, stage } from "./lib";

type Cell = { counts: [number, number]; capacity: number };
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host,0.42,320,draw,1.06);
  const ctl=row(host), play=playButton(ctl);
  const rim = mix(C.membrane, C.machine, 0.6);
  const shell = s.ctx.createLinearGradient(0, -1, 0, 1);
  shell.addColorStop(0, mix(C.membrane, C.water, 0.72));
  shell.addColorStop(0.12, C.card); shell.addColorStop(0.58, C.water);
  shell.addColorStop(1, mix(C.membrane, C.water, 0.64));
  const reporters = [C.reporterA, C.reporterB].map(color => {
    const g = s.ctx.createRadialGradient(-0.3, -0.4, 0, 0, 0, 1);
    g.addColorStop(0, mix(C.paper, color, 0.45)); g.addColorStop(0.6, color);
    g.addColorStop(1, mix(color, C.ink, 0.27));
    return g;
  });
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
  function draw() {
    const {ctx, w, h} = s, cols = w < NARROW ? 2 : 4;
    ctx.fillStyle = C.paper;
    ctx.fillRect(0, 0, w, h);
    legend(ctx, [
      { color: C.reporterA, label: tr("左半边 · 读数 A", "Left · reporter A") },
      { color: C.reporterB, label: tr("右半边 · 读数 B", "Right · reporter B") },
    ], 14, 20, w - 28);
    const cw = (w - 12) / cols, ch = (h - 40) / (8 / cols);
    cells.forEach((c, i) => {
      const x = 6 + (i % cols + 0.5) * cw, y = 34 + (Math.floor(i / cols) + 0.5) * ch;
      const rw = cw - 12, rh = Math.min(ch - 12, 84);
      ctx.beginPath(); ctx.roundRect(x - rw / 2, y - rh / 2, rw, rh, rh / 2);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, rh / 2);
      ctx.fillStyle = shell; ctx.fill(); ctx.restore();
      ctx.strokeStyle = i === active ? C.ink : rim;
      ctx.lineWidth = i === active ? 2.5 : 1.5; ctx.stroke();
      ctx.beginPath(); ctx.roundRect(x - rw / 2 + 3, y - rh / 2 + 3, rw - 6, rh - 6, rh / 2 - 3);
      ctx.strokeStyle = C.card; ctx.lineWidth = 1.4; ctx.stroke();
      label(ctx, String(i + 1), x, y - rh / 2 + 12, { align: "center", weight: 600, halo: false });
      // Slots fill outwards. Adding a molecule leaves all the others in place.
      for (const k of [0, 1]) {
        const count = c.counts[k], current = i === active && k === colour;
        const slots = count + (current && !birth ? 1 : 0);
        const dx = Math.min(12, (rw / 2 - 24) / Math.max(3, Math.ceil(slots / 3)));
        const r = Math.min(4.2, dx * 0.38, (rh - 23) / 8);
        for (let j = 0; j < slots; j++) {
          const px = x + (k ? 1 : -1) * (12 + Math.floor(j / 3) * dx);
          const py = y + 6 + (j % 3 - 1) * r * 2.5;
          circle(ctx, px, py, r);
          if (j < count) {
            ctx.save(); ctx.translate(px, py); ctx.scale(r, r);
            ctx.fillStyle = reporters[k]; ctx.fill(); ctx.restore();
          }
          if (current && j === slots - 1) {
            ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.stroke();
            if (!birth) {
              ctx.beginPath(); ctx.moveTo(px - r, py + r); ctx.lineTo(px + r, py - r); ctx.stroke();
            }
          }
        }
      }
    });
    const sign = birth ? "+1" : "−1", which = colour ? "B" : "A";
    out.textContent = active < 0 ? tr("每个点是一个分子。走一步，看哪个细胞变了。", "One dot per molecule. Step once to see which cell changes.") :
      tr(`细胞 ${active + 1} · ${which} ${sign} · 现在 A 有 ${cells[active].counts[0]} 个，B 有 ${cells[active].counts[1]} 个`,
         `Cell ${active + 1} · ${which} ${sign} · now ${cells[active].counts[0]} A, ${cells[active].counts[1]} B`);
  }
  seed();
  animate(host,dt=>{if(!play.isPlaying())return; wait+=dt; if(wait>0.38){ wait=0; event(); draw(); }});
}
