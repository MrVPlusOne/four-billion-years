// A jar caught at the turn of the wrist. The water is still going the other way.
import { bloom, brushRandom, dot, fill, grain, line, type Pen } from "../../sims/illustration";
import { C, clamp, faded, mix, shelve, wash } from "../kit";
import { dark, night, shadow, soft, sun, words, type Tongue } from "../thumbnail-kit";
import { membrane } from "../soup/membrane-bubble";

const ice = "#b1f6ff", jade = "#18cbe5", deep = "#082437", white = "#ffffed";
const skin = "#df8854", flush = "#b8462f", shade = "#562327", peach = "#ffda9e";
const turn = Math.PI * 2;

export function paint(c: Pen, lang: Tongue) {
  shelve("thumb-soup");
  dark(c, C.membrane, 683, 262);
  c.save();
  c.lineJoin = c.lineCap = "round";
  c.translate(683, 258);
  c.scale(.973, .973);
  c.rotate(-.49);
  shake(c);
  palm(c);
  jar(c);
  grip(c);
  c.restore();
  shadow(c, 115, 455, .85);
  if (lang === "zh") words(c, 26, [["摇一摇，", 108], ["摇出", 115], ["细胞？", 137, 0, sun]]);
  else words(c, 26, [["SHAKE IT.", 79], ["GET A", 115], ["CELL?", 130, 0, sun]]);
}

// The lid and base seen an instant earlier, then a few fast strokes on their arcs.
function shake(c: Pen) {
  for (const [k, opacity] of [[1, .24], [.5, .48]]) {
    c.save();
    c.translate(-18 * k, -66 * k);
    c.rotate(-.1 * k);
    soft(c, 4, () => {
      line(c, "M-164 -211C-135 -234 84 -238 162 -210", wash(ice, opacity), 20);
      line(c, "M-166 -202Q-139 -181 113 -188", wash(jade, opacity), 3);
    });
    line(c, "M-166 -219C-158 -226 -112 -233 -39 -232M-161 -199Q-142 -189 -95 -188", wash(ice, opacity), 3.5);
    c.restore();
    c.save();
    c.translate(5 * k, 64 * k);
    c.rotate(-.06 * k);
    soft(c, 5, () => line(c, "M-156 209Q100 240 183 202Q204 194 205 159", wash(jade, opacity), 14));
    line(c, "M-79 224Q122 236 190 206Q201 202 205 190", wash(ice, opacity), 4);
    c.restore();
  }
  fill(c, "M-183 -344Q-197 -287 -161 -227Q-206 -271 -183 -344M-171 -327Q-177 -294 -160 -262Q-185 -286 -171 -327M-233 -166Q-264 -110 -263 -21Q-274 -95 -233 -166", wash(ice, .72));
  const rand = brushRandom(57);
  for (const [x, y, angle, ink] of [[-164, -186, 1.08, ice], [-243, -60, 1.25, peach], [-225, 150, 1.04, peach], [175, 192, 1.03, ice]] as const) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    for (let i = 0; i < 13; i++) {
      const h = (rand() - .5) * 65, d = Math.sign(y) * (46 + rand() * 126);
      fill(c, `M0 ${h}Q${d * .5} ${h + 4} ${d} ${h + 25}Q${d * .5} ${h - rand() * 7} 0 ${h}`, wash(ink, .1 + rand() ** 4 * .69));
    }
    c.restore();
  }
}

// The palm is in shadow behind the glass. Four bent fingers wrap round to the light.
function palm(c: Pen) {
  const back = new Path2D("M450 79C347 62 312 19 270 -37C220 -115 174 -125 108 -121L-177 -99C-235 -101 -250 -67 -238 0L-220 135Q-217 164 -164 182C-85 217 108 201 166 192C250 179 267 190 450 260Z");
  fill(c, back, shade);
  c.save();
  c.clip(back);
  bloom(c, 278, 119, 119, 79, skin, .72, 61);
  bloom(c, 205, 78, 42, 155, flush, .6, 12);
  bloom(c, 204, 73, 26, 136, deep, .44, 5);
  line(c, "M204 102Q234 110 260 87M220 117Q251 118 276 98M202 154Q230 151 234 144", wash(shade, .66), 2);
  grain(c, back, .38);
  c.restore();
}

