import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story } = markup("en");


export const ep3En: Episode = {
  number: 3,
  title: "The Membrane Battery",
  subtitle: "How do food and every breath keep it charged?",
  minutes: 50,

  opening: {
    title: "Ten kilos missing",
    html: `
<p>You’ve been topping up the proton dam from episode 2 every day. To see what’s gone into it, step onto the bathroom scale.</p>
<p>After months of exercise, you’re ten kilos lighter. To keep the arithmetic simple, suppose you lost exactly ten kilos of fat, setting changes in water weight aside.</p>
${bet(
  "fatexits",
  "How did most of those ten kilos of fat actually leave your body?",
  [
    { label: "Turned into heat and radiated from your skin", reply: "Your skin certainly gives off heat when you exercise. But heat cannot carry away carbon atoms; the missing mass on the scale still has to go somewhere." },
    { label: "Turned into muscle", reply: "Muscle can grow at the same time, but building muscle needs extra ingredients such as nitrogen. Here we are tracking the ten kilos that left the body." },
    { label: "Left in sweat and urine", reply: "A small share really does leave that way, but a much bigger exit is elsewhere." },
    { label: "Breathed out through your nose and mouth", reply: "You called it. Even if you never broke a sweat over those months, most of the fat still left in your breath." },
  ],
  `<p>You breathed most of it out. Count just the atoms in the original ten kilos of fat. About 8.4 kilos of them left through your lungs in carbon dioxide. The remaining 1.6 kilos or so ended up in water, leaving in urine, sweat and the moisture in your breath.</p>
${sim("fatatoms", "As fat is broken down, its orange carbon atoms leave in carbon dioxide through your lungs. Switch below to compare the fat alone with the total once inhaled oxygen is included.")}
<p>Now count the oxygen too. Ten kilos of fat plus about 29 kilos of oxygen, breathed in a little at a time, yield roughly 28 kilos of carbon dioxide and a net gain of 11 kilos of water. Cells make water and use it along the way, so we’ve subtracted one from the other. Who thinks to weigh the air on the bathroom scale?</p>`,
)}
<p>Those ten kilos of fat powered you up countless flights of stairs. Your muscles spent ATP with every step, and the little turbine that makes it runs on a difference in protons across a membrane. <strong>How do the fat you eat and the oxygen you breathe keep that dam full?</strong></p>`,
  },

  acts: [
    {
      title: "An electron takes the stairs",
      html: `
<p>Oxygen in, carbon dioxide out. It sounds as though the oxygen went for a ride through your body and picked up a carbon atom on the way.</p>
<p>Pick a molecule of oxygen you just inhaled. Imagine putting a tiny mark on one of its two atoms. Your blood carries it to one of the little power stations inside a cell, a mitochondrion.</p>
${bet(
  "breathwater",
  "The instant the mitochondrion uses that oxygen, where does your mark show up first?",
  [
    { label: "In freshly made carbon dioxide", reply: "Oxygen in, carbon dioxide out sounds like a neat swap of seats. Follow the marked atom and it leads somewhere else." },
    { label: "In freshly made water", reply: "You called it. It picks up electrons and protons and becomes part of water." },
    { label: "In newly stored fat", reply: "Water's oxygen can join other reactions later on, but we are watching the exact moment the oxygen is used." },
  ],
  `<p>In water. Oxygen waits at the foot of a long staircase to collect electrons. Each oxygen molecule (O₂) takes four electrons and combines with four protons to form two molecules of water.</p>
<p>That word “first” matters. Water and carbon dioxide keep joining up and coming apart in your body, so an oxygen atom that lands in water can later leave in your breath as part of carbon dioxide.</p>`,
)}
<p>How does that breath help you get energy out of food? Take a peanut. Hold a flame to it and it flares up, leaving a charred lump. Eat a peanut instead, and your cells use up the fat and oxygen too, yet your temperature stays right around 37 °C.</p>
<p>In fat, the bonds linking carbon atoms to hydrogen hold high-energy electrons. Given the chance, those electrons would much rather move in with oxygen, where their energy is far lower, like a ball rolling from a high shelf into a pit. The peanut in the bowl doesn’t burst into flame on its own because there’s a hump to get over first.</p>
<p>In a flame, heat gives the necessary shove. Energy pours out as heat and sets neighbouring molecules alight. A cell can’t light a fire inside itself. It builds a staircase so that electrons can come down a step at a time, releasing a little energy at each drop to do useful work. How does the cell clear that first hump without a flame? We’ll come back to the peanut and the enzymes that help in episode 5.</p>
<p>A single cell often holds hundreds or thousands of mitochondria. How do you fit a whole staircase inside something that small?</p>
${sim("mitochondrion", "Enlarging one mitochondrion shows its outer membrane and folded inner membrane. Zooming into one fold shows the electron staircase beside the turbine. The orange dots are protons.")}
<p>All those folds in the inner membrane make room for many staircases and turbines side by side. The staircase is called the respiratory chain, a row of proteins that hand electrons from one to the next. What keeps the electrons moving down the stairs? By and large, the further down they go, the stronger the pull from the next carrier.</p>
<p>When a cell breaks down food, it splits the job in two. Carbon atoms come off bit by bit and go into carbon dioxide. High-energy electrons from the bonds get loaded onto little carriers. One of them, NADH, delivers its cargo to the first step.</p>
<p>As the electrons travel down the chain, three stations use some of the energy they give up to pump protons out across the inner membrane. How can a falling electron push a proton uphill?</p>
${sim("electronsteps", "Height shows the electron’s energy. In the close-up of the first station, follow the orange proton.")}
<p>Oxygen clears electrons off the bottom step. Cut off the oxygen and the last station has nowhere to send its electrons. The rest of the chain backs up behind it, and the pumps grind to a halt.</p>
<p><strong>Breaking the electron's fall into steps lets the cell spend its big drops on pumping protons out across the membrane instead of losing everything at once as heat.</strong> But how does a pile of protons outside a membrane turn into ATP your muscles can actually spend?</p>`,
    },
    {
      title: "Lights out",
      html: `
<p>For years biochemists were on the trail of a missing molecule. Many thought it must pick up energy from the respiratory chain and deliver it to the machine that makes ATP. Nobody could find it.</p>
<p>In 1961 the British biochemist Peter Mitchell suggested the energy might lie in the difference between the two sides of the membrane. Many colleagues found the idea outlandish. How could you tell which picture was right?</p>
<p>A spinach leaf offered a way to find out. The membranes inside its chloroplasts carry little ATP turbines too. Normally, sunlight drives the flow of electrons that powers the proton pumps. One thing to know about protons in water is that the more of them there are, the more acidic the water is.</p>
${bet(
  "darkatp",
  "In a 1966 experiment with spinach chloroplasts, one side of the membrane was acidic and the other alkaline. It was pitch dark, so light-driven electron flow had stopped. Could the turbines still make ATP?",
  [
    { label: "None at all in the dark", reply: "Sunlight usually keeps the difference topped up. But what if the dam is already full?" },
    { label: "A burst of ATP, then it stops", reply: "You called it. That brief burst in the dark gives away where the energy was hiding." },
    { label: "It keeps making ATP indefinitely", reply: "Every proton that flows back spends a bit of the difference. With no pump refilling the dam, it eventually runs dry." },
  ],
  `<p>A burst of ATP appeared in total darkness. The difference in acidity meant there were more protons on one side of the membrane. They flowed through the turbines, turning the rotors until the difference ran too low to drive them.</p>
<p>Back in a mitochondrion, charged protons can hardly cross the inner membrane on their own. As the respiratory chain pumps them out, the outer side gets more crowded with protons and more positive than the inside. Two forces now press the protons back in. They tend to spread from the more crowded side to the less crowded one, and their positive charge draws them towards the negative interior. Together, the concentration difference and the voltage build up pressure like water behind a dam. That’s the proton gradient driving the turbine in episode 2.</p>
<p>The three pumps collect unequal amounts of energy from the electrons. It doesn’t arrive in neat ATP-sized parcels. Store it all in the same difference across the membrane and the turbine can spend it at its own pace.</p>
${story(
  "Spending the money later",
  `<p>Mitchell’s idea came with a prediction. If the difference across the membrane could drive ATP production even without electron transport, there was no need for the elusive intermediate molecule. André Jagendorf and Ernesto Uribe’s spinach experiment gave that prediction strong support.</p>
<p>By then Mitchell had left his university post and set up his own laboratory in a restored country house in Cornwall. In 1978 he won the Nobel Prize in Chemistry for his theory.</p>`,
)}
<p><strong>The pump charges the membrane, and the turbine can draw on that charge later.</strong></p>`,
)}
<p>Let’s open up the little turbine from episode 2, ATP synthase. A lopsided shaft links the rotor ring buried in the membrane to a stationary head on the inside. The head has three pockets, each making one ATP per turn. Which part takes the most work?</p>
${sim("turbine", "Keep an eye on the contents of the circled pocket at the top as the crooked shaft turns past it.", { view: "head" })}
<p>Surprisingly, the ingredients, ADP and phosphate, join quite readily. Getting the product out is the hard part. The pocket grips the new ATP so tightly that much of the shaft’s work goes into prising it open.</p>
<p>When you climb stairs, a motor protein in your muscles catches that ATP in a pocket of its own and lets go of the filament it’s pulling. Splitting off the last phosphate cocks the motor’s head for another stroke. It grips the filament further along and swings back, tugging the filament with it.</p>
<p>What if protons found a way back that missed the turbine altogether?</p>`,
    },
    {
      title: "Inside a munitions factory",
      html: `
<p>During the First World War, workers in French munitions factories were exposed to a chemical used in making explosives, 2,4-dinitrophenol (DNP). Only later did people work out what it did inside a cell. DNP can ferry protons straight across the inner membrane of a mitochondrion, bypassing the turbine.</p>
${bet(
  "leakoxygen",
  "As more protons take the bypass, the same amount of fuel buys less ATP. What happens to the rate at which the workers’ bodies use oxygen?",
  [
    { label: "It slows down too", reply: "If the pump itself broke, oxygen use and ATP would drop together. Here we changed the protons' return path." },
    { label: "It stays much the same", reply: "It would if the pump ran at one fixed speed. Until now, though, it has been pushing against a full dam." },
    { label: "It actually speeds up", reply: "You called it. Once protons leak back, the pressure drops, the pump meets less resistance, and it runs faster." },
  ],
  `<p>Oxygen use speeds up. As protons leak back, the pumps have less pressure to work against. Electrons move down the chain faster, using up more oxygen at the end.</p>
<p>Take a patch of that membrane, with the respiratory chain on the left, the turbine in the middle and a small gate standing in for the bypass on the right. There’s plenty of fuel, oxygen and material for making ATP. Open the bypass and compare oxygen use with ATP made per second.</p>
${sim("respiration", "The first membrane is sealed. The challenge adds a small leak. Each dashed line marks a starting rate in this model (100%).")}
<p>When protons take the bypass, electron transport comes loose from ATP production. This is called uncoupling. Blocking the end of the chain is different. Cyanide, for instance, stops electrons reaching oxygen. Even with plenty in the blood, cells can’t use it.</p>`,
)}
${bet(
  "brownheater",
  "A cold newborn cannot yet generate much heat by shivering. Babies carry pads of \"brown fat\" around the neck and back, packed with mitochondria. When the baby gets cold, which switch do those mitochondria flip?",
  [
    { label: "Install extra rows of turbines", reply: "More turbines would raise ATP capacity, but what the baby urgently needs right now is heat." },
    { label: "Open a controlled proton bypass", reply: "You called it. The same little gate that looked like a fault becomes a built-in heater." },
    { label: "Briefly shut down the respiratory chain", reply: "Shutting the chain down stops the pump and cuts off the energy supply for making heat." },
  ],
  `<p>They open a controlled proton bypass. Brown-fat mitochondria carry a built-in protein called UCP1 in their inner membrane. Cold signals open UCP1, letting protons stream back without turning the turbine. The energy in the gradient escapes as heat. Each mitochondrion becomes a tiny heater, and the blood carries the warmth around the body. Hibernating mammals use the same heater to warm back up when they wake.</p>
<p>When you're cold, nerve endings release a messenger that fits a protein called a receptor on the surface of a brown fat cell. The receptor passes the signal inside, and the cell breaks down some of its stored fat. The fatty acids released help switch on UCP1 in the inner membrane of the mitochondria.</p>
<p>Where does the heat come from? Protons taking the bypass do no work on the turbine. Collisions spread their energy among nearby molecules. That extra jostling is heat.</p>
<p>The baby can turn the bypass off. The factory workers had no such control. Some grew thin, others sweated heavily and ran dangerously high temperatures. In 1933 doctors at Stanford reported using DNP for weight loss. By 1934 an estimated 100,000 or more Americans had taken it. Some died of overheating. The drug was later withdrawn from the US market.</p>
<p><strong>The energy in a proton gradient can power ATP production or warm the body.</strong></p>`,
)}
<p>Turn the clock back a few billion years. Earth had no animals, no lungs and almost no oxygen in the air. Where did the oxygen at the end of your respiratory chain come from in the first place?</p>`,
    },
    {
      title: "A leaf on the windowsill",
      html: `
<p>Give a plant on your windowsill a glass of water. A leaf in the sun takes in carbon dioxide from the air and water from the roots. Before long it’s giving off oxygen gas (O₂).</p>
${bet(
  "leafoxygen",
  "Take a fresh molecule of oxygen (O₂) just released by that leaf. Where were its two oxygen atoms a moment earlier?",
  [
    { label: "In carbon dioxide: strip off the carbon and O₂ is left", reply: "The letters in the formula certainly line up. Tag the atoms, though, and the trail leads somewhere else." },
    { label: "In water: the leaf split water apart", reply: "You called it. Follow the tag back and both atoms come from the glass of water." },
    { label: "One from water, one from carbon dioxide", reply: "Photosynthesis uses both ingredients, but the machinery that releases oxygen draws on only one of them." },
  ],
  `<p>Both came from water. Oxygen has a slightly heavier isotope that behaves almost identically in chemical reactions but is easy for an instrument to spot. That gave scientists a way to follow the atoms.</p>
${sim("oxygentracer", "Stars mark heavier oxygen atoms. Switch which input is tagged and watch the freshly released O₂ (ignoring later oxygen exchange between water and carbon dioxide).")}
<p>Why go to the trouble of splitting water? Think of the high-energy electrons in the bonds between carbon and hydrogen in that peanut. In carbon dioxide, oxygen has drawn the electrons towards itself. To make sugar out of carbon dioxide, the leaf has to give electrons back to carbon so it can bond with hydrogen again. Water is a ready source of electrons, but oxygen grips them tightly there too. Prising them away costs a lot of energy. Sunlight pays that bill.</p>
<p>Chlorophyll, the green pigment in chloroplasts, absorbs sunlight. Two groups of chlorophyll molecules work in relay. When each sends an electron on its way, what fills the gap?</p>
${sim("electronenergy", "Height shows electron energy on the route from water toward sugar. Zoom in to see just the water-splitting side.")}
<p>Water supplies a replacement electron to the first group. The second picks one up from the chain between them. That gives the leaf high-energy electrons to help it make sugar. When you eat, electrons from food run downhill along your respiratory chain, releasing energy your cells can use.</p>`,
)}
<p>Long before green leaves existed, bacteria called cyanobacteria were already releasing oxygen through photosynthesis. At first the oxygen they released reacted right away with dissolved iron and other materials in the sea, so little built up in the air. Some of the material made by photosynthesis lay buried in seafloor mud, out of reach of the oxygen that would have gone into breaking it down. For oxygen to build up in the air, its supply had to outrun what living things, rocks and seawater could take up. Chemical records in rock show that around 2.4 billion years ago, oxygen finally began to accumulate steadily in the atmosphere.</p>
<p>For many organisms already making a living without oxygen, this was a toxic spill. Reactive forms of oxygen damage proteins and other molecules. Yet some organisms evolved ways to guard against the damage and use oxygen to take electrons off their hands.</p>
<p>Why is oxygen such a good deal? Plenty of microbes still hand electrons to other molecules, such as nitrate. Any big enough drop can supply useful energy. Oxygen pulls unusually hard on electrons, so the drop from food to oxygen is especially long, yielding a rich return on the same meal.</p>
<p><strong>The electron destination that keeps your dam full today began as another organism's waste.</strong> The leaf on the windowsill has been soaking up sun all day. You just drew a breath. How does that relay, more than two billion years old, get you up a stair?</p>`,
    },
  ],

  ending: {
    title: "Freeze the rotor",
    html: `<p>Step back onto the bathroom scale. Now lift one foot. Oxygen from your last breath collects electrons at the bottom of the respiratory chain. On the way down, the electrons powered three pumps that moved protons out across the membrane. The protons that take the turbine route back turn its shaft. Three pockets open and close in turn, releasing ATP for your muscles to spend.</p>
<p>Dozens of protein parts fit together to make that turbine, yet the instructions for making the parts are just a string of DNA letters. How does a cell read them? Next episode: <strong>Four Letters</strong>.</p>`,
  },

  keep: "As electrons fall from food to the oxygen you breathe, they power pumps that move protons across a membrane, and protons flowing back through a turbine turn its shaft to release ATP.",

  caveats: [
    { kind: "estimate", text: "The 84/16 split is a mass balance for complete oxidation of a representative triglyceride, allocating its own oxygen atoms on average. Oxygen exchanges between body water and carbon dioxide, so this is not an itinerary for each oxygen atom. Changes in scale weight also include water and other tissues." },
    { kind: "simplified", text: "The staircase takes the route from NADH. Complexes I, III and IV contribute to the proton difference by different mechanisms: complexes I and IV couple electron transfer to conformational proton pumping, whereas complex III moves protons by carrying them with electrons via ubiquinone (the Q cycle). Not every electron handoff pumps a proton. The heights are schematic." },
    { kind: "simplified", text: "The factory reports describe the workers’ symptoms. The change in oxygen use is inferred from later human measurements and the mechanism of uncoupling. The membrane model assumes abundant fuel, oxygen and ADP. Pumping slows with back-pressure, and return flux increases with the gradient. ATP here comes only from this membrane and excludes glycolysis. Power dissipated through the bypass depends on both flux and gradient. Ordinary respiration also gives off heat that isn't shown." },
    { kind: "simplified", text: "The membrane is so thin that separating only a little charge gives a substantial voltage; the liquid on either side stays close to electrically neutral overall." },
    { kind: "mainstream", text: "Both voltage and pH difference contribute to the proton motive force. Their proportions vary across membranes. The spinach experiment used an imposed pH difference. In a leaf, light normally maintains the gradient." },
    { kind: "estimate", text: "About 2.4 billion years ago dates a sustained atmospheric rise, not the first biological oxygen production or the arrival of modern oxygen levels. ATP synthase subunit types and total copies are different counts and vary among organisms." },
    { kind: "simplified", text: "The rotor view unfolds the two channels and shows only the concentration difference. It uses eight slots as in animal mitochondria. The head view groups the continuous changes into three steps and leaves out the smaller movements within each step." },
  ],

  sources: [
    "Kühlbrandt W (2019). Structure and mechanisms of F-type ATP synthases. <i>Annual Review of Biochemistry</i> 88:515–549. (The rotor, shaft and three pockets)",
    "Meerman R, Brown AJ (2014). When somebody loses weight, where does the fat go? <i>BMJ</i> 349:g7257. (Mass balance for ten kilos of fat.)",
    "Nelson DL, Cox MM (2017). <i>Lehninger Principles of Biochemistry</i>, 7th ed., chs. 5, 19–20. (Muscle motors, electron transfer, proton motive force, photosynthesis and the fate of oxygen.)",
    "Mitchell P (1961). Coupling of phosphorylation to electron and hydrogen transfer by a chemi-osmotic type of mechanism. <i>Nature</i> 191:144–148. Nobel Prize in Chemistry 1978, Peter Mitchell, Biographical. Royal Swedish Academy of Sciences, Press release (1978). (The debate, proposal and Cornwall laboratory.)",
    "Jagendorf AT, Uribe E (1966). ATP formation caused by acid-base transition of spinach chloroplasts. <i>PNAS</i> 55:170–177. (The pH difference in spinach chloroplasts.)",
    "Perkins RG (1919). A study of the munitions intoxications in France. <i>Public Health Reports</i> 34:2335–2374. ATSDR (2021). <i>Toxicological Profile for Dinitrophenols</i>, ch. 2. (Factory workers in France and human oxygen consumption.)",
    "Phillips L, Singer MA (2013). Peripheral neuropathy due to dinitrophenol used for weight loss: something old, something new. <i>Neurology</i> 80:773–774. (Workers’ symptoms, estimated US use and withdrawal.)",
    "Grundlingh J, Dargan PI, El-Zanfaly M, Wood DM (2011). 2,4-Dinitrophenol (DNP): A weight loss agent with significant acute toxicity and risk of death. <i>Journal of Medical Toxicology</i> 7:205–212. (Uncoupling, the Stanford weight-loss study and overheating.)",
    "Cannon B, Nedergaard J (2004). Brown adipose tissue: function and physiological significance. <i>Physiological Reviews</i> 84:277–359. (UCP1 and thermogenesis.)",
    "Ruben S, Randall M, Kamen M, Hyde JL (1941). Heavy oxygen (O¹⁸) as a tracer in the study of photosynthesis. <i>Journal of the American Chemical Society</i> 63:877–879. (Tracing oxygen in photosynthesis.)",
    "Lyons TW, Reinhard CT, Planavsky NJ (2014). The rise of oxygen in Earth's early ocean and atmosphere. <i>Nature</i> 506:307–315. (Geochemical evidence for oxygenation.)",
  ],
};
