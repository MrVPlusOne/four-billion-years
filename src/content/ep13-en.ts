import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, bridge, sim, story, t } = markup("en");

const MRNA = (w = "mRNA") => t(w, "Messenger RNA: a working copy taken from the DNA, which ribosomes read to build a protein. It is broken down once used. Episode 4.");
const RIBOSOME = (w = "ribosome") => t(w, "The machine that reads mRNA one three-letter word at a time and links amino acids into a protein; its core is RNA. Episode 4.");
const SPIKE = (w = "spike protein") => t(w, "The protein sticking out of the coronavirus like the points of a crown; the virus uses it to get into cells.");
const GERMINAL = (w = "germinal centres") => t(w, "Little evolution workshops in the lymph nodes, where B cells mutate fast and compete to bind tightest, and the best are kept. Episode 11.");
const CAS9 = (w = "Cas9") => t(w, "A protein bacteria use to cut viral DNA. It carries a short guide RNA and cuts wherever the guide matches.");
const PROTEIN = (w = "protein") => t(w, "A chain of amino acids folded into a 3D machine; its shape decides what it does. Episode 5.");

export const ep13En: Episode = {
  number: 13,
  title: "Old Rules, New Tools",
  subtitle: "Whose tricks do CRISPR and mRNA vaccines borrow?",
  minutes: 35,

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
<p>How could it be so fast? Because this vaccine is just <strong>a piece of text</strong>. Nobody had to grow virus in eggs or make protein in a factory: write down the recipe for one of the virus's ${PROTEIN()}s, and your own cells do the rest.</p>`,
)}
<p>Behind those two days lay years of work on other coronaviruses. So when the thirty thousand letters arrived, scientists knew to look for the part that spells out the spikes the virus uses to get into a cell.</p>
<p>Everything this took, you have met in the last twelve episodes: a copy that gets read and then thrown away, an oily skin that builds itself, a ${PROTEIN()} whose shape is everything, and an evolution machine running in your lymph nodes.</p>
<p>This is the last episode. No new rules this time: we take the ones you already have and use them to read a few things you've seen in the news. You'll find they are no more mysterious than a bacterium dividing in a soup.</p>`,
  },

  acts: [
    {
      title: "A message that expires",
      html: `
