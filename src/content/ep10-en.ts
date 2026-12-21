import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, paper, sim, story, t } = markup("en");

const TRACHEA = (w = "tracheae") => t(w, "The branching air tubes that carry oxygen from small openings in the body right up to the tissues in most insects.");

export const ep10En: Episode = {
  number: 10,
  title: "Mice and Elephants",
  subtitle: "How do big bodies feed every cell and shed heat?",
  minutes: 45,

  opening: {
    title: "An insect the size of an elephant",
    html: `
<p>In science fiction, ants grow as big as houses. In real life even the heaviest insects weigh about a hundred grams, as much as a small apple. To see what might stand in the way of getting bigger, a team of researchers looked at the base of a beetle’s leg.</p>
<p>Beetles have no lungs. Air enters through holes along the sides of the body and travels down ever finer tubes, the ${TRACHEA()}, right up to the muscles. The tube to the hind leg has to squeeze through the same opening as the nerves and tendons.</p>
<p>In 2007 the team X-rayed four species of darkling beetle of different sizes.</p>
${bet(
  "beetle-leg",
  "In the smallest species the air tube took up 2% of the area of that opening. How much did it take up in the largest?",
  [
    { label: "Less than 2%, with a wider opening", reply: "The wider opening does make more room. The tube has a claim on that room too." },
    { label: "Still about 2%", reply: "Scale everything up in proportion and the tube would indeed take the same share." },
    { label: "Nearly a fifth", reply: "You called it." },
  ],
  `<p>Nearly a fifth, 18%. The opening widened, but the tube widened faster. ${paper("The team also found", "10.1073/pnas.0611544104", "Kaiser et al., PNAS 2007")} that air tubes took up a larger share of the whole body in bigger beetles.</p>
<p>Episode 9 left us wondering how oxygen reaches cells deep inside a big body. In a small insect, oxygen diffuses down the tubes nearly ten thousand times faster than it would through water. But the rule from episode 2 still holds. Double the distance and diffusion takes four times as long. A bigger beetle needs more oxygen and has further to send it.</p>
<p>A wider tube doesn't speed up any one oxygen molecule, but more can travel side by side. The muscle keeps using up oxygen at its end, so the richer the air outside, the bigger the difference between the two ends and the more oxygen diffuses in each second.</p>
<p>Extend the trend from those four species and the tube would occupy 90% of the opening in a beetle about 16 centimetres long. For comparison, the authors pointed to the titan beetle, which can reach 17 centimetres.</p>
${sim("trachea", "The blue circle combines all the air tubes in the enlarged joint, leaving pink space for muscle, nerves and blood. Estimates extrapolate from four beetle species measured in 2007.")}
<p>Around 300 million years ago, in the late Carboniferous and early Permian, the air may have held over 30% oxygen (today it’s 21%). Dragonfly-like insects had wingspans of 60 to 70 centimetres, like a hawk’s. Richer air could allow narrower tubes. Some insects today grow larger in oxygen-rich air too.</p>
<p>Oxygen is just one possible limit. After birds took to the air around 150 million years ago, the size of the largest insects stopped tracking oxygen levels. Perhaps the sky now held things that ate them. Our own branch, the vertebrates, has another way to move oxygen over long distances. A pump drives oxygen-rich blood through pipes.</p>`,
)}
<p>Scale a small animal up to the size of an elephant without changing its proportions. What gives way first?</p>`,
  },

  acts: [
    {
      title: "What breaks when you scale up",
      html: `
<p>In 1638, in his last book, Galileo drew two bones: one from a small animal, the other from an animal three times bigger, and disproportionately thick. His reasoning: scale an animal up twice in every direction and its weight goes up eightfold (length times width times height), but the cross-section of its bones only goes up fourfold. To carry eight times the weight, the bone has to be thicker than plain scaling would make it. A giant built to human proportions would break its legs taking a step.</p>
<p>The same arithmetic of area and volume runs through everything a body does. Volume sets how many cells need feeding, watering and cooling; surface area sets how much can come in from outside and how much heat can get out. <strong>The bigger you are, the further surface area falls behind volume.</strong></p>
${bet(
  "elephant",
  "An elephant (4 tonnes) weighs two hundred thousand times as much as a mouse (20 grams). How many times as much energy does it burn in a day?",
  [
    { label: "Two hundred thousand times: same flesh, same burn", reply: "If every kilogram of flesh burned equally hot, yes. But…" },
    { label: "About ten thousand times", reply: "You called it." },
    { label: "About a thousand times", reply: "Right direction: big animals are much thriftier, but not quite that thrifty…" },
  ],
  `<p>About ten thousand times. In 1932 Max Kleiber in the United States compared animals from rats to steers and found that metabolic rate rises roughly as body mass to the power three-quarters. Two hundred thousand times heavier, the elephant burns only about ten thousand times as much; kilogram for kilogram, an elephant's flesh burns at one twentieth of a mouse's rate.</p>
${sim("scaling", "Drag from mouse to elephant. Compare the daily total, then the cost per kilogram. Each row has its own log scale, so equal distances mean equal factors. The tick marks the mouse. The animation shows up to 600 beats/min.")}
<p>Why three-quarters, and not the two-thirds you'd expect from surface area? One well-known idea says it comes from the delivery network itself: a branching network that must reach every cell while wasting as little effort as possible works out to three-quarters. In this model each tiny vessel at the end delivers about the same amount of oxygen. Longer routes tie up more blood on the way to each tip, so doubling body mass and blood volume buys fewer than twice as many tips. That idea is still argued over.</p>
<p>If an elephant burned fuel as fast per kilogram as a mouse, could it shed all that heat through the skin it has?</p>
${sim("scaling", "Switch between the two rates on the same elephant. Each row has its own log scale and the tick marks the mouse.", { view: "heat" })}
<p>Each square centimetre would have to shed dozens of times as much heat. The elephant would cook itself. As bodies get bigger, metabolism per kilogram has to slow down.</p>`,
)}
${bet(
  "beats",
  "A mouse’s heart beats much faster, but an elephant lives much longer. Whose heart beats more times in a lifetime?",
  [
    { label: "The mouse's, by far: it beats so fast", reply: "It beats fast, but its life is far shorter…" },
    { label: "The elephant's, by far: it lives so long", reply: "It lives long, but its heart is far slower…" },
    { label: "About the same, around a billion", reply: "You called it." },
  ],
  `<p>About the same, on the order of a billion. At about 600 beats a minute for two or three years, a mouse clocks up roughly 600 to 900 million beats. An elephant’s heart beats only about 30 times a minute, but over sixty or seventy years that adds up to about a billion.</p>
<p>A comparison by H. J. Levine put the average for a range of mammals at about 700 million, with a wide spread. Humans stand out at two to three billion. That doesn’t mean a heart comes with a fixed allowance of beats. Episode 12 looks at why some animals age so much faster than others.</p>`,
)}
<p>Every beat sends blood on its way. How does the oxygen you just breathed in catch a ride?</p>`,
    },
    {
      title: "Plumbing",
      html: `
<p>Take a breath. Episode 2 gave us two ways to get more surface area. You can flatten yourself, or tuck the surface inside. The air you just breathed in is touching that inner surface.</p>
<p>Your lungs are an upside-down tree. The windpipe splits in two, each branch splits in two again, and so on about 23 times, ending in roughly half a billion tiny air sacs called alveoli. Spread out, their inner surface is about the size of a badminton court, a membrane only about a thousandth of a millimetre thick, wrapped in capillary vessels. Remember the haemoglobin in episode 5? Oxygen crosses that thin wall, binds to the haemoglobin in red blood cells and rides back to the heart to be pumped round the body. Your blood vessels are a tree too: the aorta leaving the heart branches again and again, ending in billions of capillaries.</p>
${bet(
  "slow",
  "Blood rushes from the heart into the aorta at about 30 centimetres a second. How fast does it move in the capillaries?",
  [
    { label: "Faster: narrow pipes make the flow rush", reply: "Pinch the end of a hose and the water does spurt faster. But blood vessels aren't like that…" },
    { label: "About the same: the heart keeps pushing", reply: "The heart does keep pushing, so it seems it should. But…" },
    { label: "A thousand times slower, a fraction of a millimetre a second", reply: "You called it." },
  ],
  `<p>About 0.3 millimetres a second: a thousand times slower. Here's why: each capillary is tiny, but there are so many of them that their combined cross-section is about a thousand times the aorta's. The same amount of blood flowing through a "river" a thousand times wider has to move a thousand times slower.</p>
${sim("capillaries", "Imagine slicing across the vessels. The same volume flows through each side every second, spread over far more space on the right (typical resting values, openings not to scale).")}
<p>And that's exactly what's wanted. Blood spends a second or two in a capillary, plenty of time for oxygen to seep out: the nearby cells are only tens of micrometres away, and as episode 2 worked out, diffusion covers that in tens of milliseconds.</p>`,
)}
<p><strong>Pumps and pipes carry things over long distances, fast and at a cost. The last fraction of a millimetre is left to diffusion, slow and free.</strong> The circulation brings oxygen close enough for diffusion to finish the job.</p>
<p>In a few places there’s no long journey at all. The clear cornea at the front of your eye has no blood vessels. With your eyes open, oxygen from the air can diffuse straight in through the thin film of tears.</p>
<p>Who drew the plan for billions of capillaries? As we saw last time, the body has no blueprint. Watch the circled cell as the pressure difference between the two ends changes.</p>
${sim("vessels", "Taller columns mean higher pressure, red dots show direction only and deeper blue means more oxygen. Growth is sped up, widths stay fixed and oxygen supply depends on local flow, ignoring oxygen lost upstream.")}
<p>The clip was far away, yet the circled cell ran low on oxygen. Its nearest vessel was just as close as before. Once blood stopped flowing through it, less oxygen reached the cell.</p>
${story(
  "Tumours call too",
  `<p>In 1971 the American surgeon Judah Folkman proposed that a tumour that reaches a fraction of a millimetre starts starving in the middle, like the lump of cells without blood vessels in episode 2. To grow any bigger, it has to learn to call, and draw blood vessels to itself. It later turned out that many tumours do pour out VEGF. Today some cancer drugs work by blocking this signal. Episode 12 returns to these traitors inside the body.</p>`,
)}
<p>Once the pipes are in place, what keeps the supply from running too high or too low?</p>`,
    },
    {
      title: "Thermostats",
      html: `
<p>Picture a can of cola. Before you open it, think about the sugar already in your blood.</p>
${bet(
  "sugar",
  "How much glucose is dissolved in all the blood in your body right now?",
  [
    { label: "About a teaspoon, around 4 grams", reply: "You called it." },
    { label: "About a cupful, around 100 grams", reply: "A cupful sounds reasonable for a whole body. But the sugar you drink doesn’t all stay in your blood." },
    { label: "About a kilogram", reply: "Count all the fuel stored in your body and you’d easily pass a kilogram. Here we’re counting only glucose dissolved in blood." },
  ],
  `<p>About 4 grams, a teaspoon, for a healthy 70-kilogram adult before breakfast. A can of cola contains about 35 grams of sugar, eight or nine times that much. Yet after a drink, blood sugar usually rises for a while and comes back down within an hour or two. Where does the extra sugar go?</p>`,
)}
<p>Scattered through the pancreas are about a million small clusters of cells. When blood sugar rises, one kind of cell in them releases insulin.</p>
<p>Like BMP in episode 9, insulin has its own receptors. To get from the blood into a muscle or fat cell, sugar has to pass through special carrier proteins in the membrane, like doors. Without insulin, most of these doors are kept inside the cell. When insulin fits into its receptor, the cell moves the doors to its surface so more sugar can enter. In muscle and liver it is also linked into glycogen for storage. When blood sugar falls, another kind of cell in the pancreas releases glucagon, and the liver releases its stored sugar back into the blood.</p>
<p>This is a negative feedback loop, like a thermostat: too high, and it pulls down; too low, and it pushes up. <strong>The body is full of loops like this: body temperature, blood pressure, the salt and calcium in the blood, each with a set point and a way of pulling back to it.</strong> Physiologists call this homeostasis.</p>
${story(
  "A fourteen-year-old boy",
  `<p>Toronto, January 1922. In the case report, Leonard Thompson appears as L.T., a boy of 14. He weighed just 65 pounds when he was admitted. How could he be starving when he had so much sugar in his blood that it spilled into his urine?</p>
<p>Leonard had type 1 diabetes. His pancreas could release hardly any insulin. Brain cells can take up glucose without it, but most of the doors in muscle and fat cells stayed tucked away inside. Much of the sugar stayed in his blood.</p>
<p>Insulin usually tells the liver to ease off on releasing sugar after a meal. Without that signal, glucagon has the upper hand. The liver keeps pouring glucose into the blood. Fat is broken down for fuel and muscle is broken down to make more glucose.</p>
<p>The kidneys usually return the sugar they filter out to the blood. Now there was too much to carry back. Sugar left in the urine held water there too, just as the sugar in episode 8’s wrinkled peas drew water in. Doctors could buy time only by putting patients on near-starvation diets.</p>
<p>On 11 January Leonard received a pancreatic extract prepared by Frederick Banting and Charles Best. He was no better. On 23 January he received an extract purified by the biochemist James Collip. His blood sugar fell. Leonard said he felt stronger. He lived another 13 years.</p>`,
)}
<p>In type 1 diabetes, the cells that release insulin have been destroyed by the body's own immune system. In the more common type 2, the body grows "hard of hearing" to insulin, and the pancreas has to shout louder and louder. The same amount of insulin brings fewer doors to the surface of a muscle cell. At first the pancreas can make up the difference by releasing more, but once it can't keep up, blood sugar stays high. Both are broken loops: in one the call barely goes out, in the other it’s hard to hear.</p>
<p>In a study published in 1988, a Chicago team followed eight healthy people for 24 hours as glucose went into a vein at a constant rate. Every 15 minutes the researchers measured blood glucose and estimated how fast the pancreas was secreting insulin.</p>
${bet(
  "steady-glucose",
  "Plot blood glucose and the rate of insulin secretion over that day. What do the two lines look like?",
  [
    { label: "Both settle into flat lines", reply: "With a steady supply, it seems things should settle down once the body uses sugar as fast as it comes in." },
    { label: "Both climb steadily", reply: "There’s sugar coming in all day, so it’s easy to picture it piling up. The body is using it all day too." },
    { label: "Both rise and fall repeatedly", reply: "You called it." },
  ],
  `<p>Both rose and fell, at different rates. The pulses of insulin secretion came an average of 106 minutes apart. Blood glucose pulses were less frequent, averaging 208 minutes apart. About half the pulses of insulin secretion coincided with a glucose pulse.</p>
<p>What could set the lines swinging when the supply never changes? One possibility is a lag in the feedback loop. Insulin takes time to act. To see how a correction can come too late and overshoot, switch to a different setting, the response to a meal.</p>
${sim("glucose", "Each meal has as much sugar as a can of cola. The green band spans the model’s normal range of 3.9–7.8 mmol/L. Below, the blue line shows relative insulin activity.")}
${bridge(`<p>A shower with a long hot-water pipe: the water's too cold, so you turn the tap towards hot; the hot water takes ages to arrive, so you turn it further; by the time it gets there it's scalding, so you yank it back towards cold, and overshoot again. Delay plus too hard a hand makes things swing.</p>
<p>You learn to turn the tap gently and wait. Your body regulates blood sugar without any practice on your part. Several hormones and organs share the work, and delays alone rarely cause dangerous swings.</p>`)}`,
)}
<p>Burning that sugar in your cells gives off heat. When does a body need to hang on to it, and when does it need to get rid of it fast?</p>`,
    },
    {
      title: "Heat",
      html: `
<p>Picture a mouse and an elephant side by side in a cold wind. Heat escapes through the skin. The smaller the animal, the more skin it has per gram and the faster each gram loses heat. To stay warm it has to replace that heat as fast as it goes.</p>
${bet(
  "smallest",
  "How small can a warm-blooded animal (a mammal or a bird) be?",
  [
    { label: "0.1 grams, about a bee", reply: "Bees can warm up their thorax to fly, but they can't keep a steady body temperature. Warm-blooded animals can't get that small…" },
    { label: "About 2 grams, lighter than a coin", reply: "You called it." },
    { label: "About 20 grams, a small mouse", reply: "Quite a few warm-blooded animals are smaller than a mouse…" },
  ],
  `<p>About 2 grams. The smallest mammal, the Etruscan shrew, weighs about 1.8 grams, and the smallest bird, the bee hummingbird, about 2 grams. Their hearts can beat over a thousand times a minute, and they eat almost without stopping. At night hummingbirds go into a kind of power-saving mode: their body temperature drops and their heartbeat and breathing slow, so they can last through a night without food. Any smaller, and heat would pour out faster than they could eat and burn to replace it.</p>`,
)}
<p>Many tiny insects let their body temperature rise and fall with their surroundings. Freed of the need to keep warm around the clock, they can be less than a millimetre long. The cost of being warm-blooded is burning fuel all the time; the reward is running fast and thinking fast even on a cold day. If your body cooled with the air, many of the chemical reactions your muscles and nerves depend on would slow down too.</p>
<p>Babies are small too: per kilogram of body weight, a baby has two to three times as much skin as an adult, so it loses heat fast, and shivering does little to keep it warm. That's why babies carry so much brown fat, the fat from episode 3 that deliberately lets protons leak back and turns energy straight into heat.</p>
<p>Big animals have trouble shedding heat. Compare close relatives from different climates and the ones that live in the cold are often larger and rounder, with shorter ears and tails. The Arctic fox has small, rounded ears; the desert fennec fox has ears like two sails. A big, thin ear adds two broad surfaces of skin for very little extra weight. Warm blood passing just under that skin can give up heat to cooler air.</p>
<p>Now try a jackrabbit with two ears the same size, and send more blood through just one.</p>
${sim("ear-heat", "Red dots show blood flow, gold arrows show heat flow, and watts measure heat transferred per second. We set the blood flow in each ear and assume a body temperature of 39°C, modelling only steady convection in the shade.")}
<p>If the fox hears a rustle behind it, could that same blood carry a warning to its legs in time?</p>`,
    },
  ],

  ending: {
    title: "A flying stone",
    html: `
<p>A stone comes flying at your head. Pipes and hormones help keep your blood sugar and temperature steady, but wait minutes to react and the stone will have hit you. How do you dodge it in the blink of an eye?</p>
<p>Another danger comes from within. That warm, nourishing soup piped to every corner of your body is paradise for bacteria. Given the right conditions, the bacterium in episode 1 could double every twenty minutes. Generation after generation, the enemy changes.</p>
<p>How can your body recognise an enemy it’s never met? Next episode: <strong>Two Learning Machines</strong>.</p>`,
  },

  keep: "As a body’s volume outgrows its surface area, pumps and branching pipes bring oxygen within reach of diffusion and feedback loops keep blood sugar and temperature steady.",
  caveats: [
    { kind: "debated", text: "Oxygen limiting insect size is a widely discussed explanation, but not the only one: the exoskeleton and moulting, the mechanics of flight and predation once birds appeared are all thought to play a part. Ancient oxygen levels are model estimates, and the numbers vary. Insects raised in high oxygen sometimes grow bigger and sometimes don't." },
    { kind: "estimate", text: "\"The tubes occupy 90% of the joint opening at about 16 cm\" is the 2007 study's extrapolation from four species of darkling beetle, assuming at least 10% of the opening must be left for nerves, tendons and blood. The figure on this page follows that extrapolation and also assumes that richer air needs proportionally narrower tubes." },
    { kind: "simplified", text: "\"Oxygen travels down an insect's tubes by diffusion\" holds for small insects and for large ones at rest; large, active insects also ventilate their tubes actively by pumping the abdomen and using air sacs." },
    { kind: "debated", text: "Metabolic rate rising with body mass to the power three-quarters is a rough empirical rule. Different animal groups and mass ranges give exponents between two-thirds and three-quarters, and the curve isn't a straight line. The theory that three-quarters comes from branching networks has supporters and many critics." },
    { kind: "estimate", text: "Lifetime heartbeat counts are rough estimates, and humans are a striking exception. The figure uses common rules of thumb (heart rate ≈ 241×mass^-0.25 per minute, lifespan ≈ 11.8×mass^0.2 years, mass in kg), and individual species can differ a lot." },
    { kind: "estimate", text: "About 480 million alveoli (274 to 790 million in different people); measured alveolar surface areas range from about 50 to over 130 m². Blood speeds in the aorta and capillaries are typical textbook values at rest." },
    { kind: "simplified", text: "The model shows a thin sheet of tissue. Cells short of oxygen release VEGF. Sprouts follow the signal between cells and join vessels they meet. In real tissue vessels can also be pruned, merge and change width in response to flow." },
    { kind: "hypothesis", text: "How does the body regulate blood glucose when the supply is steady? In one model, insulin’s effect on glucose output by the liver lags by 30–45 minutes and glucose uptake responds slowly too. The illustration here shows the response to a meal, with settings chosen for visibility. It can’t be used to assess anyone’s blood sugar." },
    { kind: "mainstream", text: "Animals in cold places being bigger (Bergmann's rule) and having shorter ears and tails (Allen's rule) are common trends with many exceptions, and heat isn't the only reason for them." },
  ],
  sources: [
    "Kaiser A, Klok CJ, Socha JJ, Lee WK, Quinlan MC, Harrison JF (2007). Increase in tracheal investment with beetle size supports hypothesis of oxygen limitation on insect gigantism. <i>PNAS</i> 104:13198–13203. <a href=\"https://doi.org/10.1073/pnas.0611544104\">doi:10.1073/pnas.0611544104</a> (Air tubes in beetles' leg joints)",
    "Harrison JF, Kaiser A, VandenBrooks JM (2010). Atmospheric oxygen level and the evolution of insect body size. <i>Proceedings of the Royal Society B</i> 277:1937–1946. (Review of oxygen and insect size, including species differences in oxygen-rich air)",
    "Berner RA (2006). GEOCARBSULF: a combined model for Phanerozoic atmospheric O₂ and CO₂. <i>Geochimica et Cosmochimica Acta</i> 70:5653–5664. (Ancient oxygen levels)",
    "Clapham ME, Karr JA (2012). Environmental and biotic controls on the evolutionary history of insect body size. <i>PNAS</i> 109:10927–10930. (After birds, insect size stops tracking oxygen)",
    "Galilei G (1638). <i>Discorsi e dimostrazioni matematiche intorno a due nuove scienze</i>. Leiden. (The bone scaled up three times)",
    "Kleiber M (1932). Body size and metabolism. <i>Hilgardia</i> 6:315–353. (Metabolic rate and body mass)",
    "West GB, Brown JH, Enquist BJ (1997). A general model for the origin of allometric scaling laws in biology. <i>Science</i> 276:122–126; Kolokotrones T, Savage V, Deeds EJ, Fontana W (2010). Curvature in metabolic scaling. <i>Nature</i> 464:753–756. (Where three-quarters might come from, and the debate)",
    "Levine HJ (1997). Rest heart rate and life expectancy. <i>Journal of the American College of Cardiology</i> 30:1104–1106. (Heartbeats in a lifetime)",
    "Weibel ER, Gomez DM (1962). Architecture of the human lung. <i>Science</i> 137:577–585; Ochs M et al. (2004). The number of alveoli in the human lung. <i>American Journal of Respiratory and Critical Care Medicine</i> 169:120–124. (The lung's branching and its alveoli)",
    "Hall JE, Hall ME (2020). <i>Guyton and Hall Textbook of Medical Physiology</i>, 14th ed. Elsevier. (Flow speeds and total cross-sections; homeostasis)",
    "Ma L et al. (2024). Optical microsensing reveals spatiotemporal oxygen dynamics in cornea wounds that affect healing via reactive oxygen species. <i>FASEB Journal</i> 38:e70023. doi:10.1096/fj.202401054R. (Oxygen reaching the cornea through the tear film, introduction)",
    "Murray CD (1926). The physiological principle of minimum work: I. The vascular system and the cost of blood volume. <i>PNAS</i> 12:207–214. (The widths of branching vessels)",
    "Carmeliet P, Jain RK (2011). Molecular mechanisms and clinical applications of angiogenesis. <i>Nature</i> 473:298–307. (Low oxygen, VEGF and vessel growth)",
    "Secomb TW et al. (2013). Angiogenesis: An Adaptive Dynamic Biological Patterning Problem. <i>PLoS Computational Biology</i> 9:e1002983. doi:10.1371/journal.pcbi.1002983. (Microvessel growth and oxygen delivery)",
    "Folkman J (1971). Tumor angiogenesis: therapeutic implications. <i>New England Journal of Medicine</i> 285:1182–1186. (Tumours draw in blood vessels)",
    "Wasserman DH (2009). Four grams of glucose. <i>American Journal of Physiology: Endocrinology and Metabolism</i> 296:E11–E21. (Total glucose in the bloodstream)",
    "Banting FG et al. (1922). Pancreatic extracts in the treatment of diabetes mellitus. <i>Canadian Medical Association Journal</i> 12:141–146. (Leonard’s case history and response to treatment, pp. 142 and 144)",
    "Bliss M (1982). <i>The Discovery of Insulin</i>. University of Chicago Press. (Banting, Best, Collip and Leonard Thompson)",
    "Shapiro ET et al. (1988). Oscillations in insulin secretion during constant glucose infusion in normal man: relationship to changes in plasma glucose. <i>Journal of Clinical Endocrinology & Metabolism</i> 67:307–314. doi:10.1210/jcem-67-2-307. (Insulin secretion rate and blood glucose during constant glucose infusion)",
    "Sturis J, Polonsky KS, Mosekilde E, Van Cauter E (1991). Computer model for mechanisms underlying ultradian oscillations of insulin and glucose. <i>American Journal of Physiology</i> 260:E801–E809. (Delays make the loop swing)",
    "Jürgens KD, Fons R, Peters T, Sender S (1996). Heart and respiratory rates and their significance for convective oxygen transport rates in the smallest mammal, the Etruscan shrew <i>Suncus etruscus</i>. <i>Journal of Experimental Biology</i> 199:2579–2584. (The heartbeat of the smallest mammal)",
    "McNab BK (1983). Energetics, body size, and the limits to endothermy. <i>Journal of Zoology</i> 199:1–29. (The lower size limit for warm-blooded animals, and torpor)",
  ],
};