function grip(c: Pen) {
  // The far knuckles recede around the cylinder. Only the pads flatten against it.
  fill(c, "M-213 -118Q-255 -105 -253 -60L-247 96Q-243 165 -205 156L-194 -106Z", shade);
  const tip = new Path2D("M-122 -8Q-120 -29 -102 -39Q-87 -46 -68 -43C-54 -45 -34 -42 -14 -38Q14 -32 16 -10C19 14 10 26 -12 32Q-42 39 -70 38C-84 40 -104 37 -112 28Q-125 12 -122 -8Z");
  const fingers = [
    [-180, 131, .69, .85, -.31], [-162, 66, .78, .96, -.11],
    [-141, -10, .97, 1.07, .04], [-157, -81, .85, 1, .16],
  ];
  fingers.forEach(([x, y, width, height, angle], i) => {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(width, height);
    c.save();
    c.translate(5, 7);
    soft(c, 3, () => fill(c, tip, wash(night, .62)));
    c.restore();
    fill(c, tip, skin);
    c.save();
    c.clip(tip);
    bloom(c, -31, 1, 61, 28, flush, .48, 4 + i);
    bloom(c, -81, 30, 111, 32, shade, .78, 13 + i);
    bloom(c, -51, -26, 69, 24, peach, .72, 6 + i);
    bloom(c, -92, -5, 28, 33, flush, .45, 19 + i);
    bloom(c, -73, -26, 21, 16, peach, .68, 27 + i);
    bloom(c, -112, 24, 33, 23, night, .45, 5 + i);
    fill(c, "M-122 -23Q-114 -33 -91 -40Q-119 -9 -90 16Q-76 23 -55 17Q-26 35 14 7V44H-124Z", wash(shade, .25));
    fill(c, "M-67 37Q5 33 14 7Q17 40 -67 37", wash(ice, .38));
    fill(c, "M-115 -25Q-99 -45 -72 -41Q-79 -39 -88 -31L-84 -35Q-100 -33 -115 -25", wash(white, .74));
    const rand = brushRandom(9 + i);
    for (let j = 0; j < 17; j++) {
      const u = -106 + j * 6, y = j < 7 ? -7 + rand() * 13 : 21 + rand() * 5;
      line(c, `M${u} ${y}q-3 9 4 ${10 + rand() * 9}`, wash(shade, .64), .85);
    }
    c.save();
    c.translate(i * 2 - 4, 0);
    line(c, "M-88 -21Q-84 -11 -87 -4M-80 -28Q-74 -11 -82 7M-73 -24Q-69 -19 -73 -9M-73 -4L-76 6M-68 -9Q-67 -15 -70 -17", wash(shade, .64), 1.2);
    line(c, "M-76 -19Q-74 -14 -78 2M-65 -27Q-60 -21 -61 -14", wash(peach, .6), 1.6);
    nail(c, -25, -8 - i * 1.4, i === 2 ? 1.09 : 1, 1 - .08 * i);
    c.restore();
    grain(c, tip, .3);
    c.restore();
    line(c, tip, shade, 1.7);
    line(c, "M-106 -36Q-93 -46 -69 -42Q-55 -44 -35 -41", peach, 2);
    c.restore();
  });
  thumb(c);
}

