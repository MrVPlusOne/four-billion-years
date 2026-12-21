import { tr } from "../../i18n";
import { C, mix, wash, arrow } from "../../sims/lib";
import { bloom, brushRandom, dot, grain, line, plate, type Pen } from "../../sims/illustration";
import { bead, protein } from "../../sims/molecular-art";
import { bilayer, pumpBody, turbine } from "../../sims/crista";
import { ellipse, note, washShape } from "./plate";

const sea = C.membrane, amber = C.energy, rust = C.selfish;
const membrane = bilayer(), pump = pumpBody(), rotor = turbine();
const electron = bead(C.electron), proton = bead(C.proton), carbon = bead(C.oil, "hatched");
const oxygen = bead(rust), hydrogen = bead("#edf3ec"), pigment = bead(C.ok);
const part = protein(C.machine), catchSite = protein(sea);
const ink = mix(C.ink, sea, .18);

export function batteryDrawing(name: string, mark: string) {
  const canvas = plate(520, 290, c => {
    const field = new Path2D("M22 125C42 2 159 43 287 23C487 -9 515 104 490 202Q468 274 300 257T90 246Q4 227 22 125Z");
    c.save();
    c.clip(field);
    bloom(c, 148, 103, 210, 139, sea, .15, 37);
    bloom(c, 327, 163, 221, 149, C.machine, .13, 74);
    grain(c, field, .24);
    c.restore();
    illustrate(c, name, mark);
  });
  canvas.className = "sketch";
  canvas.setAttribute("aria-hidden", "true");
  return canvas;
}

function illustrate(c: Pen, name: string, mark: string) {
  switch (name) {
    case "scale": return scales(c, mark === "lighter");
    case "stairs": return stairs(c, mark);
    case "reaction": case "tag": return reaction(c, mark);
    case "peanut": return peanuts(c, mark);
    case "bond": return bonds(c, mark);
    case "hill": return hillside(c, mark);
    case "chain": return stations(c, mark);
    case "leaf": return leaf(c, mark);
    case "gradient": case "dark": case "mystery": return battery(c, mark);
    case "muscle": return muscle(c, mark);
    case "works": return works(c, mark);
    case "heater": return heater(c, mark);
    case "iron": return ocean(c, mark);
    case "blueprint": return blueprint(c, mark);
    default: throw new Error("Missing battery plate " + name);
  }
}

