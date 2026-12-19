import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const proton = (w = "proton") => t(w, "A hydrogen nucleus with a positive charge, written H⁺. In water this charge is passed constantly from one water molecule to another.");
const atp = (w = "ATP") => t(w, "Adenosine triphosphate, the cell's universal energy currency. Splitting ATP into ADP and phosphate releases energy to drive other reactions; the cell then has to put it back together.");
const mito = (w = "mitochondrion") => t(w, "A cell's power station; one cell holds hundreds or thousands of them. Each has two membranes, and everything in this episode happens on the inner one. It was once a bacterium that moved in, as episode 7 tells.");
const nadh = (w = "NADH") => t(w, "A small molecule that carries electrons: it loads up during the reactions that break food down and unloads at the inner membrane of a mitochondrion.");
const chain = (w = "respiratory chain") => t(w, "A row of proteins embedded in the inner membrane of a mitochondrion that pass electrons along one after another; the last one hands them to oxygen.");
const adp = (w = "ADP") => t(w, "What is left of ATP once one phosphate has been spent. The turbine presses a phosphate back on, turning it into ATP again.");
const gradient = (w = "proton gradient") => t(w, "The combined push of a concentration difference and a voltage across a membrane, both urging protons to flow back.");
const uncoupling = (w = "uncoupling") => t(w, "Electrons still run downhill and release energy, but protons bypass the turbine, so little of that energy makes ATP and most goes straight into heat.");

