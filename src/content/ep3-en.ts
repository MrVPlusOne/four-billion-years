import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");
const proton = () => t("proton", "A hydrogen nucleus with a positive charge, written H⁺. In water this charge is passed among water molecules.");
const atp = () => t("ATP", "A small molecule that cells keep recycling. Splitting ATP into ADP and phosphate can drive other reactions. The cell then has to put ATP back together.");
const mito = (w = "mitochondrion") => t(w, "A cell's power station; a cell has hundreds or thousands of them. Each has two membranes, and everything in this episode happens on the inner one. It was once a bacterium that moved in, as episode 7 tells.");
const nadh = () => t("NADH", "A small molecule that carries electrons: it picks them up in the reactions that break food down and drops them off at the inner membrane of a mitochondrion.");
const chain = (w = "respiratory chain") => t(w, "A row of proteins in the inner membrane of a mitochondrion that pass electrons along one after another; the last one hands them to oxygen.");
const adp = () => t("ADP", "What is left of ATP once one phosphate has been used. The turbine puts a phosphate back on, and it is ATP again.");
const gradient = () => t("proton gradient", "A difference across the membrane. Both the concentration of protons and the voltage contribute to the energy available when a proton crosses back.");

export const ep3En: Episode = {
  number: 3, title: "Why You Breathe", subtitle: "A proton battery in a membrane", minutes: 50,
  opening: {
    title: "Ten kilos missing",
    html: `
<p>We left a little dam in the membrane at the end of episode 2. Every breath you take keeps it topped up. Before we go looking for the dam, step onto a bathroom scale. A few months have gone by and you are ten kilos lighter. Suppose those ten kilos were all fat, so we can set fluctuations in water weight aside.</p>
${bet("fatexits", "If someone had been collecting those ten kilos as you lost them, where should they have stood to catch the biggest share?", [
  { label: "By my skin, catching heat", reply: "Your skin certainly gives off heat. But warming the pan of the scale won't put the missing carbon atoms back on it." },
  { label: "By my muscles, where fat turns into muscle", reply: "Muscle can grow at the same time. It needs extra ingredients, including nitrogen. We're after the mass that actually left the body." },
  { label: "In the bathroom, catching sweat and urine", reply: "You really could recover some there. Another exit accounts for much more." },
  { label: "At my mouth and nose, catching my breath", reply: "You called it. This exit counts even on days when you never break a sweat." },
], `<p>Stand by the mouth. Of the original ten kilos, about 8.4 leave in carbon dioxide breathed out through the lungs. About 1.6 become water, which can leave in urine, sweat and the moisture in your breath.</p>
${sim("fatatoms", "Follow a carbon atom in orange. Weigh just the atoms that started in the fat, then include the oxygen you took in. Orange bars track the original mass, blue the mass added from the air. The two views use different scales.")}`)}
<p>The carbon dioxide itself can weigh about 28 kilos. Where did the rest of that weight come from? All those months you weighed yourself but probably never thought to weigh the oxygen going in. Put it on the scales too, and the books balance.</p>
<p>That settles where the atoms went. But some of the fat helped you climb a flight of stairs. Somehow, taking molecules apart raised your whole body off the ground. To see how that transaction worked, follow an electron.</p>`,
  },
  acts: [
    {
      title: "An electron takes the stairs",
      html: `
<p>A peanut will burn with a flame. The hot air rising from it gives you a pretty good idea where the energy went. Eat the peanut instead, and you can consume much the same ingredients, fat and oxygen, while the inside of your body stays pleasantly warm. The difference lies in what happens on the way.</p>
<p>Most of the carbon in fat is bonded to hydrogen. If the electrons in those bonds could move in with oxygen instead, they would sit much lower in energy, like a ball rolling from a shelf into a pit. But first they have to be nudged over a little hump, which is why the peanut in the bowl doesn't burst into flame. A flame shoves the electrons down all at once, and the heat it releases lights the next bit. Cells take another route: they bring the electrons down one step at a time.</p>
${sim("mitochondrion", "The circled mitochondrion has two membranes. Look along a fold of the inner one. Beside the turbine from episode 2 is the staircase our electron will take, the respiratory chain. The orange dots are protons.")}
${bet("breathwater", "Imagine putting a tiny identifying mark on an oxygen atom in the air you inhale. Your blood delivers it to a ${mito()}. When the ${chain()} first uses it, where does the mark turn up?", [
  { label: "In fresh carbon dioxide", reply: "Oxygen in, carbon dioxide out sounds like a neat exchange of passengers. The marked oxygen takes a different trip." },
  { label: "In fresh water", reply: "You called it. The oxygen accepts electrons and joins with protons in water." },
  { label: "In newly stored fat", reply: "Body water can take part in all sorts of reactions later. We're watching the first handoff at the end of the chain." },
], `<p>In water. As the fat is broken down, some reactions remove carbon from small molecules and release carbon dioxide. Others hand electrons to small carriers. One carrier, ${nadh()}, arrives loaded with electrons at the inner membrane of a mitochondrion. The carbon you breathe out and the oxygen you breathe in have different jobs in this story.</p>`)}
<p>A series of molecules along the membrane can accept electrons and pass them on. Together they make the ${chain()}. A handoff can take an electron a little further downhill in energy. At certain stations, that drop is coupled to something that needs a push. A positively charged ${proton()} can be moved to the far side of the membrane, even when that side is already crowded with them.</p>
${sim("electronsteps", "Follow the route from NADH. Distance across means order of handoff, height represents available energy. Three pumps move protons out along this route. Only one electron is drawn. Oxygen collects several at the end.")}
<p>In the figure, each time the blue dot (the electron) drops a stage, an orange dot (a proton) beside it is pushed uphill and out across the membrane. At the final station oxygen takes delivery. One oxygen molecule takes four electrons in all and combines with four protons to make two molecules of water.</p>
<p><strong>Breaking the electron's descent into stages lets the cell spend part of the drop on pumping protons while the rest dissipates as heat.</strong> Follow the electron all the way to water and its trip is over. What good are those extra protons on the far side?</p>`,
    },
    {
      title: "What's left when the lights go out?",
      html: `
<p>The inner membrane of a ${mito()} is a remarkably good insulator. Pump positive charges to the outer side and that face becomes more positive, the inner face more negative. Both the crowding and the voltage give protons a reason to cross back. This is the ${gradient()}.</p>
<p>The turbine from episode 2 sits in that membrane. Protons returning through it move a rotor round in little steps. Pockets at the other end of the shaft change shape as it turns. They take up ${adp()} and phosphate, bring them together and release the freshly made ${atp()}. A muscle protein pulling one filament past another on your way upstairs can now spend that ATP.</p>
${bet("darkatp", "Spinach chloroplasts have turbines too. Switch off the light so light-driven electron flow stops. Suppose there's already a big enough difference in acidity across the membrane. Can the turbine still make ATP?", [
  { label: "None at all in the dark", reply: "Light usually supplies the energy that keeps the difference up. The dam may already be holding a reserve." },
  { label: "A burst, then it stops", reply: "You called it. That little burst gives away the hiding place of the energy." },
  { label: "It can keep going indefinitely", reply: "Every proton that returns spends some of the difference. Nothing here is putting it back." },
], `<p>A burst of ATP appears in the dark. A difference in acidity means different proton concentrations. Give the membrane that difference in advance and the protons can turn the rotor. As the difference runs down, the burst ends.</p>`)}
${story("Spending the money later", `<p>In 1961 Peter Mitchell proposed that an electrically charged membrane could stand between electron transfer and ATP synthesis. Many biochemists were looking for an energy-rich chemical intermediate, something one reaction could physically hand to the next. Mitchell's proposal made a striking prediction. Separate the two operations in time, keep the difference across the membrane, and the second operation should still work.</p><p>In 1966 André Jagendorf and Ernesto Uribe got that burst of ATP from spinach chloroplasts in the dark. Mitchell pursued his work at a laboratory in a converted country house in Cornwall and received the 1978 Nobel Prize in Chemistry for his theory. A state of an entire membrane could do the job people had been trying to assign to one elusive molecule.</p>`)}
<p><strong>The pump charges the membrane, and the turbine can draw on the charge later.</strong> That opens up quite different ways for the turbine to slow down. If all you could see was the ATP meter, could you tell them apart?</p>`,
    },
    {
      title: "Two ways to send the same needle down",
      html: `
<p>Take charge of a small patch of membrane. On the left is the pump, in the middle the turbine. On the right there's a little gate, normally shut. There's plenty of fuel and oxygen, and plenty of material for making ATP. At first the pump sends protons out as fast as the rotor passes them back, like a dam that generates power while water keeps flowing in.</p>
${bet("leakoxygen", "Open a way for protons to slip back without turning the turbine. ATP output will fall. What will oxygen use do once things settle down?", [
  { label: "Fall with it", reply: "A broken pump could send both needles down. This switch changes the way back for protons." },
  { label: "Stay the same", reply: "It would if the pump ran at a fixed speed. Until now it has been pushing against a load." },
  { label: "Speed up", reply: "You called it. Give protons an easy route home and the outward pump meets less resistance." },
], `<p>Oxygen use speeds up. Why? Try it yourself on the desk below, and watch which way a proton takes home.</p>`)}
${sim("respiration", "Three states of the same membrane: normal, the end of the chain blocked, and the bypass open. Compare each gauge only with its own normal reading. The heat gauge counts only the heat from the bypass.")}
<p>Block the far end of the chain and the electrons have nowhere to go. The waiting carriers fill, so the pump stops. The stored gradient turns the rotor a little longer, then that, too, runs down. This is the kind of failure cyanide causes in respiration. There can be oxygen all around a cell that can no longer use it. On the desk the oxygen meter drops first, then ATP follows.</p>
<p>Open the bypass instead. Now some returning protons miss the turbine. With a smaller difference to pump against, the chain can pass electrons faster and use oxygen faster. The ATP return per unit of fuel falls and more energy is given off as heat. In the 1930s a compound that makes membranes leaky to protons, dinitrophenol, was sold for weight loss. People died from overheating. Splitting the two jobs of the machinery apart like this is called ${t("uncoupling", "Electron transport continues to release energy while less of that energy goes through ATP synthase.")}.</p>
${bet("brownheater", "A cold newborn has a limited ability to make heat by shivering. Brown fat is packed with mitochondria. Which switch do those mitochondria have for just such an occasion?", [
  { label: "Fit an extra row of turbines", reply: "Extra turbines could give extra capacity for making ATP. The urgent need here is heat." },
  { label: "Open a controlled proton bypass", reply: "You called it. The little gate you just tried comes in handy here." },
  { label: "Shut the chain down altogether", reply: "That would stop the pump, but also cut the supply of energy to this heater." },
], `<p>Open the bypass. Brown-fat mitochondria have a protein called UCP1 in their inner membrane. Signals triggered by cold can open a route back for protons. The tissue goes on consuming fuel and oxygen, and the blood can carry the heat away to the rest of the body. Hibernating mammals draw on this kind of heater as they wake up.</p>`)}
<p><strong>The same proton gradient can turn a turbine to make ATP or, given a route around the turbine, warm a body.</strong> Now picture an Earth with neither bodies nor lungs, and hardly any oxygen in the air. Where could electrons go then?</p>`,
    },
    {
      title: "Somebody else's exhaust",
      html: `
<p>Why oxygen, of all things? Because the drop from the electrons in food down to oxygen is especially long, so there is especially much energy to take out on the way. Other destinations work too. Some microbes hand electrons to nitrate, for example. What matters for getting work done is a suitable donor and acceptor with a difference between them. Oxygen happens to offer us an excellent deal.</p>
<p>It took a long time for that last stop to become readily available. Put two things in front of a sunlit leaf, a glass of water and a supply of carbon dioxide. The leaf uses both. In due course oxygen gas comes out.</p>
${bet("leafoxygen", "Where were the two atoms in a newly released oxygen molecule just before the leaf put them together?", [
  { label: "In CO₂. Remove the carbon and O₂ is left", reply: "The letters certainly work out. Try marking the atoms so we can see where they go." },
  { label: "In water", reply: "You called it. The trail leads back to the glass of water." },
  { label: "One in water, one in CO₂", reply: "Both ingredients are used in photosynthesis. The machinery that gives off oxygen draws on just one of them." },
], `<p>Both came from water. There is a heavier isotope of oxygen. It behaves almost identically in chemistry but an instrument can tell it apart. Label the water with heavy oxygen and the fresh oxygen gas carries the mark. Try moving the label.</p>
${sim("oxygentracer", "Stars mark heavy oxygen. Look at freshly released gas, before exchanges of oxygen atoms between carbon dioxide and water complicate the picture.")}`)}
<p>Cyanobacteria were releasing oxygen long before there were leaves. The electrons in water are hard to prise out. Light sets off transfers among molecules that make the overall uphill journey possible. Water gives up electrons and protons, and oxygen atoms leave paired off as O₂. Turn the picture round and your respiratory chain is handing electrons back to oxygen to make water again. Different machinery runs the two journeys. Sunlight keeps the bargain going.</p>
<p>At first the oxygen being made could react with dissolved iron and other materials before much of it built up in the air. Rocks record a lasting rise in atmospheric oxygen around 2.4 billion years ago. For many creatures already making a living without it, oxygen was trouble. Some of its reaction products damage proteins and other molecules. A creature that could deal with this damage and use oxygen as an electron acceptor had a rich new opportunity.</p>
<p><strong>The electron destination that keeps your dam full today was once another organism's waste.</strong> There's a leaf on the windowsill and you've just taken another breath. Something we had to read out of ancient rocks is still going on between you.</p>`,
    },
  ],
  ending: {
    title: "Freeze the rotor",
    html: `<p>Step back onto the bathroom scale. You could now put a mark at either end of a breath. Carbon dioxide going out carries carbon from fat. Oxygen coming in takes the electrons. Their journey gives the pumps the energy to charge a membrane, and the turning rotor supplies the next ATP your muscle can spend.</p>
<p>That turbine is assembled from dozens of protein parts. The shape of each is written in DNA. How does a string of letters become a machine? Next episode: <strong>Information</strong>.</p>`,
  },
  keep: "The oxygen you breathe accepts electrons from food, their journey charges a membrane, and the return flow of protons drives the turbine that makes ATP.",
  caveats: [
    { kind: "estimate", text: "The 84/16 split is a mass balance for complete oxidation of a representative triglyceride, allocating its own oxygen atoms on average. Oxygen exchanges between body water and carbon dioxide, so this is not an itinerary for each oxygen atom. Changes in scale weight also include water and other tissues." },
    { kind: "simplified", text: "The staircase takes the route from NADH. Complexes I, III and IV contribute to the proton difference by different mechanisms. Not every electron handoff pumps a proton. The heights are schematic." },
    { kind: "simplified", text: "The desk assumes abundant fuel, oxygen and ADP. Pumping slows with back-pressure, and return flux increases with the gradient. ATP here comes only from this membrane and excludes glycolysis. Power dissipated through the bypass depends on both flux and gradient. Ordinary respiration also gives off heat that isn't shown." },
    { kind: "simplified", text: "The membrane is so thin that separating only a little charge gives a substantial voltage; the liquid on either side stays close to electrically neutral overall." },
    { kind: "mainstream", text: "Both voltage and pH difference contribute to the proton motive force. Their proportions vary across membranes. The spinach experiment used an imposed pH difference and yielded a temporary burst." },
    { kind: "estimate", text: "About 2.4 billion years ago dates a sustained atmospheric rise, not the first biological oxygen production or the arrival of modern oxygen levels. ATP synthase subunit types and total copies are different counts and vary among organisms." },
  ],
  sources: [
    "Meerman R, Brown AJ (2014). When somebody loses weight, where does the fat go? <i>BMJ</i> 349:g7257. (Mass balance for ten kilos of fat.)",
    "Nelson DL, Cox MM (2017). <i>Lehninger Principles of Biochemistry</i>, 7th ed., chs. 19–20. (Electron transfer, proton motive force, photosynthesis and the fate of oxygen.)",
    "Mitchell P (1961). Coupling of phosphorylation to electron and hydrogen transfer by a chemi-osmotic type of mechanism. <i>Nature</i> 191:144–148. Nobel Prize in Chemistry 1978, Peter Mitchell, Biographical. (The proposal and the Cornwall laboratory.)",
    "Jagendorf AT, Uribe E (1966). ATP formation caused by acid-base transition of spinach chloroplasts. <i>PNAS</i> 55:170–177. (ATP in the dark.)",
    "Grundlingh J, Dargan PI, El-Zanfaly M, Wood DM (2011). 2,4-Dinitrophenol (DNP): A weight loss agent with significant acute toxicity and risk of death. <i>Journal of Medical Toxicology</i> 7:205–212. (Uncoupling and overheating.)",
    "Cannon B, Nedergaard J (2004). Brown adipose tissue: function and physiological significance. <i>Physiological Reviews</i> 84:277–359. (UCP1 and thermogenesis.)",
    "Ruben S, Randall M, Kamen M, Hyde JL (1941). Heavy oxygen (O¹⁸) as a tracer in the study of photosynthesis. <i>Journal of the American Chemical Society</i> 63:877–879. (Tracing oxygen from water.)",
    "Lyons TW, Reinhard CT, Planavsky NJ (2014). The rise of oxygen in Earth's early ocean and atmosphere. <i>Nature</i> 506:307–315. (Geochemical evidence for oxygenation.)",
  ],
};