function thumb(c: Pen) {
  c.save();
  c.translate(6, -11);
  const edge = "M355 60C291 21 270 -56 244 -76C212 -100 190 -127 167 -148Q156 -158 139 -162C104 -178 65 -192 41 -170C29 -161 30 -129 43 -116C59 -100 85 -95 101 -89Q133 -78 156 -46C171 -23 175 14 206 48";
  const shape = new Path2D(edge + "Q252 104 312 119Z");
  c.save();
  c.translate(-7, 8);
  soft(c, 6, () => fill(c, shape, wash(night, .6)));
  c.restore();
  fill(c, shape, skin);
  c.save();
  c.clip(shape);
  bloom(c, 214, -12, 81, 97, flush, .64, 14);
  bloom(c, 189, 9, 59, 92, shade, .69, 7);
  bloom(c, 120, -99, 72, 46, flush, .68, 31);
  bloom(c, 143, -59, 96, 38, shade, .68, 51);
  bloom(c, 115, -160, 79, 30, peach, .85, 6);
  bloom(c, 188, -94, 53, 44, peach, .68, 44);
  bloom(c, 239, -35, 45, 78, peach, .66, 5);
  bloom(c, 298, 74, 78, 59, flush, .62, 29);
  fill(c, "M31 -151Q42 -115 72 -116Q100 -104 109 -109L123 -119C126 -92 174 -101 188 -69Q160 -34 199 -1Q215 11 254 85L173 60L32 -108Z", wash(shade, .29));
  fill(c, "M146 -153Q164 -142 172 -128L188 -122L208 -99Q182 -110 169 -124Q158 -143 146 -153M212 -97Q246 -89 260 -45L248 -56L247 -64L235 -74Z", wash(white, .54));
  fill(c, "M34 -139Q38 -105 102 -96Q134 -84 140 -66L90 -73L26 -99Z", wash(ice, .32));
  for (let j = 0; j < 22; j++) {
    const u = j * 4;
    line(c, `M${121 + u} ${-102 + .87 * u + 4 * Math.sin(j)}q-9 12 -7 20`, wash(shade, .58), .8);
  }
  line(c, "M127 -153Q132 -141 122 -130M116 -116Q133 -129 135 -147M143 -141Q138 -119 125 -112M148 -139L144 -124M136 -109L130 -103M204 -74Q197 -60 179 -60M211 -69Q202 -58 189 -54M228 38Q249 56 256 86", wash(shade, .69), 1.45);
  fill(c, "M103 -165Q128 -149 110 -121Q120 -156 94 -165M161 -114Q195 -83 226 -88Q204 -78 178 -93Z", wash(peach, .54));
  line(c, "M130 -116Q139 -127 139 -143M145 -130Q141 -120 137 -117M205 -67Q200 -60 196 -60", wash(peach, .82), 1.6);
  c.save();
  c.translate(78, -143);
  c.rotate(.38);
  c.scale(-1, 1);
  nail(c, 0, 0, 1.22, 1.16);
  c.restore();
  grain(c, shape, .34);
  c.restore();
  line(c, edge, shade, 1.8);
  line(c, "M42 -168Q64 -195 133 -163M152 -155Q163 -154 184 -127", peach, 3);
  c.restore();
}

function nail(c: Pen, x: number, y: number, w: number, h: number) {
  c.save();
  c.translate(x, y);
  c.scale(w, h);
  const bed = new Path2D("M-28 -5Q-27 -17 -12 -20Q11 -23 21 -15Q31 -6 24 14C11 19 -5 22 -19 18Q-28 14 -28 -5Z");
  line(c, bed, wash(shade, .81), 3.6);
  fill(c, bed, "#e99d82");
  c.save();
  c.clip(bed);
  bloom(c, -2, -12, 29, 13, peach, .92, 8);
  bloom(c, 2, 14, 34, 8, flush, .52, 21);
  fill(c, "M15 -19L29 -13L27 18L20 18Q25 -5 15 -19M-28 -16Q-16 -1 -24 13L-33 4Z", "#ffe2ba");
  line(c, "M-16 -11Q-4 -16 13 -12M-9 -8L1 -9", wash(white, .68), 2.6);
  c.restore();
  line(c, "M-26 -14Q-36 -7 -24 16Q-15 24 6 21", wash(peach, .76), 1.9);
  c.restore();
}

