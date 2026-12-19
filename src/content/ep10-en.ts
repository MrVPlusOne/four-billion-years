import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, sim, story, t } = markup("en");

const DIFFUSION = (w = "diffusion") => t(w, "Molecules knocked about at random, spreading from where there are many to where there are few. Episode 2: the time it takes grows with the square of the distance, so it is fast within a millimetre and hopelessly slow beyond.");
const TRACHEA = (w = "tracheae") => t(w, "An insect's air tubes: pipes that start at small holes along the sides of the body and branch ever finer, all the way to each muscle. Insects have no lungs, and their blood doesn't carry oxygen.");
const CAPILLARY = (w = "capillary") => t(w, "The finest blood vessels, barely wider than a red blood cell. This is where oxygen seeps out to the cells around them.");
const METABOLISM = (w = "metabolic rate") => t(w, "How much energy a body burns per day. Most of it ends up as heat.");
const INSULIN = (w = "insulin") => t(w, "A hormone released by small clusters of cells in the pancreas. When blood sugar is high, more is released, and the liver, muscles and fat take the sugar in.");
const GLUCAGON = (w = "glucagon") => t(w, "Insulin's opposite: when blood sugar is low, it makes the liver release its stored sugar back into the blood.");
const GLYCOGEN = (w = "glycogen") => t(w, "A large molecule made of many glucose units linked together: how the liver and muscles store sugar.");
const BROWN_FAT = (w = "brown fat") => t(w, "From episode 3: fat that deliberately lets protons leak back across the membrane, turning energy straight into heat. Babies have a lot of it.");