function box(c: Pen, x: number, y: number, w: number, h: number, radius: number, colour: string) {
  const shape = new Path2D();
  shape.roundRect(x, y, w, h, radius);
  washShape(c, shape, colour, x + w / 2, y + h / 2, w / 2, h / 2);
}
function scales(c: Pen, lighter: boolean) {
  const body = new Path2D("M151 38Q256 20 369 38Q392 41 394 65L414 231Q417 258 381 261H139Q104 259 107 231L126 64Q130 40 151 38Z");
  c.save();
  c.translate(0, 6);
  washShape(c, body, ink, 260, 144, 153, 116);
  c.restore();
  washShape(c, body, sea, 260, 144, 153, 116);
  for (const x of [146, 308]) {
    box(c, x, 97, 65, 135, 24, C.machine);
    for (let i = 0; i < 10; i++) line(c, `M${x + 10 + i * 5} 118v93`, wash(C.ink, .63), 1);
  }
  washShape(c, ellipse(260, 103, 65, 62), C.paper, 260, 103, 65, 62);
  c.save();
  c.translate(260, 103);
  for (let i = -10; i <= 10; i++) {
    c.save(); c.rotate(i * .16);
    line(c, "M0 -54v" + (i % 5 ? 6 : 12), ink, i % 5 ? 1.05 : 2.4);
    c.restore();
  }
  c.rotate(lighter ? -.45 : .52);
  line(c, "M0 8V-46", rust, 3.2); dot(c, 0, 0, 5, ink); c.restore();
  if (lighter) note(c, 260, 135, "−10 kg", rust, 22);
}
function stairs(c: Pen, mark: string) {
  for (let i = 0; i < 4; i++) box(c, 52 + 101 * i, 211 - 47 * i, 100, 40 + 47 * i, 5, sea);
  const active = mark === "step" || mark === "muscle" ? 2 : 1;
  c.save(); c.translate(102 + 101 * active, 209 - 47 * active);
  const boot = new Path2D("M-30 -86H5L7 -36Q13 -26 38 -21Q51 -17 47 -4Q17 3 -9 -3L-35 -2L-36 -23Z");
  washShape(c, boot, amber, 0, -40, 48, 45);
  line(c, "M-35 -9Q13 -3 47 -10M-6 -31L11 -38M1 -25L18 -31M7 -21L24 -25", ink, 2);
  c.restore();
  if (active === 1) arrow(c, 239, 128, 283, 90, rust, 3);
  if (mark === "step") note(c, 198, 54, "ATP", rust, 28);
}
function reaction(c: Pen, mark: string) {
  const star = (x: number, y: number) => note(c, x, y, "★", C.paper, 22);
  if (mark === "meet" || mark === "exchange") {
    const moved = mark === "exchange";
    oxygen(c, 118, 118, 62);
    for (const d of [-1, 1]) hydrogen(c, 118 + d * 35, 149, 36);
    line(c, "M329 118h104", ink, 8);
    for (const x of [329, 433]) oxygen(c, x, 118, 54);
    carbon(c, 381, 118, 52);
    star(moved ? 329 : 118, 118);
    note(c, 118, 205, "H₂O");
    note(c, 381, 205, "CO₂");
    arrow(c, 192, 105, 268, 105, sea, 2.4);
    arrow(c, 268, 134, 192, 134, sea, 2.4);
    return;
  }
  const molecules = mark !== "tag" && mark !== "star";
  const finished = mark === "product" || mark === "later";
  const x = molecules ? 73 : 226;
  line(c, `M${x} 135h52`, ink, 9);
  oxygen(c, x, 135, 53); oxygen(c, x + 52, 135, 53);
  if (mark !== "tag") star(x, 135);
  note(c, x + 26, 192, "O₂");
  if (!molecules) return;
  for (let i = 0; i < 4; i++) {
    electron(c, 181 + i * 26, 96, 22);
    note(c, 181 + i * 26, 96, "−", C.paper, 15);
    if (mark !== "water") {
      proton(c, 181 + i * 26, 171, 22);
      note(c, 181 + i * 26, 171, "+", C.paper, 13);
    }
  }
  if (!finished) return;
  arrow(c, 284, 134, 337, 134, ink, 2.4);
  for (const y of [80, 192]) {
    oxygen(c, 406, y, 48);
    for (const sign of [-1, 1]) hydrogen(c, 406 + sign * 26, y + 23, 30);
    if (y === 80) star(406, y);
  }
  note(c, 406, 251, "2 H₂O");
}
function peanuts(c: Pen, mark: string) {
  const nut = new Path2D("M-84 -14C-73 -55 -34 -46 -11 -36Q0 -31 21 -39C102 -62 112 40 45 42Q25 43 6 35Q-8 31 -36 41C-78 51 -94 11 -84 -14Z");
  for (const [i,x] of [132,388].entries()) {
    c.save(); c.translate(x, 172); c.rotate(i ? .27 : -.17);
    washShape(c, nut, amber, 0, 0, 87, 43);
    c.save(); c.clip(nut);
    for (let k = -86; k < 100; k += 12) line(c, `M${k} -47q13 43 0 94`, wash(C.ink,.55), 1.3);
    for (let j = -28; j < 40; j += 13) line(c, `M-95 ${j}Q0 ${j * .45} 93 ${j}`, wash(C.ink,.5), 1.2);
    c.restore(); c.restore();
  }
  if (mark === "peanut") return;
  const flame = new Path2D("M108 124Q87 107 110 60Q108 81 125 84Q148 66 136 20C190 71 192 108 154 129Q129 137 108 124Z");
  washShape(c, flame, rust, 133, 75, 43, 57);
  washShape(c, new Path2D("M123 126Q117 115 146 75Q164 120 143 130Z"), amber, 141, 105, 21, 25);
  if (mark === "chew") {
    for (let i = 0; i < 5; i++) {
      const x = 322 + i * 29, y = 90 - 8 * Math.sin(i * 2);
      washShape(c, ellipse(x, y, 10, 7), amber, x, y, 10, 7);
    }
  }
  if (mark === "warm") note(c, 382, 90, "≈ 37 °C", ink, 28);
}
function bonds(c: Pen, mark: string) {
  const sugar = mark === "sugar";
  const split = mark === "separate" || mark === "carriername";
  c.save();
  if (!split && !sugar) c.translate(75, 0);
  for (let i = 0; i < 6; i++) {
    const x = 63 + i * 49, y = 126 + i % 2 * 36;
    if (i < 5) line(c, `M${x} ${y}l49 ${i % 2 ? -36 : 36}`, ink, 4);
    line(c, `M${x} ${y}v${i % 2 ? 56 : -56}`, ink, 2.2);
    carbon(c,x,y,38);note(c,x,y,"C",ink,16);
    hydrogen(c,x,i % 2 ? y + 56 : y - 56,27);
    note(c,x,i % 2 ? y + 56 : y - 56,"H",ink,14);
    if (mark !== "bond") for (const dx of [-5,5]) electron(c, x+dx, y+(i%2?30:-30),10);
  }
  c.restore();
  if (!split && !sugar) return;
  arrow(c,sugar?366:333,117,sugar?333:366,117,ink,2);
  oxygen(c,389,91,31);carbon(c,421,91,32);oxygen(c,453,91,31);
  note(c,421,129,"CO₂");
  if (mark === "carriername") {
    part(c,420,190,69);electron(c,391,163,17);electron(c,408,157,17);
    note(c,420,247,"NADH");
  }
}
function hillside(c: Pen, mark: string) {
  const steps = mark === "staircase" || mark === "levels" || mark === "nitrate";
  const path = new Path2D(steps ? "M35 74H144V118H231V163H324V209H480V247H35Z" :
    "M35 87H77Q108 87 121 48Q139 14 152 62C200 231 343 212 480 212V247H35Z");
  washShape(c,path,sea,250,147,218,103);
  if (mark === "fire" || mark === "fall") {
    arrow(c,84,66,129,27,rust,2.5);
    arrow(c,164,47,309,189,rust,2.5);
  }
  if (mark === "pay" || mark === "lift") {
    arrow(c,399,180,161,46,amber,3);
    if (mark === "pay") for (let k=0;k<7;k++) line(c,`M${203+k*10} 21l45 62`,amber,2);
  }
  const low = ["fall", "low", "lift"].includes(mark);
  electron(c, low?392:67,low?196:steps?58:71,29);
  if (steps) for (let i=0;i<3;i++) arrow(c,108+90*i,57+45*i,173+90*i,95+45*i,rust,2.5);
  note(c, 446, 186, mark === "nitrate" ? "NO₃⁻" : ["low", "lift", "pay"].includes(mark) ? "H₂O" : "O₂");
}
function stations(c: Pen, mark: string) {
  c.drawImage(membrane,35,101,451,80);
  for(const [i,x] of [97,212,327].entries()){
    c.drawImage(pump,x-44,103,88,81);
    note(c,x,205,["I","III","IV"][i]);
    if(mark!=="jam") arrow(c,x,98,x,55,C.proton,2.8);
    proton(c,x+13,51,17);
    if (i < 2 && mark !== "jam") {
      line(c, `M${x + 39} 143h34`, C.paper, 6);
      arrow(c, x + 39, 143, x + 73, 143, ink, 2.4);
    }
    dot(c, x, 139, 11, C.paper);
    electron(c, x, 139, 18);
    note(c, x, 139, "−", C.paper, 14);
  }
  if (mark === "jam") {
    line(c,"M396 108l43 64M439 108l-43 64",rust,5);
    note(c,252,251,tr("末端堵住了","No handoff at the end"));
  } else {
    arrow(c,366,140,411,140,ink,2);
    oxygen(c,436,140,28); oxygen(c,464,140,28);
    note(c,450,188,"O₂");
  }
}

