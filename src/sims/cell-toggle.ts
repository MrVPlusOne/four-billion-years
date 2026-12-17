import { tr } from "../i18n";
import { animate, button, circle, css, FONT, lineChart, randn, readout, row, segmented, stage } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.44, 335, () => draw(), 0.89);
  const ctl = row(host);
  let a = 0.98, b = 0.015, pulse = 0, target = "A", noise = false, sample = 0;
  const as: number[] = [a], bs: number[] = [b];
  for (const name of ["A","B"]) button(ctl,tr(`推一下 ${name}`,`Pulse ${name}`),() => { pulse = 1.5; target = name; });
  segmented(ctl, tr("抖动", "Noise"), [
    { label: tr("小", "Low"), value: false }, { label: tr("大", "High"), value: true },
  ], noise, v => { noise = v; });
  const out = readout(host);
  const clamp = (v: number) => Math.min(1,Math.max(0,v));
  function draw() {
    const { ctx,w,h } = s;
    const blue=css("--blue"), red=css("--accent"), ink=css("--ink");
    ctx.fillStyle=css("--paper"); ctx.fillRect(0,0,w,h);
    const x1=w*0.25, x2=w*0.75, y=57, radius=18;
    ctx.strokeStyle=css("--muted"); ctx.lineWidth=2;
    for (const [from,to,offset] of [[x1,x2-24,-10],[x2,x1+24,10]]) {
      const start = from + (to > from ? 22 : -22);
      ctx.beginPath(); ctx.moveTo(start,y+offset); ctx.lineTo(to,y+offset); ctx.moveTo(to,y+offset-5); ctx.lineTo(to,y+offset+5); ctx.stroke();
    }
    ctx.font=`13px ${FONT}`; ctx.textAlign="center"; ctx.textBaseline="middle";
    ctx.fillStyle=ink; ctx.fillText(tr("一方越多，对方越难再生产", "Each slows production of the other"),w/2,17);
    for(const [x,name,v,colour] of [[x1,"A",a,blue],[x2,"B",b,red]] as const) {
      circle(ctx,x,y,radius); ctx.strokeStyle=colour; ctx.stroke();
      circle(ctx,x,y,3 + 13*Math.sqrt(v)); ctx.fillStyle=colour; ctx.fill();
      ctx.fillStyle=ink; ctx.fillText(name,x,y+30);
    }
    const plot={x:33,y:112,w:w-50,h:h-149};
    lineChart(ctx,plot,[{data:as,color:blue},{data:bs,color:red}],{
      xmax:Math.max(1, as.length - 1),ymin:0,ymax:1,yTicks:[0,0.5,1],xLabel:tr("时间 →", "Time →"),yLabel:tr("相对含量", "Relative amount"),
    });
    out.textContent = pulse>0 ? tr(`正在推 ${target}……`,`Brief pulse to ${target}…`) :
      tr(`外力已撤 · A（蓝）${Math.round(a*100)}% · B（橙）${Math.round(b*100)}%`,
         `Pulse off · A (blue) ${Math.round(a*100)}% · B (orange) ${Math.round(b*100)}%`);
  }
  draw();
  animate(host,dt=>{
    const jitter=(noise ? 0.29 : 0.015)*Math.sqrt(dt);
    const make = (other: number) => 1/(1+(other/0.4)**4);
    const da = make(b)-a+(pulse>0 && target==="A" ? 2 : 0);
    const db = make(a)-b+(pulse>0 && target==="B" ? 2 : 0);
    a=clamp(a+da*dt+randn()*jitter); b=clamp(b+db*dt+randn()*jitter);
    pulse=Math.max(0,pulse-dt); sample+=dt;
    if(sample<0.09) return;
    sample=0; as.push(a); bs.push(b);
    if(as.length>160){ as.shift(); bs.shift(); }
    draw();
  });
}