function jar(c: Pen) {
  const glass = new Path2D("M-154 -199L-154 -177C-154 -158 -211 -160 -211 -111L-208 180C-208 215 -189 220 -166 224C-67 242 82 240 172 222Q208 215 208 180L211 -111C211 -155 154 -158 154 -177L154 -199Z");
  fill(c, glass, deep);
  c.save();
  c.clip(glass);
  bloom(c, -103, -111, 123, 121, C.membrane, .76, 9);
  bloom(c, 142, -116, 131, 87, skin, .33, 20);
  bloom(c, 52, 174, 204, 72, jade, .31, 3);
  water(c);
  loose(c);
  bubble(c);
  // The heavy base, with the light bent twice round its heel.
  fill(c, "M-209 165C-198 216 195 220 209 165L219 244H-219Z", wash(deep, .83));
  line(c, "M-202 167C-194 222 196 219 202 167M-182 208C-89 236 169 232 200 194", wash(ice, .77), 4.5);
  fill(c, "M-204 178C-182 229 -65 205 104 211Q-202 246 -204 178", wash(jade, .8));
  line(c, "M-207 -104L-202 178Q-201 224 -123 225M136 221Q203 214 201 176L206 -109Q202 -142 169 -149", wash(ice, .71), 8);
  fill(c, "M-194 -101Q-189 -136 -142 -144Q-169 -131 -164 -97L-179 176L-191 133ZM199 -126L198 156Q191 195 175 191L187 -106Z", wash(ice, .33));
  fill(c, "M-205 -102Q-201 -148 -150 -154Q-194 -136 -199 -105L-201 55ZM-96 232Q51 236 145 222Q67 240 -96 232M208 -79L206 149L200 80Z", white);
  line(c, "M-125 -165Q-89 -151 87 -156M-120 -181Q-7 -164 131 -179", wash(ice, .68), 4);
  // White bars of a window, stretched out over the curved sides.
  fill(c, "M-139 -155Q-179 -140 -167 -102L-136 -83Q-148 -127 -123 -141ZM-118 -141Q-133 -125 -132 -81L-124 -77L-117 -122L-113 -126ZM-141 114L-154 129Q-161 186 -121 195L-129 191Q-156 161 -141 114M181 41L184 135Q176 176 159 189L170 181Q202 167 191 31Z", wash(ice, .42));
  fill(c, "M-156 -132Q-163 -125 -162 -109L-154 -105L-150 -135ZM188 31L192 90L193 42ZM173 180Q184 178 190 153L190 168L184 176ZM-171 198Q-125 222 -57 216Q-112 215 -171 198", wash(white, .91));
  line(c, "M-140 -144Q-168 -114 -140 -7M158 202Q198 194 197 168M-110 203Q-9 212 76 204", wash(ice, .8), 1.5);
  grain(c, glass, .21);
  c.restore();
  line(c, glass, wash(ice, .83), 2.3);
  lid(c);
}

function lid(c: Pen) {
  const cap = new Path2D("M-168 -222Q-167 -249 0 -249Q167 -249 168 -222L169 -190C163 -159 -161 -159 -169 -190Z");
  fill(c, cap, C.machine);
  c.save();
  c.clip(cap);
  const metal = c.createLinearGradient(-168, 0, 168, 0);
  [deep, C.membrane, C.water, ice, C.machine, deep, C.membrane, C.water, deep].forEach((ink, i, all) => metal.addColorStop(i / (all.length - 1), ink));
  c.fillStyle = metal;
  c.fillRect(-169, -250, 338, 90);
  for (let i = -35; i < 36; i++) {
    const a = i / 23, x = 167 * Math.sin(a), y = -220 + 21 * Math.cos(a);
    line(c, `M${x} ${y}v21`, wash(night, .6), 2.5);
    line(c, `M${x - 1.7} ${y}v18`, wash(white, .65), 1.4);
  }
  fill(c, "M-168 -222C-151 -195 148 -190 168 -222L169 -250H-169Z", wash(ice, .65));
  line(c, "M-168 -222C-151 -195 148 -190 168 -222M-166 -196C-136 -164 151 -169 167 -196", deep, 3);
  line(c, "M-167 -225C-169 -209 -61 -197 19 -201M-165 -194Q-148 -176 -25 -173", white, 4);
  fill(c, "M-145 -224Q-149 -240 3 -242T145 -221Q139 -207 -17 -209Q-139 -212 -145 -224", wash(deep, .3));
  line(c, "M-125 -216C-59 -203 152 -207 145 -223Q133 -244 -24 -240", wash(white, .87), 2);
  line(c, "M-146 -225Q-142 -240 -34 -241M-123 -226Q-105 -234 -56 -234", wash(deep, .65), 2.4);
  line(c, "M-159 -224Q-157 -238 -44 -244M-90 -214L-69 -212M34 -203L84 -205", white, 2.3);
  grain(c, cap, .34);
  c.restore();
  line(c, cap, ice, 1.8);
}