<p>Back to episode 4. When your cell makes a ${PROTEIN()}, it doesn't work from the DNA directly. It first makes a working copy, called ${MRNA()}; a ${RIBOSOME()} reads the copy word by word and assembles the ${PROTEIN()}. The copy is soon broken down, while the original stays locked in the nucleus.</p>
<p>An mRNA vaccine slips a few of these copies into cells. They carry the recipe for just one thing: the ${SPIKE()} on the surface of the coronavirus.</p>
${bet(
  "lifetime",
  "Once injected, how long does the mRNA stay in the body?",
  [
    { label: "Days to weeks", reply: "You called it." },
    { label: "Several years", reply: "If it were that sturdy, the vaccines wouldn't need freezers at tens of degrees below zero." },
    { label: "For good: it gets written into your DNA", reply: "That's the most common worry, and it deserves a proper answer." },
  ],
  `<p>Days to weeks. mRNA is a delicate molecule, and cells are full of enzymes whose job is to break it down: exactly what you'd expect of the working copy in episode 4. Most of it is gone within days; one study still found small traces in lymph nodes a month or two later, which is where the immune system does its learning.</p>
<p>Nor does it get written into your DNA. To change DNA, it would have to get into the nucleus and be copied back into DNA by an enzyme that turns RNA into DNA. Vaccine mRNA stays outside the nucleus and is broken down once read. It is a sticky note, not a renovation.</p>
<p>Press Play to see the next ten days inside one cell.</p>
${sim("mrna", "A schematic animation, with time squeezed. A real dose holds huge numbers of these little bubbles, which reach many cells at the injection site and in nearby lymph nodes.")}`,
)}
<p>For the note to work, it has to clear three hurdles, and each one uses a rule from an earlier episode.</p>
<ul>
<li><strong>It has to get in.</strong> Naked mRNA is shredded within minutes and can't cross a cell membrane. So it is packed into tiny fat bubbles. The cell swallows a bubble whole, wrapped in a little pouch of membrane; only a small share of the mRNA escapes from the pouch into the cell to be read, and the rest is broken down inside it. That skin is made of the same kind of molecules as episode 2's, with a water-loving head and an oily tail, arranging themselves.</li>
<li><strong>It mustn't alarm the cell.</strong> A cell that sees foreign RNA takes it for a viral invasion, sounds the alarm and destroys it (as episode 11 said, telling self from other is the immune system's first job). The fix is to swap one of the mRNA's letters for a slightly modified version, and the cell stops panicking. It's the alarm about the RNA itself that quietens down. The ribosome still reads the altered letter as the original one, so the immune system still gets to see the spike protein.</li>
<li><strong>It has to be the right shape.</strong> The ${SPIKE()} changes shape violently at the moment it breaks into a cell, and what the immune system needs to learn is its shape before the change. An antibody that fits over the part of the spike that grips a cell can stop the virus attaching in the first place. Researchers changed two amino acids in the sequence, like a pin in a folding knife, to lock it in the "before" shape. Episode 5: shape is function.</li>
</ul>
<p>The rest is up to episode 11's learning machine. The cells display the ${SPIKE()} on their surface; immune cells learn its look, mutate and select round after round in the ${GERMINAL()}, and make antibodies that fit better and better. By the time the real virus arrives, the exam has already been sat once.</p>
${story(
  "The letter that was swapped",
  `<p>Katalin Karikó, a Hungarian-born biochemist, wanted to treat disease with mRNA from the 1990s on. Her grant applications were turned down again and again, and in 1995 her university demoted her. The obstacle was that alarm: injected mRNA set off fierce inflammation. In 2005 she and the immunologist Drew Weissman found that swapping one letter in the RNA for a modified version that the cell's own RNA already contains kept the alarm quiet. Fifteen years later this discovery was the basis of billions of vaccine doses, and in 2023 the two of them shared the Nobel Prize.</p>`,
)}`,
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
<p>The list is only a memory; the work is done by a pair of scissors such as ${CAS9()}. It carries a short guide RNA copied from the list and bumps around the cell at random (episode 2: everything in a cell finds everything else by random collisions). Wherever it lands on the DNA, it first checks for a tiny two-letter tag next to it. Only if the tag is there does it pry the DNA open and compare the guide letter by letter (episode 4: A pairs with T, G with C). If everything matches, it cuts. What about the bacterium's own copy on the list? The letters match, but the little tag alongside is missing, so the scissors leave the list alone.</p>
${sim("crispr", "A schematic animation. Real guides are 20 letters long and must find their one target among millions to billions of letters; in a bacterium a single Cas9 takes a few hours to find it.")}
<p>In 2012 Jennifer Doudna and Emmanuelle Charpentier showed that by swapping the guide, these scissors could be sent to cut any stretch of DNA you choose. When the cell patches the cut it often makes a small mistake, and the gene is knocked out; supply a template at the same time, and the cell repairs from the template, rewriting a few letters. In 2020 the two of them shared the Nobel Prize.</p>
${bet(
  "casgevy",
  "In 2023 the first CRISPR treatment was approved, for sickle cell disease (episode 5: one wrong amino acid in haemoglobin). What does it change?",
  [
    { label: "It corrects the wrong letter", reply: "The most direct idea. However…" },
    { label: "It turns back on a gene that switched off after birth", reply: "You called it." },
    { label: "It makes red blood cells do without haemoglobin", reply: "Red cells can't manage without it. But thinking about working around the problem is the right instinct." },
  ],
  `<p>It turns back on a gene that switched off after birth. Before birth a baby relies mostly on fetal haemoglobin. Soon after birth, developing red blood cells make more of a protein that acts like the blocker in episode 6. It shuts down the fetal haemoglobin gene. The adult kind takes over. In this patient, that’s sickle haemoglobin, which can make red cells sickle when oxygen runs low.</p>
<p>Doctors take the patient’s own blood stem cells out of the body, use CRISPR to disrupt a small stretch of DNA and return the cells. That stretch is a switch for the blocker. New red cells make less of the blocker as they develop, so fetal haemoglobin can help carry oxygen again.</p>
${sim("fetal-haemoglobin", "Cutting the switch on the left lets the fetal gene on the right come back on. The original wrong letter is still there (schematic).")}
<p>That's episode 6's lesson: a genome is more like a circuit of switches than a list you can correct line by line.</p>`,
)}
<p>Remember the stiff fibres that bent red blood cells out of shape in episode 5? With more fetal haemoglobin sharing the space, sickle haemoglobin is less concentrated, so its molecules are less likely to stick together into long fibres when oxygen runs low.</p>
${bridge(
  `<p>People often say DNA is life's source code and gene editing is fixing bugs. That's half right: it really is editing a written text. But it misleads in two places. First, most traits aren't set by one line of code: height is thousands of small effects added together (episode 8), and changing one line does almost nothing. Second, the same text is read through different switches in different cells (episode 6), so changing it often has knock-on effects everywhere. The treatment above succeeded by sidestepping both: it flipped a single switch, and only in the cells that make blood.</p>`,
)}`,
    },
    {
      title: "Episode 1 in the hospital",
      html: `