function leaf(c: Pen, mark: string) {
  const blade = new Path2D("M78 216C76 120 91 43 249 37C267 183 191 222 78 216Z");
  washShape(c, blade, C.ok, 165, 130, 95, 100);
  c.save(); c.clip(blade);
  for (let i=0; i<13; i++) {
    const x=86+12*i,y=214-13*i;
    line(c,`M${x} ${y}q-17 -28 -11 -91M${x} ${y}q32 14 99 -5`, wash(C.paper,.86),1.7);
  }
  c.restore();
  line(c,"M45 259Q139 144 248 38",ink,3.5);
  line(c,"M45 259Q139 144 248 38",C.paper,1.4);
  line(c,ellipse(168,125,22),ink,2.3);
  c.setLineDash([4,5]); line(c,"M180 107L328 64M180 143L325 195",ink,1.5); c.setLineDash([]);
  if (mark === "window" || mark === "inputs") {
    for (const d of [-1,1]) {
      const y=139+d*68;
      oxygen(c,380,y,32);
      if (d===1) for (const sign of [-1,1]) hydrogen(c,380+sign*19,y+16,21);
      else { carbon(c,406,y,27); oxygen(c,432,y,32); }
      note(c,407,y+43,d===1?"H₂O":"CO₂");
      arrow(c,342,y,272,y,sea,2);
    }
    return;
  }
  washShape(c,ellipse(385,133,99,76),C.ok,385,133,99,76);
  for (const x of [333,386,439]) {
    for (let i=0;i<5;i++) {
      const y=115+i*11+(x===386?-10:0);
      washShape(c,ellipse(x,y,22,8),C.ok,x,y,22,8);
    }
  }
  if (mark === "light") for (let x=333;x<440;x+=21) arrow(c,x-18,16,x,81,amber,2.5);
  note(c,385,240,tr("叶绿体","Chloroplast"));
}