function water(c: Pen) {
  const crest = "M-202 -45C-165 -117 -139 -72 -110 -130Q-98 -155 -74 -156C-99 -139 -75 -96 -53 -123C-30 -149 8 -117 24 -109C72 -97 89 -69 118 -87C139 -100 183 -68 210 -96";
  const sea = new Path2D(crest + "L208 212H-208Z");
  fill(c, sea, "#0c4d72");
  c.save();
  c.clip(sea);
  bloom(c, -23, -104, 175, 49, jade, .75, 9);
  bloom(c, -67, -9, 214, 102, deep, .87, 13);
  bloom(c, -131, 141, 78, 111, C.membrane, .62, 5);
  bloom(c, 37, 106, 160, 123, night, .88, 18);
  bloom(c, 99, 143, 154, 103, jade, .38, 11);
  line(c, crest, wash(ice, .6), 18);
  line(c, "M-191 -41C-108 -61 -129 -123 -61 -101C10 -70 12 -128 103 -79Q148 -48 207 -86", ice, 2.6);
  c.restore();
  line(c, crest, ice, 3);
  fill(c, "M-135 -87C-93 -116 -137 -165 -140 -132C-125 -143 -122 -118 -131 -114Q-155 -105 -166 -75Q-128 -125 -135 -87M-76 -115C-59 -117 -62 -151 -51 -150C-42 -151 -44 -142 -50 -141Q-59 -140 -58 -118ZM-18 -130Q-9 -139 4 -120L-23 -129", ice);
  fill(c, "M-127 -101Q-107 -104 -95 -138Q-92 -107 -127 -101M-80 -126Q-71 -107 -48 -129Q-58 -114 -73 -113ZM-148 -99L-136 -95Q-150 -95 -152 -89Z", white);
  line(c, "M-121 -100Q-91 -123 -93 -144M-138 -103Q-120 -117 -131 -128M-89 -154Q-81 -169 -71 -167M-51 -122Q-36 -139 -14 -126", wash(white, .93), 1.7);
  const rand = brushRandom(437);
  for (let i = 0; i < 325; i++) {
    const x = rand() * 385 - 195, y = -108 + .001 * x * x + (rand() - .5) * 108 + (i % 2 ? 0 : rand() * 261);
    const r = .6 + rand() ** 6 * 6.4;
    dot(c, x, y, r, wash(ice, .18));
    dot(c, x - r * .23, y - r * .47, .36 * r, wash(white, .8));
    if (r > 3) line(c, `M${x - r * .31} ${y + r * .88}q${r} ${r * .16} ${r * 1.18} ${-r * .81}`, wash(ice, .82), .85);
  }
}

function loose(c: Pen) {
  const rand = brushRandom(7);
  // Smaller heads drop back into the wash. Leave a gap between the free pairs of tails.
  for (const [x, y, a] of [[-130, -68, -.8], [-27, -67, -1.72], [-80, 120, -.32], [-128, 163, 1.49], [-77, -4, -1.83]]) {
    faded(c, .36, () => lipid(c, x, y, a, 5.6, 24, .6, y));
  }
  for (const [x, y, a, r] of [
    [-94, -72, -.65, 15], [-109, -33, 1.36, 12], [-4, -89, -2.91, 8],
    [-114, 37, 1.65, 15], [-88, 90, 1.89, 11], [-55, 170, -2.76, 16],
    [-58, -44, 3.11, 8], [-88, 23, -1.15, 6],
  ]) lipid(c, x, y, a, r, r * 3.6, .72 + rand() * .27, y * .63);
}

// The same twin tails as in the film, free to curl, or almost straight in the wall.
function lipid(c: Pen, x: number, y: number, a: number, r: number, length: number, light: number, seed: number, packed = false) {
  const tails = new Path2D(), bend = r * (packed ? .22 * Math.cos(seed) : .84 * Math.sin(seed));
  c.save();
  c.translate(x, y);
  c.rotate(a);
  for (const side of [-1, 1]) {
    const h = r * side * (packed ? .47 : .52);
    tails.moveTo(0, h);
    tails.bezierCurveTo(length * .6, h - bend, length * .63, h + bend * 1.7, length, h * (packed ? 1 : 1.34));
  }
  line(c, tails, wash("#63311a", .8), .72 * r);
  line(c, tails, mix("#bf6320", "#ffce35", light), .56 * r);
  line(c, tails, wash("#fff7ae", light), .24 * r);
  c.restore();
  dot(c, x, y, r, mix(deep, C.membrane, light));
  dot(c, x, y, .93 * r, mix(C.membrane, jade, light));
  dot(c, x - r * .08, y - r * .17, r * .73, mix("#1599c6", ice, light));
  if (packed && light > .7) {
    const rim = new Path2D();
    rim.arc(x, y, .74 * r, 3.4, 4.94);
    line(c, rim, wash(white, (light - .7) * 2.4), 1.25);
  }
  if (!packed) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    fill(c, "M-.81 -.24Q-.51 -1.01 .34 -.74Q-.31 -.68 -.81 -.24", white);
    line(c, "M.14 .84Q.56 .83 .76 .43", wash(ice, .8), .07);
    c.restore();
  }
}