<p>Episode 1 said: copying, copying mistakes and limited space are all it takes for selection to happen. That wasn't just about four billion years ago.</p>
<p>In 2016 a lab at Harvard built a giant dish, 60 cm by 120 cm, and laid bands of antibiotic across it: none at the edges, then, moving inwards, 3 times, 30 times and 300 times the dose that kills ordinary bacteria, and 3,000 times in the middle. They put E. coli at both ends and filmed.</p>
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
<p>Now switch "How the drug is laid out" to "full strength at once". With no steps in between, the bacteria can't get across at all: they would need several mutations at the same time, which is so unlikely it practically never happens. <strong>Resistance climbs one step at a time.</strong> It is episode 1's landscape: selection can only climb in small steps.</p>`,
)}
<p>The same logic can be turned around. HIV copies itself very sloppily (episode 1: living on the edge of the error threshold), so against a single drug it soon produces a variant that dodges it. From 1996, doctors gave three drugs at once: to escape, the virus has to collect mutations against all three drugs in the same copy, and that is far harder. That is how HIV went from a death sentence to a long-term, manageable condition.</p>`,
    },
    {
      title: "Reading the news yourself",
      html: `
<p>Two more, quickly.</p>
<p><strong>Predicting protein shapes.</strong> Episode 5 said a ${PROTEIN()}'s shape is almost entirely written in its sequence, and that evolution has left a record, across thousands of related sequences, of which positions change together. Today's programs, such as AlphaFold, which burst onto the scene in 2020, read exactly that record, and have predicted the rough shapes of more than two hundred million ${PROTEIN()}s. They don't get around biology; they read the notes evolution wrote.</p>
<p><strong>Weight-loss drugs.</strong> After you eat, your gut releases a hormone that tells the pancreas and brain "food has arrived": a signal in episode 10's control loops. The body's own version is broken down in the blood within minutes. The new drugs change a few of its parts and hang an oily tail on it so it clings to a large protein in the blood (episode 2: water-fearing things stick together), and one injection lasts a week. The changes make it harder for the usual enzyme to break the drug down, and the kidneys have trouble filtering it out while it's attached to that big protein. The grip is loose enough for a little of the drug to keep slipping free. The altered molecule still fits the hormone's receptors, the proteins that pick up signals on the cell surface (episode 9). Long after the meal is over, the brain keeps hearing "food has arrived", so people feel less hungry, eat less and can lose weight over time.</p>
<p>Next time you meet an unfamiliar biological term in the news, try asking it four questions:</p>
<ol>
<li><strong>What is copying, and what is being selected?</strong> (episode 1)</li>
<li><strong>Where does the energy come from, and how do things get delivered?</strong> (episodes 2, 3 and 10)</li>
<li><strong>Where is the information written, and where are the switches?</strong> (episodes 4 to 6, and 9)</li>
<li><strong>Which level is at odds with which?</strong> (episodes 7, 8, 11 and 12)</li>
</ol>
<p>Try it on a scene this course never covered. An Antarctic winter: tens of degrees below zero, and a gale blowing. Thousands of male emperor penguins press together in one great crowd, each with an egg on his feet, going months without food. The fuel keeping them warm is the fat they put on while feeding at sea.</p>
${bet(
  "huddle",
  "The penguins on the outside face the wind and are far colder than those inside. What happens to the huddle over the months?",
  [
    { label: "The strong hold the middle; the weak freeze on the edge", reply: "Episodes 1 and 12 both warned that where there's a benefit, someone tries to grab it. But this crowd works another way…" },
    { label: "They take turns: the edge slowly moves inside", reply: "You called it." },
    { label: "The huddle stays put and the edge just endures", reply: "Packed that tight, it does look as if nobody could move. But on film the whole huddle is creeping…" },
  ],
  `<p>They take turns. Researchers set up cameras on the ice through several winters. Birds on the windward edge shuffle along the side of the huddle to the sheltered end and squeeze in. As one after another does this, the whole huddle creeps across the ice as if slowly rolling, and the birds who were on the outside end up in the middle. Nobody is in charge; each bird is just trying to get out of the wind.</p>
<p>Run it through the four questions. <strong>Where does the energy come from, and how does it get where it's needed?</strong> A penguin standing alone loses heat from its whole body. Thousands packed together are like episode 10's elephant: a bigger volume, so each bird has far less surface exposed, and the inside of the huddle can be tens of degrees warmer than the air. <strong>Which level is struggling with which?</strong> The warmth belongs to everyone, but someone always has to stand in the coldest spot; here the wind and the shuffling rule make sure everyone gets a turn.</p>`,
)}
<p>Give it a go. The terms below are a mix of old and new: some came up earlier, some never did. Pick an episode to hang each one on.</p>
${sim("placeit", "Nothing is scored: plenty of things fit on more than one episode.")}`,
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

  keep: "Today's biotechnology all runs on the same old rules: copying and selection, jostling and membranes, lookup tables and folding, switches and levels. Understand the rules and the news stops being a foreign language.",
  caveats: [
    { kind: "simplified", text: "The penguins' turn-taking emerges from how the whole huddle moves; it is not a rota. How fast birds move and how warm the inside gets vary a lot with the weather and the size of the huddle." },
    { kind: "estimate", text: "Where vaccine mRNA goes: most of it breaks down within days at the injection site and in nearby lymph nodes; one study found small amounts in lymph-node germinal centres up to about two months after vaccination. How long exactly varies from person to person and with the detection method." },
    { kind: "mainstream", text: "Vaccine mRNA does not change human DNA: it does not enter the nucleus, and normal cells have no route for copying it back into DNA and inserting it into the genome. One cell-line experiment reported signs of reverse transcription in a dish, but there is no evidence of this happening in the body or of integration into the genome." },
    { kind: "estimate", text: "A few hours for Cas9 to find a single target was measured in E. coli with single-molecule methods; it varies a lot between cells and conditions." },
    { kind: "simplified", text: "The giant-dish animation is an illustration: in the real experiment the bacteria also move and compete, and many resistance mutations with different costs appear; \"about ten days\" is the adaptation time the paper reports for trimethoprim." },
    { kind: "simplified", text: "The weight-loss drug passage only covers the main idea behind GLP-1 drugs (making the signal last longer), not every route by which they act or their side effects." },
    { kind: "simplified", text: "Which episode each term in the closing game hangs on is the author's choice; many things span several episodes." },
  ],
  sources: [
    "Moderna, Inc. (2020). Form 8-K exhibit 99.1, 16 March 2020. (Sequence settled on 13 January, first dose on 16 March)",
    "Röltgen K et al. (2022). Immune imprinting, breadth of variant recognition, and germinal center response in human SARS-CoV-2 infection and vaccination. <i>Cell</i> 185:1025–1040. (Traces of mRNA in lymph nodes)",
    "Karikó K, Buckstein M, Ni H, Weissman D (2005). Suppression of RNA recognition by Toll-like receptors: the impact of nucleoside modification and the evolutionary origin of RNA. <i>Immunity</i> 23:165–175. (The swapped letter)",
    "Wrapp D et al. (2020). Cryo-EM structure of the 2019-nCoV spike in the prefusion conformation. <i>Science</i> 367:1260–1263. (The two prolines that lock the shape)",
    "Mojica FJM, García-Martínez J, Soria E (2005). Intervening sequences of regularly spaced prokaryotic repeats derive from foreign genetic elements. <i>Journal of Molecular Evolution</i> 60:174–182.",
    "Barrangou R et al. (2007). CRISPR provides acquired resistance against viruses in prokaryotes. <i>Science</i> 315:1709–1712. (The yoghurt cultures)",
    "Jinek M, Chylinski K, Fonfara I, Hauer M, Doudna JA, Charpentier E (2012). A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity. <i>Science</i> 337:816–821.",
    "Jones DL et al. (2017). Kinetics of dCas9 target search in Escherichia coli. <i>Science</i> 357:1420–1424. (Hours to find a target)",
    "Frangoul H et al. (2021). CRISPR-Cas9 gene editing for sickle cell disease and β-thalassemia. <i>New England Journal of Medicine</i> 384:252–260. (Switching fetal haemoglobin back on)",
    "Baym M et al. (2016). Spatiotemporal microbial evolution on antibiotic landscapes. <i>Science</i> 353:1147–1151. (The giant dish)",
    "Hammer SM et al. (1997). A controlled trial of two nucleoside analogues plus indinavir in persons with HIV infection. <i>New England Journal of Medicine</i> 337:725–733. (Three drugs at once)",
    "Varadi M et al. (2024). AlphaFold Protein Structure Database in 2024. <i>Nucleic Acids Research</i> 52:D368–D375. (Over two hundred million predicted structures)",
    "Lau J et al. (2015). Discovery of the once-weekly glucagon-like peptide-1 (GLP-1) analogue semaglutide. <i>Journal of Medicinal Chemistry</i> 58:7370–7380. (An oily tail, one shot a week)",
    "Gilbert C et al. (2006). Huddling behavior in emperor penguins: dynamics of huddling. <i>Physiology &amp; Behavior</i> 88:479–488. (Temperatures inside a huddle, and birds moving in and out)",
    "Zitterbart DP et al. (2011). Coordinated movements prevent jamming in an emperor penguin huddle. <i>PLoS ONE</i> 6:e20260. (The whole huddle creeping)",
    "Waters A, Blanchette F, Kim AD (2012). Modeling huddling penguins. <i>PLoS ONE</i> 7:e50277. (Edge birds moving downwind, so the huddle drifts)",
  ],
};