function battery(c: Pen, mark: string) {
  const dark = ["burst","spent","receipt","prize"].includes(mark);
  const mill = mark !== "missing";
  c.drawImage(membrane,34,78,452,77);
  if (!dark) c.drawImage(pump,82,75,94,86);
  rotor(c,368,117,mark==="spent"?1.5:.2);
  if (!mill) {
    c.setLineDash([4,5]);line(c,ellipse(257,193,32),ink,1.9);c.setLineDash([]);
    note(c,257,193,"?",ink,32);
    arrow(c,151,165,213,186,ink,2);
    arrow(c,300,191,346,176,ink,2);
    return;
  }
  const n = mark === "spent" ? 12 : 22;
  for(let i=0;i<24;i++) {
    const top=i<n,k=top?i:i-n;
    const x=52+k%12*37 + 5*Math.sin(k*3);
    const y=top ? 41+29*Math.floor(k/12) : 209+17*Math.sin(k*4);
    proton(c,x,y,16);
    note(c,x,y,"+",C.paper,13);
  }
  if (mark==="voltage" || mark==="savings") {
    for(let i=0;i<6;i++)note(c,183+i*26,168,"−",sea,22);
    note(c, 257, 124, "ΔV", C.ink, 23);
  }
  if(dark) {
    note(c,248,186,mark==="burst"?"ATP":"",ink,24);
    if(mark==="burst") arrow(c,368,44,368,87,C.proton,3);
    if(mark==="spent") note(c,262,252,tr("落差已经很小","Little gradient left"));
    if(mark==="receipt") note(c,259,252,"1966  ·  Jagendorf & Uribe");
    if(mark==="prize") note(c,259,252,"1978  ·  Peter Mitchell");
  } else {
    for (const [x, from, to] of [[113, 166, 65], [368, 70, 157]]) {
      line(c, `M${x} ${from}V${to}`, C.paper, 6);
      arrow(c, x, from, x, to, C.proton, 3);
      proton(c, x, 113, 15);
      note(c, x, 113, "+", C.paper, 13);
    }
    if(mark==="savings") note(c,377,228,"ATP",rust);
  }
}
function muscle(c: Pen, mark: string) {
  const free=mark==="free",ready=mark==="ready",pull=mark==="pull";
  const x=free?207:ready?278:pull?225:287;
  const y=free||ready?143:104;
  for (let i=0;i<14;i++) {
    const u=46+i*33-(pull?44:0);
    if(u<22)continue;
    pigment(c,u,58,40);pigment(c,u+7,76,34);
  }
  line(c,"M42 239H465",ink,25);line(c,"M42 237H465",C.machine,20);
  line(c,`M159 237Q156 204 208 183L${x} ${y}`,ink,20);
  line(c,`M159 237Q156 204 208 183L${x} ${y}`,C.machine,15);
  part(c,x,y,82,59);
  if(free||ready){
    for(let i=0;i<(free?3:2);i++)carbon(c,x+21+i*15,y+9,17);
    note(c,372,142,free?"ATP":"ADP");
    if(ready)carbon(c,406,164,19);
  } else if(pull) arrow(c,378,25,265,25,rust,3);
  else note(c,108,125,tr("细丝","Filament"));
}