function bubble(c: Pen) {
  c.save();
  c.translate(51, 54);
  c.scale(.922, .922);
  soft(c, 15, () => dot(c, 0, 0, 150, wash(jade, .64)));
  dot(c, 0, 0, 139, deep);
  dot(c, 0, 0, 130, "#83461b");
  // Where the section faces the light, gold wells up between the two rows.
  bloom(c, -76, -67, 46, 33, sun, .7, 11);
  bloom(c, 87, 53, 28, 45, flush, .52, 52);
  dot(c, 0, 0, 91, deep);
  inside(c);
  const rand = brushRandom(281);
  for (const [r, n] of [[133, 53], [88, 36]]) {
    for (let i = 0; i < n; i++) {
      const a = turn * (i + rand() * .1) / n, u = Math.cos(a), v = Math.sin(a);
      const light = .82 - .18 * u - .24 * v + .21 * (rand() - .5);
      const d = r + (rand() - .5) * 2;
      lipid(c, d * u, d * v, r > 110 ? a + Math.PI : a, 8.28, Math.abs(d - 110.5) - 1, clamp(light), i, true);
    }
  }

  c.globalCompositeOperation = "screen";
  soft(c, 6, () => {
    bloom(c, -74, -87, 61, 41, ice, .29, 18);
    bloom(c, -120, -35, 39, 35, jade, .28, 11);
    bloom(c, 95, 59, 48, 39, sun, .48, 45);
  });
  fill(c, "M-135 -45Q-115 -111 -55 -131Q-106 -107 -135 -45M68 124Q117 94 134 47Q118 101 68 124", wash(ice, .9));
  c.restore();
}

/** The water inside the wall, lit from above and by the oil below it. */
function inside(c: Pen) {
  c.save();
  c.beginPath();
  c.arc(0, 0, 89, 0, turn);
  c.clip();
  bloom(c, -46, -51, 86, 75, jade, .86, 13);
  bloom(c, -62, -63, 70, 64, ice, .82, 12);
  bloom(c, -30, 29, 63, 79, C.membrane, .78, 29);
  bloom(c, 17, -2, 67, 56, "#052039", .77, 26);
  bloom(c, 66, 51, 77, 47, jade, .9, 5);
  bloom(c, 56, 69, 49, 29, ice, .93, 19);
  // A hint of the film's uncut surface showing through the water.
  c.save();
  c.translate(-480, -262);
  c.globalAlpha = .13;
  membrane(c, 0, { unit: 4.8, pitch: .12, look: [0, 0, 0], spin: 2, bend: 1, cut: 99, glow: 0 });
  c.restore();
  const rand = brushRandom(36);
  for (let i = 0; i < 126; i++) {
    const x = 168 * rand() - 84, y = 168 * rand() - 84;
    dot(c, x, y, .4 + rand() ** 5 * 2.5, wash(ice, .19 + rand() * .42));
  }
  fill(c, "M35 64Q75 55 74 22Q56 44 42 43L51 47L26 55L48 52ZM-15 -70L7 -73L21 -68L12 -68L27 -63Q5 -69 -15 -70", wash(ice, .63));
  fill(c, "M-78 -2C-80 -45 -27 -87 7 -76L-8 -71Q-52 -61 -78 -2M24 76Q62 62 78 17Q76 61 24 76", wash(white, .85));
  fill(c, "M-62 -10C-56 -36 -33 -56 -14 -51Q-37 -37 -40 -25Q-55 -22 -62 -10M-54 0L-38 -17L-41 -6Z", wash(white, .75));
  line(c, "M-13 76Q36 74 55 44M-71 31Q-58 58 -37 63", wash(ice, .68), 1.6);
  c.restore();
}