export const ep3En: Episode = {
  number: 3,
  title: "The Membrane Battery",
  subtitle: "How do food and every breath keep it charged?",
  minutes: 50,

  opening: {
    title: "Ten kilos missing",
    html: `
<p>At the end of episode 2 we saw that almost every living thing keeps a "proton dam" in a membrane: protons flow back through a little turbine, spinning it to make ${atp()}. You may already be wondering what any of that has to do with breathing.</p>
<p>Start with something closer to home. Suppose you exercise for a few months, step onto the bathroom scale, and find you are ten kilos lighter. To keep the books clean, suppose those ten kilos were pure fat, setting water weight aside.</p>
${bet(
  "fatexits",
  "How did most of those ten kilos of fat actually leave your body?",
  [
    { label: "Turned into heat and radiated from your skin", reply: "Your skin certainly gives off heat when you exercise. But heat cannot carry away carbon atoms; the missing mass on the scale still has to go somewhere." },
    { label: "Turned into muscle", reply: "Muscle can grow at the same time, but building muscle needs extra ingredients such as nitrogen. Here we are tracking the ten kilos that left the body." },
    { label: "Left in sweat and urine", reply: "A small share really does leave that way, but a much bigger exit is elsewhere." },
    { label: "Breathed out through your nose and mouth", reply: "You called it. Even if you never broke a sweat over those months, most of the fat still left in your breath." },
  ],
  `<p>You breathed most of it out. Of the original ten kilos of fat, about 8.4 kilos left through your lungs as carbon dioxide. The remaining 1.6 kilos or so became water, leaving in urine, sweat and the moisture in your breath.</p>
${sim("fatatoms", "As fat is broken down, its orange carbon atoms leave in carbon dioxide through your lungs. Switch below to compare the fat alone with the total once inhaled oxygen is included.")}
<p>Click "Include oxygen" in the figure. Ten kilos of fat produce roughly 28 kilos of carbon dioxide and about 11 kilos of water. Where did the extra weight come from? From the roughly 29 kilos of oxygen you breathed in over those months. The carbon and hydrogen in fat changed partners with the oxygen you inhaled. Nobody puts air on the bathroom scale, so the books only balance once you count it.</p>`,
)}
<p>That settles where the atoms went, but not how the energy reached your muscles. Those ten kilos of fat powered you up countless flights of stairs, and from episode 2 you know your muscles spent ${atp()} spun out by the turbine on the proton dam. So: <strong>how do the fat you eat and the oxygen you breathe keep that dam full?</strong> Stop following carbon atoms now; follow a single electron instead, and trace the energy it gives up all the way to ${atp()}.</p>`,
  },

  acts: [
    {
      title: "An electron takes the stairs",
      html: `
<p>Hold a lighter to a peanut and it flares up with flame and hot smoke and burns down to a charred lump. Chew and swallow the same peanut, and your body consumes the very same fat and oxygen to make carbon dioxide and water, yet your temperature stays right around 37 °C. The starting point and the finish line are almost identical, but the road between them could not be more different.</p>
<p>The difference is what happens to the electrons. In fat, carbon atoms are bonded to long rows of hydrogen atoms, and those bonds hold high-energy electrons. Given the chance, those electrons would much rather move in with oxygen, where their energy is far lower, like a ball rolling from a high shelf into a pit. The peanut in the bowl does not burst into flame on its own only because the electrons first need a nudge over a small hump.</p>
<p>A flame is brute force: heat shoves the electrons over the hump and they plunge to the bottom all at once, dumping the whole drop as heat that lights the next molecule. A cell cannot light a fire inside itself. Instead it builds a staircase of carriers, each pulling on electrons a little harder than the last, so the electron steps down one drop at a time and releases a small parcel of energy at each step to do useful work. How does a cell get over that first hump without a flame? Episode 5 shows how enzymes help.</p>
<p>Where is this staircase built? Inside the cell's ${mito("mitochondria")}. A single cell often holds hundreds or thousands of them. Each ${mito()} has two membranes, and the inner one folds inward to pack in a huge surface area. The ${atp()}-making turbine from episode 2 and the electron staircase sit side by side in that inner membrane.</p>
${sim("mitochondrion", "Enlarging one mitochondrion shows its outer membrane and folded inner membrane. Zooming into one fold shows the electron staircase beside the turbine. The orange dots are protons.")}
<p>The staircase is called the ${chain()}: a row of proteins that hand electrons from one to the next. Now imagine your blood has just delivered a fresh load of oxygen to a ${mito()}.</p>
${bet(
  "breathwater",
  `Suppose you could put a tiny mark on an oxygen atom you just inhaled. Your blood carries it to a ${mito()}. The moment the ${chain()} uses it, where does your mark show up first?`,
  [
    { label: "In freshly made carbon dioxide", reply: "Oxygen in, carbon dioxide out sounds like a neat swap of seats. Follow the marked atom and it leads somewhere else." },
    { label: "In freshly made water", reply: "You called it. It picks up electrons and protons and becomes part of water." },
    { label: "In newly stored fat", reply: "Water's oxygen can join other reactions later on, but we are watching the exact moment the respiratory chain hands off its load." },
  ],
  `<p>It turns up in water, not in carbon dioxide.</p>
<p>When a cell breaks down fat, it splits the job in two. One set of enzymes strips carbon atoms off bit by bit and releases them as carbon dioxide to be breathed out. Another set pulls high-energy electrons out of the bonds and loads them onto small electron carriers. The main carrier, ${nadh()}, floats over to the inner membrane of a ${mito()} and hands its cargo to the first step of the stairs.</p>
<p>So the carbon you breathe out and the oxygen you breathe in are doing two separate jobs: the carbon leaves on its own track, while the oxygen waits at the bottom of the staircase for electrons.</p>`,
)}
<p>The 11 kilos of water we counted at the start are what's left after subtracting the water used along the way. Water and carbon dioxide keep joining up and coming apart in your body, so an oxygen atom that first lands in water can later leave in your breath as part of carbon dioxide.</p>
<p>Now watch that electron at the top of the stairs. As it passes from station to station along the ${chain()}, each handoff drops it a little lower in energy. But how does an electron dropping in energy physically push a ${proton()} across a membrane?</p>
<p>The secret is in the proteins that form the stairs. Three of the large stations embedded in the inner membrane double as pumps. A protein is not a rigid lump; it is a folded tangle of thousands of charged and polar atoms. When a negatively charged electron arrives and then leaves for the next station, that shift in charge tugs on the protein's structure and clicks it into a new shape. As it shifts, a proton channel inside it opens toward the inner side, grabs a ${proton()}, then closes on the inside and opens to the far side to let that ${proton()} go: like a turnstile that clicks forward only when an electron pays the fare. The energy the electron gives up by falling downhill pays directly to push ${proton("protons")} uphill onto the crowded outer side.</p>
<p>The three pumping stations do not all use the exact same hardware: some change shape to push ${proton("protons")} across as just described, while at another, a small carrier molecule ferries electrons and ${proton("protons")} across the membrane together, and the station takes the electrons and lets the ${proton("protons")} go on the far side. Either way, the result is the same: at each of these three stations, part of the electron's drop moves ${proton("protons")} out across the membrane.</p>
${sim("electronsteps", "Height shows the electron’s energy on its way from NADH to oxygen. The close-up sketches how a change of shape can pump protons across the membrane at complexes I and IV (complex III works differently).")}
<p>At the bottom of the stairs, the spent electrons have nowhere left to go unless something with a strong pull takes them off the chain. That is oxygen's job: every oxygen molecule (O₂) takes four electrons and joins with four ${proton("protons")} to form two molecules of water. Without oxygen clearing electrons off the bottom step, the whole staircase backs up and the pumps grind to a halt.</p>
<p><strong>Breaking the electron's fall into steps lets the cell spend its big drops on pumping protons out across the membrane instead of losing everything at once as heat.</strong> But how does a pile of protons outside a membrane turn into ${atp()} your muscles can actually spend?</p>`,
    },
    {
      title: "The dam stays full in the dark",
      html: `
<p>The answer is the membrane itself: piling protons on one side turns the whole membrane into a charged battery.</p>
<p>Why is a pile of ${proton("protons")} stored energy? Because the inner membrane of a ${mito()} is a tight insulator: positively charged ${proton("protons")} can hardly leak back through it on their own. As the respiratory chain keeps pumping ${proton("protons")} out, the outer side becomes both more crowded and more positively charged, while the inner side becomes sparser and more negative. Two forces now press those outer ${proton("protons")} back toward the inside: crowding urges them from the fuller side to the emptier one (a concentration difference), and opposite charges pull positive ${proton("protons")} toward the negative interior (a voltage). Together, they build up a head of pressure like water backed up behind a dam: the ${gradient()}.</p>
<p>That is the dam from the end of episode 2. Now the reservoir is full, how does it actually make ${atp()}? The membrane leaves ${proton("protons")} only one easy way home: through ${atp()} synthase, the protein turbine from episode 2. It has two main parts: a spinning rotor ring buried in the membrane and a stationary head poking into the inner side, linked by a lopsided central shaft.</p>
<p>Remember the slots around the rotor? The fixed part beside the ring has two separate channels. At the entry, a ${proton()} from the crowded outside cancels an empty slot’s negative charge, letting it swing into the oil of the membrane. After almost a full turn it reaches the exit and releases the ${proton()} inside. With so few ${proton("protons")} there to refill it, the slot is unlikely to swing back into the oil. All that random jostling now favours one direction.</p>
<p>As the ring turns, the crooked shaft spins inside the head. Three ${atp()}-making pockets sit around that shaft, and as the crooked lobe sweeps round, it forces each pocket through the same three shapes in turn: open, to take in ${adp()} and phosphate; clamped shut, so the two join into ${atp()}; then pried wide open to let the finished ${atp()} go. Surprisingly, the joining is the easy part: the clamped pocket grips its new ${atp()} so tightly that most of the shaft's work goes into forcing the pocket open to release it. The energy of the falling electron has been handed off step by step: from electron drop, to proton pressure, to a turning shaft, and finally into fresh ${atp()} the cell can spend. When you climb stairs, the proteins pulling filaments inside your muscles spend that freshly made ${atp()}.</p>
${sim("turbine", "The shaft from the rotor turns inside the fixed head. In the enlarged view, follow the top pocket as it takes in ADP and phosphate, closes, then opens to let ATP go.", { view: "head" })}
<p>A muscle motor has a pocket too, and when it catches a molecule of ${atp()}, the motor's head lets go of the filament. As the motor snaps off the last phosphate, the pocket changes shape around the two pieces, ${adp()} and phosphate, tipping the head back for another pull. The head grips the filament a little further along and swings back, tugging the filament with it.</p>
<p>The three-stage relay (electrons downhill, protons pumped out, protons rushing back to spin a turbine) sounds roundabout. Why doesn't the cell just use the electron's drop to make ${atp()} directly? Because that energy comes out in several small drops at three different pumps, not in neat ATP-sized pieces. Turning them all into one proton pressure lets a single turbine spend it, and the pile can be topped up and drawn on at different times. That makes sense, but how could you prove the energy is really stored in the whole membrane, rather than handed over by some hidden energy-rich molecule?</p>
<p>Plant leaves have chloroplasts fitted with the same kind of membrane and turbine, except sunlight drives their electron flow to pump ${proton("protons")}. One quick reminder: acidity in water is simply how concentrated ${proton("protons")} are: more acidic means more ${proton("protons")}.</p>
${bet(
  "darkatp",
  "Put spinach chloroplasts in total darkness so light-driven electron flow stops completely. If we artificially set up a big enough difference in acidity across their membrane beforehand, can the turbine still make ATP?",
  [
    { label: "None at all in the dark", reply: "Sunlight usually keeps the difference topped up. But what if the dam is already full?" },
    { label: "A burst of ATP, then it stops", reply: "You called it. That brief burst in the dark gives away where the energy was hiding." },
    { label: "It keeps making ATP indefinitely", reply: "Every proton that flows back spends a bit of the difference. With no pump refilling the dam, it eventually runs dry." },
  ],
  `<p>A burst of ${atp()} appears in complete darkness. A difference in acidity is a difference in ${proton()} concentration across the membrane. Charge the membrane in advance, and ${proton("protons")} will rush through the turbine, turn the rotor and turn out ${atp()} with no light and no electrons moving at all. Once the difference runs down, the burst stops.</p>`,
)}
${story(
  "Spending the money later",
  `<p>In 1961 the British biochemist Peter Mitchell proposed an idea that struck many colleagues as bizarre: nothing chemical needed to be handed from electron transfer to ${atp()} synthesis, just an electrically charged membrane sitting between them. Biochemists at the time were busy hunting for that elusive high-energy intermediate, and many dismissed Mitchell's proposal.</p>
<p>Yet Mitchell's theory made a sharp prediction: preserve the difference across the membrane, shut off electron flow, and the ${atp()}-making half should still run on its own. In 1966 André Jagendorf and Ernesto Uribe ran the dark-spinach experiment you just bet on, giving the prediction strong support. By then Mitchell had left his university post and set up his own laboratory in a restored country house in Cornwall; in 1978 he won the Nobel Prize in Chemistry for the theory. The missing intermediate people had searched for wasn't a molecule at all; it was the state of an entire membrane.</p>`,
)}
<p><strong>The pump charges the membrane, and the turbine can draw on that charge later.</strong> Because charging and discharging are two separate machines linked only by the proton dam, there are two completely different ways to slow the turbine down and cut ${atp()} output.</p>`,
    },
    {
      title: "Jam the pump, or punch a hole in the dam",
      html: `
<p>Picture a small patch of inner ${mito("mitochondrial")} membrane with three things built into it: on the left, the oxygen-using proton pump (the respiratory chain); in the middle, the ${atp()} turbine; on the right, a small gate that is normally shut. Fuel, oxygen and raw materials for ${atp()} are all plentiful. In normal running, the turbine lets ${proton("protons")} back in at the exact rate the pump pushes them out, keeping the dam topped up.</p>
<p>Now flip the switch on the right.</p>
${bet(
  "leakoxygen",
  "Open that right-hand gate so protons can leak back into the inner side without going through the turbine. ATP output will certainly drop. What happens to oxygen use once the system settles into its new steady state?",
  [
    { label: "It slows down too", reply: "If the pump itself broke, oxygen use and ATP would drop together. Here we changed the protons' return path." },
    { label: "It stays much the same", reply: "It would if the pump ran at one fixed speed. Until now, though, it has been pushing against a full dam." },
    { label: "It actually speeds up", reply: "You called it. Once protons leak back, the pressure drops, the pump meets less resistance, and it runs faster." },
  ],
  `<p>Oxygen use actually speeds up. Why?</p>`,
)}
${sim("respiration", "Three states of the same membrane: normal, the end of the chain blocked, and the proton bypass open. Vertical ticks mark the normal readings; the heat gauge counts only the extra heat from the bypass.")}
<p>Those two faults behave in opposite ways:</p>
<p><strong>Jamming the end of the chain (like cyanide).</strong> Click "Block chain". Electrons can no longer be handed to oxygen at the last station, so the whole chain backs up like a jammed conveyor belt and the pump halts. The ${proton("protons")} already piled up outside keep the turbine spinning for a brief moment until the dam empties, and then it stops too. That is why cyanide kills so quickly: your blood is full of oxygen, yet your cells cannot unload electrons onto it. On the gauges, oxygen use drops first and ${atp()} follows right behind.</p>
<p><strong>Opening a proton bypass (uncoupling).</strong> Now click "Open bypass". The pump is fine, but the dam has a hole in it: ${proton("protons")} rush back inside without turning the turbine. With the outside pressure lower, the pump no longer has to push uphill against a full dam, like pumping air into a leaking tyre. Electrons race down the chain, burning fuel and oxygen even faster than normal; yet with fewer protons passing through the turbine, little ${atp()} is made and most of the energy spills straight out as heat. As protons slip back through the gate, collisions spread that energy among the molecules around them. All that extra jostling warms the surroundings.</p>
<p>Splitting electron transport from ${atp()} synthesis like this is called ${uncoupling()}. In the 1930s a compound called dinitrophenol (DNP), which makes membranes leaky to ${proton("protons")}, was sold as a diet pill. It burned fat furiously, and killed people from runaway overheating.</p>
${bet(
  "brownheater",
  "A cold newborn cannot yet generate much heat by shivering. Babies carry pads of \"brown fat\" around the neck and back, packed with mitochondria. When the baby gets cold, which switch do those mitochondria flip?",
  [
    { label: "Install extra rows of turbines", reply: "More turbines would raise ATP capacity, but what the baby urgently needs right now is heat." },
    { label: "Open a controlled proton bypass", reply: "You called it. The same little gate that looked like a fault becomes a built-in heater." },
    { label: "Briefly shut down the respiratory chain", reply: "Shutting the chain down stops the pump and cuts off the energy supply for making heat." },
  ],
  `<p>They open a controlled proton bypass. Brown-fat ${mito("mitochondria")} carry a built-in protein called UCP1 in their inner membrane. Cold signals open UCP1, letting ${proton("protons")} stream back without turning the turbine. Fuel and oxygen burn faster, turning each mitochondrion into a tiny space heater whose warmth the blood carries around the body. Hibernating mammals use the same heater to warm back up when they wake.</p>`,
)}
<p>When you're cold, nerve endings release a messenger that fits a protein called a receptor on the surface of a brown fat cell. The receptor passes the signal inside, and the cell breaks down some of its stored fat. The fatty acids released help switch on UCP1 in the inner membrane of the mitochondria.</p>
<p><strong>The same proton gradient can spin a turbine to make ATP or, sent around the turbine, warm a body directly.</strong> Either way, the whole setup keeps running only because oxygen is waiting at the bottom of the stairs to take the electrons. Turn the clock back a few billion years, though, and Earth had no animals, no lungs and almost no oxygen in the air. Where did all that oxygen come from?</p>`,
    },
    {
      title: "Long ago, oxygen was waste",
      html: `
<p>First, why oxygen of all elements? Because oxygen pulls on electrons unusually hard: the drop from food down to oxygen is especially long, so a cell can extract an unusually large amount of energy from each meal. Oxygen is not the only option: plenty of microbes hand electrons to substances like nitrate instead. Any pair of donor and acceptor with a big enough drop between them can pump protons; oxygen just happens to offer an exceptionally good deal.</p>
<p>Still, Earth did not start out stocked with it. Put a glass of water and a stream of carbon dioxide in front of a green leaf in the sun. The leaf takes in both, and before long it releases oxygen gas (O₂).</p>
${bet(
  "leafoxygen",
  "Take a fresh molecule of oxygen (O₂) just released by that leaf. Where were its two oxygen atoms a moment earlier?",
  [
    { label: "In carbon dioxide: strip off the carbon and O₂ is left", reply: "The letters in the formula certainly line up. Tag the atoms, though, and the trail leads somewhere else." },
    { label: "In water: the leaf split water apart", reply: "You called it. Follow the tag back and both atoms come from the glass of water." },
    { label: "One from water, one from carbon dioxide", reply: "Photosynthesis uses both ingredients, but the machinery that releases oxygen draws on only one of them." },
  ],
  `<p>Both came from water. Scientists proved this with a clever trick: oxygen has a slightly heavier isotope that behaves almost identically in chemistry but shows up clearly in an instrument. Put that heavy oxygen into the water, and the fresh oxygen gas carries the tag; put the tag on carbon dioxide instead, and the fresh oxygen gas comes out unmarked.</p>
${sim("oxygentracer", "Stars mark heavier oxygen atoms. Switch which input is tagged and watch the freshly released O₂ (ignoring later oxygen exchange between water and carbon dioxide).")}`,
)}
<p>Why go to the trouble of splitting water? Because a leaf needs high-energy electrons to turn carbon dioxide into sugar, and water is the most abundant electron source on Earth. Think of the high-energy electrons in the bonds between carbon and hydrogen in that peanut. In carbon dioxide, oxygen has drawn the electrons towards itself, so making those carbon–hydrogen bonds again means giving electrons back to carbon. The catch is that water's electrons are already sitting at the bottom of the staircase, so prising them back uphill costs a lot of energy. Sunlight pays that bill.</p>
<p>Inside a chloroplast, a green molecule called chlorophyll absorbs light, and the energy kicks one of its electrons up to a high step. The electron drops a few steps along a chain of molecules, helping to pump ${proton("protons")}, then gets a second lift from light at another patch of chlorophyll, high enough to help make sugar. A protein machine beside the first chlorophyll splits water to replace the missing electron, releasing ${proton("protons")} and leaving oxygen atoms to pair off as O₂.</p>
<p>Put the two side by side and they are mirror images. Photosynthesis spends sunlight to haul electrons uphill out of water, dumping oxygen as a byproduct. Your respiratory chain hands electrons back to oxygen to remake water, cashing that stored energy back out. Different machinery runs each direction, and sunlight keeps the whole cycle turning.</p>
${sim("electronenergy", "Height shows the energy of the blue electrons. The arrows show the overall change, leaving out the steps in between.")}
<p>Green leaves did not invent this; bacteria called cyanobacteria did it long before plants existed. At first the oxygen they released reacted right away with dissolved iron and other materials in the sea, so little built up in the air. Some of the material made by photosynthesis lay buried in seafloor mud, out of reach of the oxygen that would have gone into breaking it down. For oxygen to build up in the air, its supply had to outrun what living things, rocks and seawater could take up. Chemical records in rock show that around 2.4 billion years ago, oxygen finally began to accumulate steadily in the atmosphere.</p>
<p>For countless organisms already making a living in an oxygen-free world, this was a toxic spill: reactive forms of oxygen damage proteins and other molecules. Yet organisms that evolved ways to guard against that damage, and to use oxygen as the bottom step for their electrons, turned the crisis into a windfall, extracting far more energy from the same food than they could without it.</p>
<p><strong>The electron destination that keeps your dam full today began as another organism's waste.</strong> A leaf on the windowsill has been soaking up sun all day, and your lungs just drew another breath: a relay that began more than two billion years ago is still running between the two of you.</p>`,
    },
  ],

  ending: {
    title: "Freeze the rotor",
    html: `<p>Step back onto the bathroom scale, and you can now trace the whole chain in one breath. The carbon dioxide going out carries away carbon from your fat; the oxygen coming in catches spent electrons at the bottom of the respiratory chain and becomes water. As electrons step downhill, their drops at three pumping stations push protons outside the inner membrane; crowded, positively charged protons then rush back through the only open channel, turning the turbine's shaft to squeeze ${adp()} and phosphate into the ${atp()} your muscles spend.</p>
<p>That turbine is built from dozens of protein parts, and the shape of every one of them is written in DNA. Between a string of letters and a machine lies a set of rules for copying and reading. Next episode: <strong>Four Letters</strong>.</p>`,
  },

  keep: "The oxygen you breathe catches food's electrons at the bottom of the respiratory chain, their descent clicks protein pumps to push protons across the membrane, and protons rushing back through the turbine turn its shaft to squeeze out ATP.",

  caveats: [
    { kind: "estimate", text: "The 84/16 split is a mass balance for complete oxidation of a representative triglyceride, allocating its own oxygen atoms on average. Oxygen exchanges between body water and carbon dioxide, so this is not an itinerary for each oxygen atom. Changes in scale weight also include water and other tissues." },
    { kind: "simplified", text: "The staircase takes the route from NADH. Complexes I, III and IV contribute to the proton difference by different mechanisms: complexes I and IV couple electron transfer to conformational proton pumping, whereas complex III moves protons by carrying them with electrons via ubiquinone (the Q cycle). Not every electron handoff pumps a proton. The heights are schematic." },
    { kind: "simplified", text: "The desk assumes abundant fuel, oxygen and ADP. Pumping slows with back-pressure, and return flux increases with the gradient. ATP here comes only from this membrane and excludes glycolysis. Power dissipated through the bypass depends on both flux and gradient. Ordinary respiration also gives off heat that isn't shown." },
    { kind: "simplified", text: "The membrane is so thin that separating only a little charge gives a substantial voltage; the liquid on either side stays close to electrically neutral overall." },
    { kind: "mainstream", text: "Both voltage and pH difference contribute to the proton motive force. Their proportions vary across membranes. The spinach experiment used an imposed pH difference and yielded a temporary burst." },
    { kind: "estimate", text: "About 2.4 billion years ago dates a sustained atmospheric rise, not the first biological oxygen production or the arrival of modern oxygen levels. ATP synthase subunit types and total copies are different counts and vary among organisms." },
    { kind: "simplified", text: "The rotor view unfolds the two channels and shows only the concentration difference. It uses eight slots as in animal mitochondria. The head view groups the continuous changes into three steps and leaves out the smaller movements within each step." },
  ],

  sources: [
    "Kühlbrandt W (2019). Structure and mechanisms of F-type ATP synthases. <i>Annual Review of Biochemistry</i> 88:515–549. (The rotor, shaft and three pockets)",
    "Meerman R, Brown AJ (2014). When somebody loses weight, where does the fat go? <i>BMJ</i> 349:g7257. (Mass balance for ten kilos of fat.)",
    "Nelson DL, Cox MM (2017). <i>Lehninger Principles of Biochemistry</i>, 7th ed., chs. 5, 19–20. (Muscle motors, electron transfer, proton motive force, photosynthesis and the fate of oxygen.)",
    "Mitchell P (1961). Coupling of phosphorylation to electron and hydrogen transfer by a chemi-osmotic type of mechanism. <i>Nature</i> 191:144–148. Nobel Prize in Chemistry 1978, Peter Mitchell, Biographical. (The proposal and the Cornwall laboratory.)",
    "Jagendorf AT, Uribe E (1966). ATP formation caused by acid-base transition of spinach chloroplasts. <i>PNAS</i> 55:170–177. (ATP in the dark.)",
    "Grundlingh J, Dargan PI, El-Zanfaly M, Wood DM (2011). 2,4-Dinitrophenol (DNP): A weight loss agent with significant acute toxicity and risk of death. <i>Journal of Medical Toxicology</i> 7:205–212. (Uncoupling and overheating.)",
    "Cannon B, Nedergaard J (2004). Brown adipose tissue: function and physiological significance. <i>Physiological Reviews</i> 84:277–359. (UCP1 and thermogenesis.)",
    "Ruben S, Randall M, Kamen M, Hyde JL (1941). Heavy oxygen (O¹⁸) as a tracer in the study of photosynthesis. <i>Journal of the American Chemical Society</i> 63:877–879. (Tracing oxygen from water.)",
    "Lyons TW, Reinhard CT, Planavsky NJ (2014). The rise of oxygen in Earth's early ocean and atmosphere. <i>Nature</i> 506:307–315. (Geochemical evidence for oxygenation.)",
  ],
};