function works(c: Pen, mark: string) {
  for(let i=0;i<3;i++) {
    const x=77+i*66;
    washShape(c,new Path2D(`M${x} 178l7 -133h23l8 133Z`),rust,x+17,113,20,66);
    for(let y=64;y<138;y+=8)line(c,`M${x+6} ${y}h22`,wash(ink,.45),1);
  }
  washShape(c,new Path2D("M43 224V160L108 129V157L176 128V160L246 129V225Z"),C.inkSoft,143,175,101,52);
  for(let j=0;j<5;j++)box(c,59+j*37,175,20,36,2,C.paper);
  c.drawImage(membrane,270,108,223,56);
  catchSite(c,385,133,51,77);
  for(let i=0;i<8;i++)proton(c,294+i*25,87+9*Math.sin(i*4),13);
  arrow(c,385,92,385,190,C.proton,3.4);
  if(mark==="history" || mark==="control"){
    for(let i=0;i<3;i++)line(c,`M${355+i*27} 218q-12 -10 0 -20t0 -20`,rust,2.8);
    note(c,389,247,tr("失控","Uncontrolled"),rust);
  } else note(c,387,236,"DNP");
}
function heater(c: Pen, mark: string) {
  // The nerve ends at the cell surface. UCP1 is in a different membrane,
  // inside the mitochondrion, so switch to a fresh cross-section.
  if (mark === "heat" || mark === "channel" || mark === "shut") {
    const open = mark === "channel";
    c.drawImage(membrane, 39, 91, 442, 82);
    for (let i = 0; i < 14; i++) proton(c, 72 + 29 * i, 69 + 11 * Math.sin(i * 3.4), 17);
    for (const side of [-1, 1]) {
      catchSite(c, 202 + side * (open ? 33 : 22), 131, 54, 97);
    }
    note(c, 202, 31, tr("线粒体内膜", "Inner mitochondrial membrane"), ink, 18);
    note(c, 128, 201, "UCP1");
    rotor(c, 385, 133, .4);
    if (open) {
      arrow(c, 203, 82, 203, 205, C.proton, 4);
      for (const y of [112, 151, 187]) proton(c, 203, y, 15);
      for (let i = 0; i < 4; i++) line(c, `M${245 + 20*i} 244q12 -11 0 -24t0 -24`, rust, 3);
    }
    return;
  }
  line(c,"M31 94Q88 65 129 94L177 79Q208 69 217 110Q213 144 168 141L106 126L29 129",sea,9);
  for (let i=0;i<9;i++) redSignal(c,171+(i%3)*12,96+Math.floor(i/3)*14);
  c.save(); c.translate(305,144); c.rotate(Math.PI/2); c.drawImage(membrane,-105,-35,210,70); c.restore();
  catchSite(c,297,120,69,77);
  for(let i=0;i<4;i++)redSignal(c,232+11*i,116+15*Math.sin(i*5));
  for (let i=0; i<7; i++) {
    const spread = mark === "fatty" ? 66 : 33;
    carbon(c,403+spread*Math.cos(i*2.3),130+spread*Math.sin(i*2.3),28);
  }
  if (mark !== "signal") note(c, 260, 209, tr("受体", "Receptor"), ink, 18);
  note(c,403,236,mark === "fatty" ? tr("脂肪酸","Fatty acids") : tr("脂肪细胞","Fat cell"));
}
function redSignal(c: Pen,x:number,y:number) { dot(c,x,y,4,rust);line(c,ellipse(x,y,4),ink,1); }

function ocean(c: Pen, mark: string) {
  const rand=brushRandom(723);
  const seaBed=new Path2D("M21 206Q119 198 270 212T495 198L495 254H21Z");
  washShape(c,seaBed,amber,255,230,238,25);
  for(let i=0;i<5;i++)line(c,`M25 ${213+i*8}Q129 ${211+i*8} 275 ${222+i*8}T490 ${209+i*8}`,i%2?ink:rust,1.8);
  for(let i=0;i<3;i++)line(c,`M24 ${73+i*5}q21 -12 44 0${"t44 0".repeat(9)}`,wash(sea,.7),1.4);
  for(let i=0;i<13;i++)pigment(c,66+i*12,166+13*Math.sin(i*.48),14);
  if(mark!=="ancient")for(let i=0;i<26;i++){
    const x=84+rand()*365,y=mark==="sky"?rand()*114+17:rand()*91+98;
    oxygen(c,x,y,11);oxygen(c,x+9,y,11);
  }
  if(mark==="iron" || mark==="burial") {
    for(let i=0;i<14;i++)carbon(c,263+rand()*193,117+rand()*79,14);
    note(c,344,98,"Fe");
  }
  if(mark==="burial") {
    for(let i=0;i<8;i++)pigment(c,67+i*15,230+rand()*10,12);
    arrow(c,148,159,148,214,C.ok,2.7);
  }
  if(mark==="sky")note(c,260,183,tr("约 24 亿年前","About 2.4 billion years ago"));
}
function blueprint(c: Pen, mark: string) {
  c.save(); c.translate(258,104);c.scale(1.66,1.66);
  c.drawImage(membrane,-124,-23,248,46);
  rotor(c,0,0,.6);c.restore();
  if(mark==="letters"){
    line(c,"M98 228H422M98 264H422",ink,2);
    const chars="ATGCCATTGTCAGCT";
    for(let i=0;i<chars.length;i++)note(c,106+i*22,247,chars[i],i%2?sea:ink);
  }
}