export const ep10En: Episode = {
  number: 10,
  title: "Mice and Elephants",
  subtitle: "How do big bodies feed every cell and shed heat?",
  minutes: 45,

  opening: {
    title: "An insect the size of an elephant",
    html: `
<p>The last episode ended with this: you have thirty trillion cells, and in tissues that use a lot of oxygen, oxygen only gets the last fraction of a millimetre, so cells have to live next to a ${CAPILLARY()}. That's the trouble with episode 2's square law: when delivery is by random jostling, doubling the distance quadruples the time. There are exceptions. The clear cornea at the very front of your eye has no blood vessels at all; it is thin, uses little oxygen, and takes what it needs straight from tears and air, which is why it can be so transparent. This episode is about how a body builds itself this big while living under that rule.</p>
<p>Start with an animal that took a different road: insects. Science fiction is full of ants and spiders the size of houses. In the real world, the heaviest insects weigh about a hundred grams, roughly a small apple.</p>
${bet(
  "giant",
  "Why are there no insects the size of an elephant?",
  [
    { label: "The shell would be too heavy to hold up", reply: "That's part of it: an insect's shell can't grow with it, so it has to be shed and rebuilt, which gets harder the bigger you are. But there's a more direct limit…" },
    { label: "Oxygen couldn't reach deep inside the body", reply: "You called it. It's the most direct limit, and it comes straight from episode 2." },
    { label: "Birds would eat them all", reply: "Later on that may well be true, and there's evidence for it. But even before there were birds, there was a limit…" },
  ],
  `<p>Insects have no lungs, and their blood doesn't carry oxygen. Along the sides of the body is a row of small holes, and from them runs a set of ever finer air pipes, the ${TRACHEA()}, reaching every muscle. Oxygen mostly travels in along them by ${DIFFUSION()}.</p>
<p>In air, oxygen diffuses nearly ten thousand times faster than in water, so for a small insect these pipes are more than enough. But the bigger the insect, the longer the pipes, the more oxygen they must carry, and so the wider they have to be; and wide pipes running through the leg joints and the body take up room faster than the body grows.</p>
${sim("trachea", "The blue circle combines all the air tubes in the enlarged joint, leaving pink space for muscle, nerves and blood. Estimates extrapolate from four beetle species measured in 2007.")}`,
)}
<p>A wider tube doesn't speed up any one oxygen molecule, but more can travel side by side. The muscle keeps using up oxygen at its end, so the richer the air outside, the bigger the difference between the two ends and the more oxygen diffuses in each second.</p>
<p>In 2007 a team in the United States X-rayed beetles of many sizes using a synchrotron, and found that the larger the beetle, the larger the share of its body taken up by air tubes, especially in the leg joints: in the smallest beetle the tubes took 2% of the joint opening; in the largest, 18%. Extend that trend and the joint opening would be completely filled once a beetle reached about 16 centimetres. The longest beetle alive today is about 17 centimetres.</p>
<p>Around 300 million years ago, at the end of the Carboniferous and the start of the Permian, the air may have held over 30% oxygen (today it's 21%). There were dragonfly-like insects then with wingspans of 60 to 70 centimetres, like a hawk. With richer air, the tubes could be narrower. Dragonflies raised in high-oxygen air today really do grow bigger, by up to about 15%. Later, after birds took to the air around 150 million years ago, the size of the largest insects stopped following the oxygen level, perhaps because the sky now held things that ate them.</p>
<p>Our own branch, the vertebrates, took another road: instead of letting gases make their slow way in, pump them through pipes. This episode is about that engineering: what changes as bodies get bigger, how pipes get laid to every cell, how the body keeps what's in the blood steady, and how big and small animals cope with heat.</p>`,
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
  `<p>About ten thousand times. In 1932 Max Kleiber in the United States compared animals from rats to steers and found that ${METABOLISM()} rises roughly as body mass to the power three-quarters. Two hundred thousand times heavier, the elephant burns only about ten thousand times as much; kilogram for kilogram, an elephant's flesh burns at one twentieth of a mouse's rate.</p>
${sim("scaling", "Each bar has its own log scale with a tick for the mouse. Silhouettes indicate mass, estimates use Kleiber’s rule and other rough fits, and the animation shows up to 600 beats/min.")}`,
)}
<p>A mouse's body is a small, hot, fast fire: its heart beats five or six hundred times a minute, it breathes fast, and it lives two or three years. An elephant's fire burns slowly: its heart beats about thirty times a minute, and it lives sixty or seventy years.</p>
${bet(
  "beats",
  "A mouse's heart beats six hundred times a minute and it lives two or three years; an elephant's beats thirty times a minute and it lives sixty or seventy years. Over a whole life, whose heart beats more?",
  [
    { label: "The mouse's, by far: it beats so fast", reply: "It beats fast, but its life is far shorter…" },
    { label: "The elephant's, by far: it lives so long", reply: "It lives long, but its heart is far slower…" },
    { label: "About the same, around a billion", reply: "You called it." },
  ],
  `<p>About the same: both are around a billion. Add it up across many mammals and the lifetime number of heartbeats mostly falls within the same order of magnitude. It's only a rough rule: humans are a striking exception, at two to three billion. Drag the mass from small to large in the figure above and watch that line.</p>`,
)}
<p>That doesn't mean a heart comes with a fixed allowance of beats. Episode 12 looks at why some animals age so much faster than others.</p>
<p>Why three-quarters, and not the two-thirds you'd expect from surface area? One well-known idea says it comes from the delivery network itself: a branching network that must reach every cell while wasting as little effort as possible works out to three-quarters. In this model each tiny vessel at the end delivers about the same amount of oxygen. Longer routes tie up more blood on the way to each tip, so doubling body mass and blood volume buys fewer than twice as many tips. That idea is still argued over. Whoever turns out to be right, the network itself is worth a close look, and the next act takes one.</p>
<p>One more experiment: in the figure above, switch to "burn like a mouse" and drag the mass up to an elephant. If an elephant burned like a mouse, kilogram for kilogram, every square centimetre of its skin would have to shed dozens of times more heat than a mouse's, and it would cook itself from the inside. As bodies get bigger, metabolism <em>has</em> to slow down.</p>`,
    },
    {
      title: "Plumbing",
      html: `
<p>Back to the two ways out in episode 2: flatten yourself, or build the surface into your body. We took the second: pipes.</p>
<p>Your lungs are an upside-down tree. The windpipe splits in two, each branch splits in two again, and so on about 23 times, ending in roughly half a billion tiny air sacs called alveoli. Spread out, their inner surface is about the size of a badminton court, a membrane only about a thousandth of a millimetre thick, wrapped in ${CAPILLARY()} vessels. Remember the haemoglobin in episode 5? Oxygen crosses that thin wall, binds to the haemoglobin in red blood cells and rides back to the heart to be pumped round the body. Your blood vessels are a tree too: the aorta leaving the heart branches again and again, ending in billions of capillaries.</p>
${bet(
  "slow",
  "Blood rushes from the heart into the aorta at about 30 centimetres a second. How fast does it move in the capillaries?",
  [
    { label: "Faster: narrow pipes make the flow rush", reply: "Pinch the end of a hose and the water does spurt faster. But blood vessels aren't like that…" },
    { label: "About the same: the heart keeps pushing", reply: "The heart does keep pushing, so it seems it should. But…" },
    { label: "A thousand times slower, a fraction of a millimetre a second", reply: "You called it." },
  ],
  `<p>About 0.3 millimetres a second: a thousand times slower. Here's why: each ${CAPILLARY()} is tiny, but there are so many of them that their combined cross-section is about a thousand times the aorta's. The same amount of blood flowing through a "river" a thousand times wider has to move a thousand times slower.</p>
${sim("capillaries", "Imagine slicing across the vessels. The same volume flows through each side every second, spread over far more space on the right (typical resting values, openings not to scale).")}
<p>And that's exactly what's wanted. Blood spends a second or two in a ${CAPILLARY()}, plenty of time for oxygen to seep out: the nearby cells are only tens of micrometres away, and as episode 2 worked out, ${DIFFUSION()} covers that in tens of milliseconds.</p>`,
)}
<p>That's the division of labour in the whole design: <strong>pumps and pipes carry things over long distances, fast and at a cost; the last fraction of a millimetre is left to diffusion, slow and free.</strong> The heart and blood vessels didn't replace diffusion; they brought every cell within its reach.</p>
<p>But who drew the plan for billions of ${CAPILLARY()} vessels? The last episode said bodies have no blueprints. The answer is another local rule: cells short of oxygen call out. When a cell is too far from a vessel and runs low on oxygen, it releases a signalling molecule called VEGF.</p>
<p>Remember the receptors in episode 9? Cells lining nearby vessels have receptors that fit VEGF. On the side where VEGF is more concentrated, more receptors catch it, steering a new sprout that way. When the sprout joins another vessel, blood has a way in and a way out. Once the sprout arrives and there's enough oxygen, the call stops. Wherever there's a shortage, vessels grow there.</p>
${sim("vessels", "Vessels grow towards signals (thin lines) from cells low on oxygen (grey rings). Once supplied, those cells turn pink and stop signalling (schematic).")}
<p>Notice how thrifty this network is: it reaches nearly every cell, but the vessels themselves take up only a small part of the space. Your blood is only about seven per cent of your body weight.</p>
${story(
  "Tumours call too",
  `<p>In 1971 the American surgeon Judah Folkman proposed that a tumour that reaches a fraction of a millimetre starts starving in the middle, like the lump of cells without blood vessels in episode 2. To grow any bigger, it has to learn to call, and draw blood vessels to itself. It later turned out that many tumours do pour out VEGF. Today some cancer drugs work by blocking this signal. Episode 12 returns to these traitors inside the body.</p>`,
)}`,
    },
    {
      title: "Thermostats",
      html: `
<p>Pipes deliver things to every cell, but the amount has to be just right. Blood sugar is a good example.</p>
${bet(
  "sugar",
  "How much glucose is dissolved in all the blood in your body right now?",
  [
    { label: "About a teaspoon, around 4 grams", reply: "You called it." },
    { label: "About a cupful, around 100 grams", reply: "Your body does store that much and more, but not in the blood…" },
    { label: "About a kilogram", reply: "Your body does store that much and more, but not in the blood…" },
  ],
  `<p>Only about 4 grams, less than a teaspoon. A can of cola holds about 35 grams of sugar, eight or nine times all the sugar in your blood. Yet after drinking it, a healthy person's blood sugar only rises from about 5 millimoles per litre to 7 or 8, and is back down within an hour or two.</p>`,
)}
<p>Where does the extra sugar go? Scattered through the pancreas are about a million small clusters of cells. When blood sugar rises, one kind of cell in them releases ${INSULIN()}.</p>
<p>Like BMP in episode 9, insulin has its own receptors. To get from the blood into a muscle or fat cell, sugar has to pass through special carrier proteins in the membrane, like doors. Without insulin, most of these doors are kept inside the cell. When insulin fits into its receptor, the cell moves the doors to its surface and sugar can come in; in muscle and liver it is also linked into ${GLYCOGEN()} for storage. When blood sugar falls, another kind of cell in the pancreas releases ${GLUCAGON()}, and the liver releases its stored sugar back into the blood.</p>
<p>This is a negative feedback loop, like a thermostat: too high, and it pulls down; too low, and it pushes up. <strong>The body is full of loops like this: body temperature, blood pressure, the salt and calcium in the blood, each with a set point and a way of pulling back to it.</strong> Physiologists call this homeostasis.</p>
${story(
  "A fourteen-year-old boy",
  `<p>If the pancreas can't release ${INSULIN()}, the doors of muscle and fat cells stay inside. Brain cells take sugar in without insulin, but muscle and fat, the biggest customers, can't. Sugar piles up in the blood, and blood sugar climbs higher and higher. To the body, no insulin means "no food has come in", so it follows the rules for starving: the liver keeps pouring sugar into the blood, fat is broken down for fuel, and muscle is broken down to make still more sugar. Insulin is also what normally tells the liver to stop; without it, glucagon's message wins. So much sugar builds up that it spills into the urine, carrying a great deal of water with it. The kidneys usually return the sugar they filter out to the blood, but there's a limit to how much they can carry back. The sugar left behind holds water in the urine, just as the sugar in episode 8's wrinkled peas drew water in. A hundred years ago this was type 1 diabetes, and after diagnosis patients usually lived only months to a year or two. All doctors could do was put them on diets that left them skin and bone.</p>
<p>In January 1922, in Toronto, Frederick Banting and his student Charles Best had extracted something from dogs' pancreases, and it was injected into a 14-year-old boy named Leonard Thompson. It barely worked. Two weeks later, after the chemist James Collip had purified the extract, he was injected again; his blood sugar came down, and he lived another 13 years. Within months, ${INSULIN()} was saving lives across North America.</p>`,
)}
<p>In type 1 diabetes, the cells that release ${INSULIN()} have been destroyed by the body's own immune system; the next episode looks at why the immune system can mistake friend for foe. In the more common type 2, the body grows "hard of hearing" to ${INSULIN()}, and the pancreas has to shout louder and louder. The same amount of insulin brings fewer doors to the surface of a muscle cell. At first the pancreas can make up the difference by releasing more, but once it can't keep up, blood sugar stays high. Both are broken loops: in one, no one is calling; in the other, no one is listening.</p>
<p>Loops have another weakness that's easy to overlook: delay. It takes time for ${INSULIN()} to be released, to reach the rest of the body and to take effect.</p>
${bet(
  "delay",
  "Suppose the pancreas responds hard but late: it only pours out insulin half an hour after blood sugar rises. After a meal, what happens to blood sugar?",
  [
    { label: "It just comes down more slowly", reply: "A late response does leave it high for a while. But the response is also hard…" },
    { label: "It overshoots, then drops too low, swinging a few times", reply: "You called it." },
    { label: "No real difference: it ends up back to normal", reply: "It probably does end up back to normal, but the road there is anything but smooth…" },
  ],
  `<p>It overshoots; then the insulin arrives too much and too late, blood sugar falls past the mark to below where it started, ${GLUCAGON()} pulls it back up again, and it swings several times. In the figure below, have a meal, then turn up both the "delay" and the "strength" and try again.</p>
${sim("glucose", "Dashed lines mark meals, each with as much sugar as a can of cola. In this sped-up model the green band spans 3.9–7.8 mmol/L, and the lower trace shows relative insulin activity.")}
<p>In real people, even with glucose infused at a perfectly steady rate, insulin and blood sugar rise and fall about every one and a half to two and a half hours. One mainstream explanation is exactly this: delays in the loop.</p>`,
)}
${bridge(`<p>A shower with a long hot-water pipe: the water's too cold, so you turn the tap towards hot; the hot water takes ages to arrive, so you turn it further; by the time it gets there it's scalding, so you yank it back towards cold, and overshoot again. Delay plus too hard a hand makes things swing.</p>
<p>Where the comparison breaks: you learn, and next time turn the tap gently and wait longer; the pancreas doesn't, because its strength and delay are fixed by the properties of cells and hormones. Fortunately, in a real body several hormones and organs share the job of managing blood sugar, and swings driven by delay alone rarely reach dangerous levels.</p>`)}`,
    },
    {
      title: "Heat",
      html: `
