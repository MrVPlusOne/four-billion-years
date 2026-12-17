import { tr } from "../i18n";
import { animate, button, circle, css, FONT, readout, row, stage } from "./lib";

// A drawing of Waddington's metaphor. Position means regulatory state.
export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.48, 350, () => draw(), 0.82);
  const ctl = row(host);
  let side = -1, depth = 1, destination = 1, bump = 0;
  let queuedCue = 0;
  let message = tr("细胞已经定型。试试另一侧的信号。", "The cell has specialised. Try the other signal.");
  button(ctl, tr("回到岔口", "Reset to the fork"), () => {
    destination = 0;
    bump = 0;
    queuedCue = 0;
    message = depth > 0 ? tr("沿途退回更早的状态。", "Returning to an earlier state.")
      : tr("已回到岔口。给一个信号。", "Back at the fork. Choose a cue.");
    draw();
  });
  const descend = (v: number) => {
    side = v;
    destination = 1;
    queuedCue = 0;
    message = tr("岔口的小差别决定了接下来走哪条沟。", "At the fork a small difference chooses the valley.");
  };
  const choose = (v: number) => {
    if (depth === 0) {
      descend(v);
    } else if (destination === 0) {
      queuedCue = v;
      message = v < 0 ? tr("到岔口后将接收左边的信号。", "Left cue waiting at the fork.")
        : tr("到岔口后将接收右边的信号。", "Right cue waiting at the fork.");
    } else if (v === side) {
      bump = 0;
      message = tr("信号和现在的方向一致，细胞留在原来的沟里。", "This cue favours the current valley. The cell stays put.");
    } else {
      bump = 1;
      message = tr("轻推了一下，仍滑回原来的沟。", "A nudge, then back into the same valley.");
    }
    draw();
  };
  button(ctl,tr("左边的信号","Left cue"),()=>choose(-1));
  button(ctl,tr("右边的信号","Right cue"),()=>choose(1));
  const out=readout(host);
  function draw(){
    const {ctx,w,h}=s;
    const spread=(d:number)=>0.30 * Math.sin(d*Math.PI/2)**1.5;
    const yAt=(d:number)=>40+d*(h-93);
    ctx.fillStyle=css("--paper"); ctx.fillRect(0,0,w,h);
    // Contours curl downhill around the two grooves; the central ridge grows between them.
    ctx.strokeStyle=css("--line"); ctx.lineWidth=1.5;
    for(let i=0;i<13;i++){
      const d=i/12, offset=spread(d);
      ctx.beginPath();
      for(let j=0;j<=90;j++){
        const f=j/90;
        const hollow=(c:number)=>Math.exp(-((f-c)**2)/0.005);
        const yy=yAt(d)+9*(hollow(0.5-offset)+hollow(0.5+offset));
        if(j)ctx.lineTo(w*f,yy); else ctx.moveTo(0,yy);
      }
      ctx.stroke();
    }
    for(const sign of [-1,1]){
      ctx.beginPath();
      for(let j=0;j<=50;j++){
        const d=j/50,x=w*(0.5+sign*spread(d));
        if(j)ctx.lineTo(x,yAt(d)); else ctx.moveTo(x,yAt(d));
      }
      ctx.strokeStyle=css("--green"); ctx.lineWidth=5; ctx.globalAlpha=0.5; ctx.stroke(); ctx.globalAlpha=1;
    }
    const bx=w*(0.5+side*spread(depth)-side*0.06*Math.sin(bump*Math.PI)), by=yAt(depth);
    circle(ctx,bx,by,10); ctx.fillStyle=css("--accent"); ctx.fill();
    ctx.strokeStyle=css("--card"); ctx.lineWidth=2; ctx.stroke();
    ctx.font=`13px ${FONT}`; ctx.textAlign="center"; ctx.textBaseline="middle"; ctx.fillStyle=css("--ink");
    ctx.fillText(tr("选择还多的状态","Many fates still open"),w/2,17);
    ctx.fillText(tr("结缔组织细胞","Connective tissue cell"),w*0.24,h-25);
    ctx.fillText(tr("神经细胞","Nerve cell"),w*0.78,h-25);
    // The two valleys are the two settled states of the last act's A/B switch.
    ctx.font=`11px ${FONT}`; ctx.fillStyle=css("--muted");
    ctx.fillText(tr("像上一幕的“A 多”","like the last act's \"lots of A\""),w*0.24,h-9);
    ctx.fillText(tr("像上一幕的“B 多”","like \"lots of B\""),w*0.78,h-9);
    out.textContent=message;
  }
  draw();
  animate(host,dt=>{
    if(depth===destination && bump===0)return;
    const dir=Math.sign(destination-depth);
    depth+=dir*Math.min(Math.abs(destination-depth),dt*0.62);
    bump=Math.max(0,bump-dt*1.6);
    if (destination === 0 && depth === 0) {
      if (queuedCue) descend(queuedCue);
      else message = tr("已回到岔口。给一个信号。", "Back at the fork. Choose a cue.");
    }
    draw();
  });
}
