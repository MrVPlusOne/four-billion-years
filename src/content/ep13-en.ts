import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, sim, story, paper } = markup("en");


export const ep13En: Episode = {
  number: 13,
  title: "Old Rules, New Tools",
  subtitle: "Whose tricks do CRISPR and mRNA vaccines borrow?",
  minutes: 45,

  opening: {
    title: "Before the first dose",
    html: `
<p>On 11 January 2020, the complete genetic sequence of a new coronavirus was posted online: about thirty thousand letters. A few days earlier, nobody had ever seen this virus.</p>
${bet(
  "design",
  "From the sequence going online to the design of the first mRNA vaccine being finalized, how long did it take?",
  [
    { label: "About two days", reply: "You called it." },
    { label: "About two months", reply: "Two months would already be astonishing. In fact…" },
    { label: "About two years", reply: "Vaccines used to take ten years or more. This time, though…" },
  ],
  `<p>About two days. On 13 January, a team at the US National Institutes of Health and Moderna settled the vaccine's sequence. Sixty-three days later, the first volunteer got the first shot.</p>
<p>How could it be so fast? Because this vaccine is just <strong>a piece of text</strong>. Nobody had to grow virus in eggs or make protein in a factory: write down the recipe for one of the virus's proteins, and your own cells do the rest.</p>
<p>Behind those two days lay years of work on other coronaviruses. So when the thirty thousand letters arrived, scientists knew to look for the part that spells out the spikes the virus uses to get into a cell.</p>
<p>What was settled in those two days was a string of letters. Making the vaccine, testing it and showing it protected people all still lay ahead.</p>`,
)}
<p>Getting from a string of letters to something you could inject had taken thirty years. As early as 1990, researchers injected bare mRNA into mouse muscle, and a few cells made a little of the protein it spelled out. The hard part came after: the body guards itself at every turn, and evolution keeps hitting back. In this last episode we look at a few of today's new tools: where each one got stuck, and how people got past.</p>`,
  },

  acts: [
    {
      title: "A recipe slipped into cells",
      html: `
<p>Back to episode 4. When your cell makes a protein, it doesn't work from the DNA directly. It first makes a working copy, called mRNA; a ribosome reads the copy word by word and assembles the protein. The original stays locked in the nucleus.</p>
<p>An mRNA vaccine slips a few of these copies into cells. They carry the recipe for just one thing: the spike protein on the surface of the coronavirus.</p>
${bet(
  "lifetime",
  "Once injected, how long does the mRNA stay in the body?",
  [
    { label: "Days to weeks", reply: "You called it." },
    { label: "Several years", reply: "Years would make sense if it had to stay around for the next encounter with the virus. But something else does the remembering…" },
    { label: "For good: it gets written into your DNA", reply: "That's the most common worry, and it deserves a proper answer." },
  ],
  `<p>Days to weeks. mRNA is a delicate molecule, and cells are full of enzymes whose job is to break it down: exactly what you'd expect of the working copy in episode 4. Most of it is gone within days; one study still found small traces in lymph nodes a month or two later, which is where the immune system does its learning.</p>
<p>Nor does it get written into your DNA. Changing DNA would take an enzyme that copies RNA back into DNA, the kind episode 12's retroviruses carry with them. Vaccine mRNA brings no such enzyme, never enters the nucleus, and is broken down once read. It is a sticky note, not a renovation.</p>
<p>Press Next step to follow one cell through the next ten days, a stage at a time.</p>
${sim("mrna", "A schematic animation, with time squeezed. A real dose holds huge numbers of these little bubbles, which reach many cells at the injection site and in nearby lymph nodes.")}`,
)}
<p>The fat bubble in the figure has a skin made of the same kind of molecules as episode 2's, with a water-loving head and an oily tail, arranging themselves. But getting in is only the first hurdle. In the 1990s, injected mRNA set off fierce inflammation: cells took it for an invading virus and raised the alarm.</p>
${bet(
  "alarm",
  "How did the researchers Katalin Karikó and Drew Weissman finally quiet the alarm?",
  [
    { label: "Wrap it in a thicker, sturdier fat coat", reply: "Packaging does matter. But once the bubble opens, the cell still recognises foreign RNA…" },
    { label: "Swap one letter for a modified one the cell's own RNA uses", reply: "You called it." },
    { label: "Inject an immune-damping drug alongside it", reply: "That would calm the inflammation, but a vaccine needs the immune system awake and learning." },
  ],
  `<p>They swapped a letter. Cells have sensors that watch for RNA, checking whether it carries the small modifications their own RNA usually has. Replace one of the mRNA's letters throughout with a modified version the cell's own RNA already contains, and the sensors take it for one of their own: the alarm is turned down a long way, though not off. The 2005 experiments used pseudouridine; the vaccines actually use a close relative, N1-methylpseudouridine. The ribosome still reads the letter as the original, so the spike protein is still made.</p>
${story(
  "The demoted researcher",
  `<p>Katalin Karikó, a Hungarian-born biochemist, wanted to treat disease with mRNA from the 1990s on. Her grant applications were turned down again and again, and in 1995 her university demoted her. What stood in her way was that alarm. In 2005 ${paper("she and the immunologist Drew Weissman found", "10.1016/j.immuni.2005.06.008", "Karikó et al., Immunity 2005")} the letter swap. Fifteen years later it was the basis of billions of vaccine doses, and in 2023 the two of them shared the Nobel Prize.</p>`,
)}`,
)}
<p>The second hurdle lies in the spike protein itself. At the moment it breaks into a cell, it changes shape violently.</p>
${bet(
  "spike-shape",
  "A vaccine has your cells make the spike protein for the immune system to learn. Which shape should it hold?",
  [
    { label: "After the change, when it does the damage", reply: "It sounds right to watch it in action. But by then it has already grabbed the cell…" },
    { label: "It doesn't matter: same letters, so antibodies will know it", reply: "Antibodies recognise the shape of the surface, not the letters that spell it. The same string of letters shows two different faces before and after the change." },
    { label: "Before the change", reply: "You called it." },
  ],
  `<p>Before the change. Step through it to see why.</p>
${sim("spike-shape", "A schematic; shapes and sizes are not to scale.")}
<p>Researchers had tried the idea on another virus first. RSV, a virus dangerous to babies and older people, had defeated vaccine makers for more than fifty years. In 2013 researchers locked its surface protein in its before shape, and in 2023 the first such vaccines were approved. In 2017 some of the same researchers used two prolines to lock the spike of another coronavirus, the one behind MERS: some of the years "behind those two days" in the opening were spent right here.</p>`,
)}
<p>The rest is up to episode 11's learning machine. The cells display the spike protein on their surface; immune cells learn its look, mutate and select round after round in the germinal centres, and make antibodies that fit better and better. By the time the real virus arrives, the exam has already been sat once.</p>`,
    },
    {
      title: "Bacteria remember",
      html: `
<p>Episode 12 said viruses are pure information, replicators that only ever get others to copy them. Bacteria have been hunted by viruses for billions of years, and they have long had an immune system of their own.</p>
${story(
  "Salt pans and yoghurt",
  `<p>In the early 1990s the Spanish microbiologist Francisco Mojica was studying a salt-loving microbe from the salt pans near his home town when he noticed something odd in its DNA: the same short sequence repeated dozens of times, with a different "spacer" between each repeat. For more than a decade almost nobody cared. Around 2005 he found that the spacers matched the DNA of certain viruses exactly.</p>
<p>In 2007 a company that makes yoghurt cultures confirmed it. When their bacteria were attacked by a virus, the survivors had gained a new spacer in that string of repeats, copied straight from the virus. The next time the same virus came along, they recognized it. It is a most-wanted list written into DNA, and passed on to their offspring.</p>`,
)}
<p>The list is only a memory; the work is done by a pair of scissors such as Cas9. It carries a short guide RNA copied from the list and bumps around the cell at random. How does it recognise the stretch to cut, and why does it spare the bacterium's own copy of the list? Step through it below, one landing at a time. Pairing follows episode 4's rule: A pairs with T, G with C.</p>
${sim("crispr", "A schematic animation. Real guides must find their one target among millions to billions of letters; in a bacterium a single Cas9 takes a few hours to find it.")}
<p>In 2012 ${paper("Jennifer Doudna and Emmanuelle Charpentier showed", "10.1126/science.1225829", "Jinek et al., Science 2012")} that by swapping the guide, these scissors could be sent to cut any stretch of DNA you choose. In 2020 the two of them shared the Nobel Prize for it.</p>
<p>But cutting is only half the story. The cell has to mend the broken DNA itself, and how it mends decides what you end up with. Step through it below.</p>
${sim("dna-repair", "A schematic: fifteen letters of a gene. Real templates are often much longer, and the change can be a single letter or a whole stretch.")}
${bet(
  "casgevy",
  "In 2023 the first CRISPR treatment was approved, for sickle cell disease (episode 5: one wrong amino acid in haemoglobin). What does it change?",
  [
    { label: "It corrects the wrong letter", reply: "The most direct idea. However…" },
    { label: "It turns back on a gene that switched off after birth", reply: "You called it." },
    { label: "It makes red blood cells do without haemoglobin", reply: "Red cells can't manage without it. But thinking about working around the problem is the right instinct." },
  ],
  `<p>It turns back on a gene that switched off after birth. Before birth a baby relies mostly on fetal haemoglobin. Soon after birth, developing red blood cells make more of a protein that acts like the blocker in episode 6. It shuts down the fetal haemoglobin gene. The adult kind takes over. In this patient, that’s sickle haemoglobin, which can make red cells sickle when oxygen runs low.</p>
<p>Doctors take the patient’s own blood stem cells out of the body, use CRISPR to disrupt a small stretch of DNA and return the cells. That stretch is a switch for the blocker. New red cells make less of the blocker as they develop, so fetal haemoglobin can help carry oxygen again. Why blood stem cells? Every later batch of red cells comes from them, and they can be taken out, edited outside the body and put back.</p>
${sim("fetal-haemoglobin", "Cutting the switch on the left lets the fetal gene on the right come back on. The original wrong letter is still there (schematic).")}
<p>A genome is more like a circuit of switches than a list you can correct line by line.</p>
<p>Remember the stiff fibres that bent red blood cells out of shape in episode 5? With more fetal haemoglobin sharing the space, sickle haemoglobin is less concentrated, so its molecules are less likely to stick together into long fibres when oxygen runs low. Of the 29 patients the European Medicines Agency evaluated, 28 went at least a year in a row without a severe pain crisis after treatment. It isn't easy, though: first chemotherapy has to empty the bone marrow to make room for the edited cells, and patients haven't been followed for long yet.</p>
${bridge(
  `<p>People often say DNA is life's source code and gene editing is fixing bugs. That's half right: it really is editing a written text. But it misleads in two places. First, most traits aren't set by one line of code: height is thousands of small effects added together (episode 8), and changing one line does almost nothing. Second, the same text is read through different switches in different cells (episode 6), so changing it often has knock-on effects everywhere. The treatment above succeeded by sidestepping both: it flipped a single switch, and only in the cells that make blood.</p>`,
)}`,
)}
`,
    },
    {
      title: "The giant dish",
      html: `
<p>Episode 1 said: copying, copying mistakes and limited space are all it takes for selection to happen. That wasn't just about four billion years ago.</p>
<p>In 2016 ${paper("a lab at Harvard", "10.1126/science.aag0822", "Baym et al., Science 2016")} built a giant dish, 60 cm by 120 cm, and laid bands of antibiotic across it: none at the edges, then, moving inwards, 3 times, 30 times and 300 times the dose that kills ordinary bacteria, and 3,000 times in the middle. They put E. coli at both ends and filmed.</p>
${bet(
  "megaplate",
  "The bacteria have to grow all the way into the 3,000× band in the middle. About how long does it take?",
  [
    { label: "They never get there: 3,000× is too much", reply: "3,000 times is a scary number. But…" },
    { label: "About ten days", reply: "You called it." },
    { label: "Several years", reply: "In the lab it goes a lot faster than you'd think." },
  ],
  `<p>About ten days. Press Play: each band holds the bacteria back for a while, until a mutant with one extra copying mistake that lets it survive the next dose turns up at the front. As soon as it appears, it leads its descendants into the next band.</p>
${sim("megaplate", "A schematic model after the experiment by Baym and colleagues (2016). The darker a colony, the more resistance mutations it has collected.")}
<p>Now switch "How the drug is laid out" to "full strength at once". With no steps in between, the bacteria can't get across at all: they would need several mutations at the same time, which is so unlikely it practically never happens. <strong>Resistance climbs one step at a time.</strong> On this dish, each step is one a single small mutation can manage.</p>`,
)}
<p>The same logic can be turned around. HIV copies itself very sloppily. An untreated patient makes about ten billion new viruses a day, and roughly one copy in three carries a new mistake, so every single-letter change is tried somewhere in the body every day. Against one drug, a variant that dodges it is already there. From 1996, doctors gave three drugs at once: the virus can then barely copy itself, so it can't climb one step at a time; to escape, a single copy would have to carry the changes against all three drugs together. That is how HIV went from a death sentence to a long-term, manageable condition.</p>`,
    },
    {
      title: "Long after the meal",
      html: `
<p>Last, one of the most talked-about drugs in recent news: weight-loss injections such as semaglutide. They imitate one of the body's own hormones, called GLP-1. After you eat, your gut releases this hormone into the blood, and it travels to the pancreas and the brain, where it fits receptors.</p>
${bet(
  "half-life",
  "How long does the body's own signal take to fall by half in the blood?",
  [
    { label: "About two hours", reply: "About as long as a meal, which sounds reasonable. The body is much quicker…" },
    { label: "About two minutes", reply: "You called it." },
    { label: "About two days", reply: "A fullness signal lasting two days after one meal would make a wild animal miss its next one." },
  ],
  `<p>About two minutes. The signal reports "food is coming in", so once the meal is over it has to vanish fast, or the loop couldn't keep up with meal after meal. Episode 10's thermostat is the same: if the "too high" signal lingered, the loop would keep pulling down long past the point. To make one shot last a week, a drug has to block both ways the signal disappears. Step through it.</p>
${sim("satiety-signal", "A schematic: the signal is drawn as five beads, where real GLP-1 has thirty amino acids; molecules and organs are not to scale.")}
<p>Long after the meal, the brain keeps hearing "food has arrived", so people feel less hungry. A 2017 study found that people on the drug ate clearly less, without burning more energy at rest: it works mainly by making people eat less.</p>`,
)}
${bet(
  "stopping",
  "In a large trial, people took the shots for over a year, alongside diet and exercise coaching, and lost about 17% of their weight on average. A year after stopping, what happened?",
  [
    { label: "They kept most of it off: the habits had stuck", reply: "They had practised diet and exercise throughout. But the body keeps its own books…" },
    { label: "About two-thirds of the lost weight came back", reply: "You called it." },
    { label: "All of it came back, and more", reply: "Many people worry about that. On average it didn't go that far…" },
  ],
  `<p>About two-thirds of the lost weight came back. The drug turns a signal up, but the brain's loop that defends body weight is still there, and once the signal stops it pulls back. These drugs work while you take them, like blood-pressure pills.</p>
<p>Yet a year after stopping, the same people were still about 6% lighter on average than before their first shot. "They regained the weight" and "they're still lighter than before" are both true: one counts from the day they stopped, the other from the first shot. Next time you read news like this, check which day it counts from.</p>`,
)}
<p>The course is nearly over. To finish, try a few scenes this course never covered: a bottle of hand gel, half a pack of leftover antibiotics, a glass of milk, a patient's children and two babies.</p>
${sim("scenes", "Reason with the rules you've learned. After each scene you'll see which episode taught the rule.")}`,
    },
  ],

  ending: {
    title: "One thread",
    html: `
<p>To finish, let's walk the whole thread once more from the beginning.</p>
<p>About four billion years ago, something in a soup began to copy itself. Its copies weren't perfect and space was limited, so selection began: no designer, no foresight. Molecules jostling at random delivered its supplies and built it a skin; with a skin, helpers could keep the benefits for their own kind, and the skin became a battery. The battery drove a turbine, and the turbine made the energy currency. The shapes of these machines were written as a string of letters, translated through a table shared by all life on Earth, and folded themselves into shape. Switches let the same text build different cells; a merger gave cells power stations of their own; shuffling made every offspring different; local rules grew one cell into a body; pipes and control loops let bodies grow large; and two learning machines let them keep up with a changing world. And at every level, there were always replicators that wanted to go it alone.</p>
<p>The line you are reading now is the newest point on that thread: four billion years of unbroken copying, asking how it came to be.</p>
<p>This is where the course ends. The thread doesn't.</p>
<p>We have only just learned to read it, and only just begun to rewrite it, and the tools that help us read and write are getting smarter every year. Where does the thread go from here? If you'd like one more step, the bonus episode takes these old rules and makes some bold guesses about what lies ahead.</p>`,
  },

  keep: "Today's biotechnology works with life's own parts: a copy that's read and then destroyed, scissors that read letters, a signal made to last. The hard part is getting past the body's defences, and planning for evolution to hit back.",
  caveats: [
    { kind: "estimate", text: "Where vaccine mRNA goes: most of it breaks down within days at the injection site and in nearby lymph nodes; one study found small amounts in lymph-node germinal centres up to about two months after vaccination. How long exactly varies from person to person and with the detection method." },
    { kind: "mainstream", text: "Vaccine mRNA does not change human DNA: it does not enter the nucleus, and normal cells have no route for copying it back into DNA and inserting it into the genome. One cell-line experiment reported signs of reverse transcription in a dish, but there is no evidence of this happening in the body or of integration into the genome." },
    { kind: "simplified", text: "Swapping the letter turns the cell's RNA sensors down a long way, not off; the fat bubbles themselves also stir up some immune response, which actually helps the learning." },
    { kind: "simplified", text: "The spike's change of shape is drawn simply: the real change happens in several stages, and the two prolines that lock it sit at a turn between two helices." },
    { kind: "estimate", text: "A few hours for Cas9 to find a single target was measured in E. coli with single-molecule methods; it varies a lot between cells and conditions." },
    { kind: "debated", text: "The CRISPR treatment for sickle cell disease: 28 of 29 patients without a severe pain crisis for at least a year comes from studies with no control group; it needs chemotherapy to empty the bone marrow first, and long-term benefits and risks are still being followed." },
    { kind: "simplified", text: "The giant-dish animation is an illustration: in the real experiment the bacteria also move and compete, and many resistance mutations with different costs appear; \"about ten days\" is the adaptation time the paper reports for trimethoprim." },
    { kind: "estimate", text: "About ten billion new HIV particles a day is a 1990s estimate for untreated patients, and it varies a lot from person to person." },
    { kind: "simplified", text: "The weight-loss drug act covers only the main idea behind GLP-1 drugs (making the signal last longer), not every route by which they act or their side effects. The numbers after stopping are averages from one trial; individuals vary a lot, and the diet and exercise coaching stopped at the same time. \"A loop that defends body weight\" is a simplification." },
  ],
  sources: [
    "Wolff JA et al. (1990). Direct gene transfer into mouse muscle in vivo. <i>Science</i> 247:1465–1468. (mRNA injected into mouse muscle in 1990)",
    "Moderna, Inc. (2020). Form 8-K exhibit 99.1, 16 March 2020. (Sequence settled on 13 January, first dose on 16 March)",
    "Röltgen K et al. (2022). Immune imprinting, breadth of variant recognition, and germinal center response in human SARS-CoV-2 infection and vaccination. <i>Cell</i> 185:1025–1040. (Traces of mRNA in lymph nodes)",
    "Karikó K, Buckstein M, Ni H, Weissman D (2005). Suppression of RNA recognition by Toll-like receptors: the impact of nucleoside modification and the evolutionary origin of RNA. <i>Immunity</i> 23:165–175. <a href=\"https://doi.org/10.1016/j.immuni.2005.06.008\">doi:10.1016/j.immuni.2005.06.008</a> (The swapped letter)",
    "McLellan JS et al. (2013). Structure-based design of a fusion glycoprotein vaccine for respiratory syncytial virus. <i>Science</i> 342:592–598. (RSV's protein locked in its before shape)",
    "Pallesen J et al. (2017). Immunogenicity and structures of a rationally designed prefusion MERS-CoV spike antigen. <i>PNAS</i> 114:E7348–E7357. (Two prolines lock a coronavirus spike)",
    "Wrapp D et al. (2020). Cryo-EM structure of the 2019-nCoV spike in the prefusion conformation. <i>Science</i> 367:1260–1263. (The two prolines that lock the shape)",
    "Mojica FJM, García-Martínez J, Soria E (2005). Intervening sequences of regularly spaced prokaryotic repeats derive from foreign genetic elements. <i>Journal of Molecular Evolution</i> 60:174–182.",
    "Barrangou R et al. (2007). CRISPR provides acquired resistance against viruses in prokaryotes. <i>Science</i> 315:1709–1712. (The yoghurt cultures)",
    "Jinek M, Chylinski K, Fonfara I, Hauer M, Doudna JA, Charpentier E (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. <i>Science</i> 337:816–821. <a href=\"https://doi.org/10.1126/science.1225829\">doi:10.1126/science.1225829</a>",
    "Jones DL et al. (2017). Kinetics of dCas9 target search in Escherichia coli. <i>Science</i> 357:1420–1424. (Hours to find a target)",
    "Frangoul H et al. (2021). CRISPR-Cas9 gene editing for sickle cell disease and β-thalassemia. <i>New England Journal of Medicine</i> 384:252–260. (Switching fetal haemoglobin back on)",
    "Baym M et al. (2016). Spatiotemporal microbial evolution on antibiotic landscapes. <i>Science</i> 353:1147–1151. <a href=\"https://doi.org/10.1126/science.aag0822\">doi:10.1126/science.aag0822</a> (The giant dish)",
    "European Medicines Agency (2023). Casgevy: EPAR summary. (28 of 29 patients without a severe pain crisis for at least a year)",
    "Perelson AS et al. (1996). HIV-1 dynamics in vivo. <i>Science</i> 271:1582–1586. (About ten billion new viruses a day)",
    "Hammer SM et al. (1997). A controlled trial of two nucleoside analogues plus indinavir in persons with HIV infection. <i>New England Journal of Medicine</i> 337:725–733. (Three drugs at once)",
    "Blundell J et al. (2017). Effects of once-weekly semaglutide on appetite, energy intake, control of eating, food preference and body weight in subjects with obesity. <i>Diabetes, Obesity and Metabolism</i> 19:1242–1251. (Eating less, no rise in resting energy use)",
    "Wilding JPH et al. (2022). Weight regain and cardiometabolic effects after withdrawal of semaglutide: the STEP 1 trial extension. <i>Diabetes, Obesity and Metabolism</i> 24:1553–1564. (Two-thirds regained a year after stopping)",
    "Lau J et al. (2015). Discovery of the once-weekly glucagon-like peptide-1 (GLP-1) analogue semaglutide. <i>Journal of Medicinal Chemistry</i> 58:7370–7380. (An oily tail, one shot a week)",
  ],
};