<p>Almost all the energy a body burns ends up as heat, and that heat has to leave through the skin. It's the same arithmetic of area and volume: the smaller you are, the more skin each gram of body has, and the faster heat escapes.</p>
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
<p>Cold-blooded animals have no such lower limit: insects can be smaller than a millimetre, because they don't heat themselves and their bodies simply follow the temperature around them. The cost of being warm-blooded is burning fuel all the time; the reward is running fast and thinking fast even on a cold day. If your body cooled with the air, many of the chemical reactions your muscles and nerves depend on would slow down too.</p>
<p>Babies are small too: per kilogram of body weight, a baby has two to three times as much skin as an adult, so it loses heat fast, and it can't yet shiver to warm up. That's why babies carry so much ${BROWN_FAT()}, the fat from episode 3 that deliberately lets protons leak back and turns energy straight into heat. In the figure in the first act, drag the mass down to a few kilograms and see how much energy each kilogram has to burn.</p>
<p>Big animals have the opposite problem: getting rid of heat. That's why, within a species, individuals in cold places tend to be bigger and rounder, with shorter ears and tails, while those in hot places are leaner, with bigger ears. The Arctic fox has small, rounded ears; the desert fennec fox has ears like two sails. A big, thin ear adds two broad surfaces of skin for very little extra weight. Warm blood passing just under that skin can give up heat to cooler air.</p>`,
    },
  ],

  ending: {
    title: "Slow, clumsy loops",
    html: `
<p>Looking back over this episode: the body is a piece of engineering built around the diffusion limit. Pumps and pipes bring supplies right up to every cell, leaving the last stretch to diffusion; as bodies get bigger, metabolism has to slow down; and loop after loop of negative feedback holds blood sugar, body temperature and blood pressure at their set points.</p>
<p>But these loops are slow. Once ${INSULIN()} is released, it takes minutes to tens of minutes to act. If a stone is flying at your head, reacting a few minutes later is far too late.</p>
<p>And there's a nastier problem. This warm, nourishing soup inside you, piped to every corner of the body, is paradise for bacteria. As episode 1 said, bacteria can double every twenty minutes, so mutation and selection run hundreds of thousands of times faster in them than in you. A body that can only pull back to its set points can't keep up with enemies that never stop evolving.</p>
<p>The body needs something that reacts within a few hundredths of a second, and something that can learn in a few days to recognize enemies it has never met. There are two learning machines inside you. Next episode: <strong>Two Learning Machines</strong>.</p>`,
  },

  keep: "A body is engineering around the diffusion limit: pumps and branching pipes carry supplies to within a fraction of a millimetre of every cell and leave the last stretch to diffusion; the bigger the body, the further surface falls behind volume, so the slower each kilogram of it must burn; and feedback loops hold blood sugar and temperature at set points, with delays in the loops making them swing.",
  caveats: [
    { kind: "debated", text: "Oxygen limiting insect size is a widely discussed explanation, but not the only one: the exoskeleton and moulting, the mechanics of flight and predation once birds appeared are all thought to play a part. Ancient oxygen levels are model estimates, and the numbers vary. Insects raised in high oxygen sometimes grow bigger and sometimes don't." },
    { kind: "estimate", text: "\"The joint opening fills up at about 16 cm\" is the 2007 study's extrapolation from four species of darkling beetle, assuming at least 10% of the opening must be left for nerves, tendons and blood. The figure on this page follows that extrapolation and also assumes that richer air needs proportionally narrower tubes." },
    { kind: "simplified", text: "\"Oxygen travels down an insect's tubes by diffusion\" holds for small insects and for large ones at rest; large, active insects also ventilate their tubes actively by pumping the abdomen and using air sacs." },
    { kind: "debated", text: "Metabolic rate rising with body mass to the power three-quarters is a rough empirical rule. Different animal groups and mass ranges give exponents between two-thirds and three-quarters, and the curve isn't a straight line. The theory that three-quarters comes from branching networks has supporters and many critics." },
    { kind: "estimate", text: "About a billion heartbeats per lifetime is an order-of-magnitude pattern (an average of about 7×10⁸, with a wide spread), and humans are a striking exception. The figure uses common rules of thumb (heart rate ≈ 241×mass^-0.25 per minute, lifespan ≈ 11.8×mass^0.2 years, mass in kg), and individual species can differ a lot." },
    { kind: "estimate", text: "About 480 million alveoli (274 to 790 million in different people); measured alveolar surface areas range from about 50 to over 130 m². Blood flow of about 30 cm/s in the aorta and about 0.3 mm/s in capillaries are typical textbook values at rest." },
    { kind: "simplified", text: "The local rule for growing vessels (cells short of oxygen release VEGF, sprouts grow towards the signal) is the backbone of the mainstream explanation; real vessels are also pruned, merged and resized by the flow through them. The model on this page borrows the space-colonization algorithm often used to draw trees and leaf veins." },
    { kind: "hypothesis", text: "Blood sugar and insulin rising and falling every one and a half to two and a half hours is explained by a leading model as a delay in the loop (insulin's effect on the liver's sugar output takes 30 to 45 minutes). The loop on this page is an illustration with settings chosen to make the effect easy to see; it can't be used to judge anyone's blood sugar." },
    { kind: "mainstream", text: "Animals in cold places being bigger (Bergmann's rule) and having shorter ears and tails (Allen's rule) are common trends with many exceptions, and heat isn't the only reason for them." },
  ],
  sources: [
    "Kaiser A, Klok CJ, Socha JJ, Lee WK, Quinlan MC, Harrison JF (2007). Increase in tracheal investment with beetle size supports hypothesis of oxygen limitation on insect gigantism. <i>PNAS</i> 104:13198–13203. (Air tubes in beetles' leg joints)",
    "Harrison JF, Kaiser A, VandenBrooks JM (2010). Atmospheric oxygen level and the evolution of insect body size. <i>Proceedings of the Royal Society B</i> 277:1937–1946. (Review of oxygen and insect size, including dragonflies raised in high oxygen)",
    "Berner RA (2006). GEOCARBSULF: a combined model for Phanerozoic atmospheric O₂ and CO₂. <i>Geochimica et Cosmochimica Acta</i> 70:5653–5664. (Ancient oxygen levels)",
    "Clapham ME, Karr JA (2012). Environmental and biotic controls on the evolutionary history of insect body size. <i>PNAS</i> 109:10927–10930. (After birds, insect size stops tracking oxygen)",
    "Galilei G (1638). <i>Discorsi e dimostrazioni matematiche intorno a due nuove scienze</i>. Leiden. (The bone scaled up three times)",
    "Kleiber M (1932). Body size and metabolism. <i>Hilgardia</i> 6:315–353. (Metabolic rate and body mass)",
    "West GB, Brown JH, Enquist BJ (1997). A general model for the origin of allometric scaling laws in biology. <i>Science</i> 276:122–126; Kolokotrones T, Savage V, Deeds EJ, Fontana W (2010). Curvature in metabolic scaling. <i>Nature</i> 464:753–756. (Where three-quarters might come from, and the debate)",
    "Levine HJ (1997). Rest heart rate and life expectancy. <i>Journal of the American College of Cardiology</i> 30:1104–1106. (Heartbeats in a lifetime)",
    "Weibel ER, Gomez DM (1962). Architecture of the human lung. <i>Science</i> 137:577–585; Ochs M et al. (2004). The number of alveoli in the human lung. <i>American Journal of Respiratory and Critical Care Medicine</i> 169:120–124. (The lung's branching and its alveoli)",
    "Hall JE, Hall ME (2020). <i>Guyton and Hall Textbook of Medical Physiology</i>, 14th ed. Elsevier. (Flow speeds and total cross-sections; homeostasis)",
    "Murray CD (1926). The physiological principle of minimum work: I. The vascular system and the cost of blood volume. <i>PNAS</i> 12:207–214. (The widths of branching vessels)",
    "Carmeliet P, Jain RK (2011). Molecular mechanisms and clinical applications of angiogenesis. <i>Nature</i> 473:298–307. (Low oxygen, VEGF and vessel growth)",
    "Runions A, Lane B, Prusinkiewicz P (2007). Modeling trees with a space colonization algorithm. <i>Eurographics Workshop on Natural Phenomena</i>. (The algorithm behind this page's vessel model)",
    "Folkman J (1971). Tumor angiogenesis: therapeutic implications. <i>New England Journal of Medicine</i> 285:1182–1186. (Tumours draw in blood vessels)",
    "Wasserman DH (2009). Four grams of glucose. <i>American Journal of Physiology: Endocrinology and Metabolism</i> 296:E11–E21. (Only 4 g of sugar in the blood)",
    "Bliss M (1982). <i>The Discovery of Insulin</i>. University of Chicago Press. (Banting, Best, Collip and Leonard Thompson)",
    "Sturis J, Polonsky KS, Mosekilde E, Van Cauter E (1991). Computer model for mechanisms underlying ultradian oscillations of insulin and glucose. <i>American Journal of Physiology</i> 260:E801–E809. (Delays make the loop swing)",
    "Jürgens KD, Fons R, Peters T, Sender S (1996). Heart and respiratory rates and their significance for convective oxygen transport rates in the smallest mammal, the Etruscan shrew <i>Suncus etruscus</i>. <i>Journal of Experimental Biology</i> 199:2579–2584. (The heartbeat of the smallest mammal)",
    "McNab BK (1983). Energetics, body size, and the limits to endothermy. <i>Journal of Zoology</i> 199:1–29. (The lower size limit for warm-blooded animals, and torpor)",
  ],
};
