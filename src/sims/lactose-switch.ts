import { tr } from "../i18n";
import { animate, css, FONT, readout, row, segmented, stage } from "./lib";

export function mount(el: HTMLElement): void {
  const host = document.createElement("div");
  el.prepend(host);
  const s = stage(host, 0.39, 290, () => draw(), 0.68);
  const ctl = row(host);
  let lactose = false, glucose = false, block = 1, help = 1, clock = 0, progress = -1, wait = 0;
  let completed = 0;
  const opts = [{ label: tr("无", "Absent"), value: false }, { label: tr("有", "Present"), value: true }];
  segmented(ctl, tr("乳糖", "Lactose"), opts, lactose, v => { lactose = v; wait = 0; completed = 0; });
  segmented(ctl, tr("葡萄糖", "Glucose"), opts, glucose, v => { glucose = v; wait = 0; completed = 0; });
  const out = readout(host);
  function draw() {
    const { ctx,w,h } = s;
    const dna = h * 0.65, lift = Math.min(70, h * 0.30), gate = w * 0.38, activator = w * 0.16;
    ctx.fillStyle = css("--water"); ctx.fillRect(0,0,w,h);
    ctx.font = `13px ${FONT}`; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillStyle = css("--ink");
    ctx.fillText(tr("一段细菌 DNA", "A stretch of bacterial DNA"), 10, 16);
    ctx.fillStyle = css("--muted"); ctx.fillRect(9,dna,w-18,2); ctx.fillRect(9,dna+8,w-18,2);
    for (let x = 14; x < w-12; x += 8) ctx.fillRect(x,dna+2,1,6);
    ctx.fillStyle = css("--green"); ctx.fillRect(w*0.49,dna-1,w*0.45,12);
    ctx.fillStyle = css("--ink"); ctx.textAlign = "center"; ctx.fillText(tr("分解乳糖所需的基因", "Lactose-use genes"), w*0.73,dna+32);
    function protein(x: number, bound: number, colour: string, label: string, blocked: boolean) {
      const y = dna - 12 - (1-bound)*lift;
      ctx.fillStyle = colour; ctx.beginPath();
      if (blocked) ctx.roundRect(x-13,y-12,26,26,4);
      else {
        ctx.moveTo(x-17,y+12); ctx.lineTo(x,y-16); ctx.lineTo(x+17,y+12); ctx.closePath();
      }
      ctx.fill(); ctx.fillStyle = css("--ink"); ctx.textAlign = "center"; ctx.fillText(label,x,y-24);
    }
    protein(activator,help,css("--blue"),tr("帮手", "Helper"),false);
    protein(gate,block,css("--accent"),tr("路障", "Blocker"),true);
    if (progress >= 0) {
      const x = w * (0.39 + 0.54*progress), y = dna+4;
      ctx.fillStyle = css("--gold"); ctx.beginPath(); ctx.ellipse(x,y,10,14,0.2,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle = css("--accent"); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x,y-8);
      for (let d=1; d<=progress*Math.min(64,w*0.20); d+=2) ctx.lineTo(x-d*0.7,y-8-d*0.65+3*Math.sin(d*0.45+clock));
      ctx.stroke();
    }
    ctx.fillStyle=css("--ink"); ctx.textAlign="left";
    ctx.fillText(tr("金色椭圆：抄写 RNA 的酶", "Gold oval: RNA polymerase"),10,h-14);
    const state = !lactose ? tr("关（极低本底）", "Off (tiny baseline)") : glucose ? tr("弱", "Weak") : tr("强", "Strong");
    out.textContent = tr(`转录：${state} · 本次设置下抄完 ${completed} 条`, `Transcription: ${state} · RNAs finished at this setting: ${completed}`);
  }
  draw();
  animate(host, dt => {
    clock += dt;
    block += ((lactose ? 0 : 1)-block) * Math.min(1,dt*4);
    help += ((glucose ? 0 : 1)-help) * Math.min(1,dt*4);
    if (progress >= 0) {
      progress += dt * 0.64;
      if (progress >= 1) { completed++; progress = -1; wait = 0; }
    } else if (lactose && block < 0.1) {
      wait += dt;
      if (wait >= (glucose ? 4.5 : 0.25)) progress = 0;
    }
    draw();
  });
}
