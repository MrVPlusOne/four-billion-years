import type { Episode } from "./types";
import { markup } from "./markup";

const { bet, sim, story, t } = markup("en");

const PROTEIN = (w = "protein") => t(w, "The large molecules that do the work in a cell, each a chain of amino acids folded up. Enzymes, motors, channels and receptors are mostly proteins.");

export const ep2En: Episode = {
  number: 2,
  title: "A Boiling Soup",
  subtitle: "Can a cell deliver cargo by random collisions?",
  minutes: 40,

  opening: {
    title: "Specks from pollen",
    html: `
<p>Who could wall off little rooms in last episode’s soup before there were any cells? Start with a drop of water.</p>
<p>Soak some pollen in the drop and look through a microscope. Pick out one tiny speck that’s come loose from the pollen.</p>
${sim("brownian", "A two-dimensional model. The water molecules are drawn much too large and there are far too few of them.")}
<p>Tap “If you could see the water molecules”.</p>
<p>Now think of the water inside you.</p>
${bet(
  "hits",
  `About how many times a second does a ${PROTEIN()} molecule in one of your cells get hit by water molecules?`,
  [
    { label: "About a thousand", reply: "A thousand a second is already far faster than a heartbeat. But water molecules are tiny and fast, and they crowd all around the protein…" },
    { label: "About a million", reply: "A million sounds like it must be the limit. But every water molecule is jostling non-stop, and thousands of them touch the protein…" },
    { label: "About a trillion", reply: "You called it, and you weren't afraid to guess big." },
  ],
  `<p>A trillion comes closest, and even that can be low. Take a protein found in egg white. Just counting visits by water molecules to its surface can give you tens of trillions a second.</p>
<p>Why doesn’t the protein go flying? While water molecules push from the left, others push from the right. Most of the pushes from all sides cancel out. A little extra shove here or there is enough to send the protein jiggling and spinning.</p>`,
)}
${story(
  "A chip off the Sphinx",
  `<p>In the summer of 1827 the Scottish botanist Robert Brown wondered if the jiggling was a sign of life. The pollen did come from a living plant. So he tried specimens that had been dry for years, then powdered rock, even a chip of stone from the Sphinx in Egypt. Make the specks small enough and they all jiggled. Life had nothing to do with it.</p>
<p>Nearly eighty years later, in 1905, a 26-year-old Albert Einstein worked out how far a speck would typically stray from its starting point in a given time if invisible water molecules were pushing it around. A few years later the French physicist Jean Perrin measured that distance under a microscope and used Einstein’s formula backwards to work out how small molecules were. Even sceptics began to believe in atoms.</p>`,
)}
<p>Textbooks often draw a cell as a quiet factory, with tidy workshops and parts gliding along conveyor belts. In a real cell, big molecules like ${PROTEIN()}s take up about a quarter to a third of the space, and every one of them is shaking, spinning and jumping.</p>
<p>At this scale, almost nothing coasts. A swimming bacterium that stops paddling comes to a halt in less than the width of an atom. Shrink the swimmer but keep its speed the same. Its mass falls much faster than the drag on it, so the water can stop it almost at once.</p>
<p>Almost everything in a cell happens in two steps. Random collisions bring molecules together, and once they meet, either they fit or they don’t.</p>
<p>Some of your nerve cells stretch a metre, all the way from your spinal cord to your toes. Can random collisions deliver a protein made at one end to the other?</p>`,
  },

  acts: [
    {
      title: "How far a random walk gets you",
      html: `
<p>First, let's see how random battering delivers things. Below, four hundred molecules are released from the centre, each one knocked about at random. For comparison, the orange dot marches in a straight line at a steady speed.</p>
${sim("diffusion", "Dashed circle: the distance a wandering molecule typically reaches.", { mode: "walk" })}
<p>At first the wandering molecules spread quite quickly, keeping pace with the marcher. But soon they seem to run out of steam. They’re still taking steps just as fast. But a step back undoes a step forward, and only the part that doesn’t cancel out gets them anywhere. The marcher's distance grows in proportion to time; the wanderers' typical distance only grows with the <em>square root</em> of time. Turned around: <strong>the time a random walk takes grows with the square of the distance.</strong> Ten times further takes a hundred times longer.</p>
<p>That is the rule of diffusion. It isn't about any particular molecule; it applies to anything being knocked about at random. Any one molecule is equally likely to go either way. But more start on the crowded side, so on balance more cross from there.</p>
${bet(
  "meter",
  "How long would it take an oxygen molecule in water to wander 1 metre? (For reference: crossing a bacterium takes less than a millisecond.)",
  [
    { label: "A few minutes", reply: "In a straight line it wouldn't take nearly that long. But it is wandering…" },
    { label: "About a day", reply: "You've already allowed for the wandering, which is right. But the slowness of a random walk grows with the square of the distance…" },
    { label: "Several years", reply: "You called it." },
  ],
  `<p>Several years: about two or three. Drag the distance below and see:</p>
${sim("diffusion", "Each small tick multiplies distance by ten. The time estimate uses three-dimensional diffusion, t ≈ L² / 6D.", { mode: "scale" })}`,
)}
<p>Read along the ruler:</p>
<ul>
<li>Across a bacterium (about 1 micrometre), diffusion is practically instant. Bacteria need no plumbing at all; things simply arrive.</li>
<li>Across one of your cells (about 20 micrometres), oxygen takes a few tens of milliseconds, and even a ${PROTEIN()} only takes a few seconds.</li>
<li>Over 1 millimetre, oxygen takes a minute or two.</li>
<li>Over 1 metre, oxygen takes several years, and a ${PROTEIN()} several hundred.</li>
</ul>
<p>A protein is much bigger than an oxygen molecule, so it feels more drag. In a crowded cell it also has to dodge other big molecules.</p>
<p>Some of your nerve cells reach all the way from your spinal cord to your toes, about a metre. A ${PROTEIN()} made in the cell body would take centuries to wander down to the toe. So nerve cells are laid with tracks, and motor ${PROTEIN()}s carry cargo along them step by step, covering tens to hundreds of millimetres a day. This is one of the few real conveyor belts in a cell, and it only appears where diffusion really can't cope.</p>
<p>Watch the motor’s front foot. Before each step it waits for a molecule of ATP, the cell’s energy currency, to bump into it and power the step.</p>
${sim("motor", "A schematic animation, slowed down a lot. The motor has two feet and steps forward with them in turn, the way you walk. The two lanes at the bottom show how far the same cargo gets from the start when a motor pulls it, and when it is left to wander.")}
<p>Set ATP to "scarce" and it stops and starts. Even this conveyor belt gets its supplies by random collisions.</p>`,
    },
    {
      title: "How big is too big",
      html: `
<p>The square law of diffusion also puts an upper limit on the size of living things.</p>
${bet(
  "lump",
  "A tightly packed lump of cells has no blood vessels and lives only on oxygen seeping in from its surface. How big can it grow with every cell inside still alive?",
  [
    { label: "The size of a grain of sand, a fraction of a millimetre", reply: "You called it." },
    { label: "The size of a grape, two centimetres", reply: "Two centimetres doesn't sound far. But…" },
    { label: "Any size, as long as there is enough food", reply: "Food is only half the story. The other half is whether it can be delivered." },
  ],
  `<p>Only a fraction of a millimetre. Oxygen seeping into breathing tissue gets about 0.1 to 0.2 millimetres before the cells along the way have used it all up. Drag the radius below:</p>
${sim("oxygen", "The arrows show oxygen penetrating about 0.15 mm from the surface. Cells beyond its reach, shown as grey squares, slowly die.")}
<p>This isn't just a model. When cancer cells are grown in the lab as little balls without blood vessels, the cells in the middle usually start dying once the ball is about half a millimetre across.</p>`,
)}
<p>There are two ways out.</p>
<p><strong>Flatten yourself.</strong> Press "the same cells pressed into a sheet": every cell is close to the surface, and they all live. This is what flatworms do. They have no lungs and no blood vessels, and their bodies are as flat as a leaf.</p>
<p><strong>Build the surface into the body.</strong> That is what blood vessels are. In tissues that use a lot of oxygen, almost every cell is within about 0.2 millimetres of the nearest capillary. Your heart, blood vessels and lungs are all answers to the same question: diffusion only works within a millimetre or so, so what do you do when you are big? The episode on bodies will follow this thread.</p>
<p>Looking back, the reasoning here is different from the last episode. The rules there (copying, copying mistakes, limited space) were an algorithm; the rule here is physics: whenever things are delivered by random battering, the square law is unavoidable. It does have conditions: how fast the molecules are used up along the way, and whether any flow is helping. Physical laws tell you what can't be exceeded; life finds its way within those lines.</p>`,
    },
    {
      title: "Oil and water",
      html: `
<p>Random battering doesn't only spread things out. Sometimes it pushes things together.</p>
<p>Pour oil into water and they separate. People often say oil and water repel each other, but that isn't quite right: oil molecules and water molecules actually attract each other a little. The real reason lies with the water itself. Water molecules hold hands with each other (these are hydrogen bonds), constantly switching partners. An oil molecule in the middle stops the water molecules around it from holding hands properly, so they have to line up around it in a more constrained arrangement. Squeeze the oil into one blob and the fewest water molecules are disturbed, leaving the water as free as possible. <strong>It is the restless motion of water that pushes oil together.</strong> This is called the hydrophobic effect.</p>
${sim("assembly", "A simplified two-dimensional model: the water isn't drawn; its effect is simplified to \"water-fearing beads attract each other\", plus random collisions.", { start: "oil" })}
<p>Scattered oil molecules slowly gather into droplets.</p>
${bet(
  "lipid",
  "Now switch to a different molecule: one end loves water (the blue head), the other end fears it (the yellow tail), like soap. Sprinkled into water, what will it form?",
  [
    { label: "Blobs, just like oil", reply: "The tails do want to huddle together. But what about the heads? Switch over and see." },
    { label: "It spreads out evenly, since one end loves water", reply: "The heads do like water. But what about the tails? Switch over and see." },
    { label: "Layers, tails in and heads out", reply: "You called it. Switch over and see." },
  ],
  `<p>Switch to "molecules with a water-loving head and an oily tail" above. They hide their tails and turn their heads towards the water, forming little clusters and double-layered sheets. Now press "Arrange them into a bubble": two layers of molecules, tail to tail, with water inside and outside. That bubble will hold together indefinitely.</p>
<p>That is what a membrane looks like. Every cell in your body is wrapped in a layer just like this, called a lipid bilayer. It is about 5 nanometres thick, one twenty-thousandth of the thickness of a sheet of paper.</p>`,
)}
<p>A few things are worth stopping for:</p>
<ul>
<li><strong>Nobody builds it.</strong> No ${PROTEIN()}s, no design, no extra energy supply: just water and heat. The membrane builds itself. This is called self-assembly.</li>
<li><strong>It heals itself.</strong> Click on the bubble to poke a hole in it. The hole exposes water-fearing tails to water, the most awkward state there is, and the jostling quickly pushes them back together.</li>
<li><strong>It likes to close up.</strong> The edge of a double-layered sheet also exposes tails, so large sheets tend to curl up and close into a bubble with no edges. A skin that closes itself and heals itself.</li>
<li><strong>It can't take too much cold or heat.</strong> Turn the heat up to "very hot" and the membrane gets knocked apart; turn it down to "cold" and the scattered molecules barely move, taking a very long time to find each other. This is one reason life only works within a certain range of temperatures.</li>
</ul>
${story(
  "Membranes from the sky",
  `<p>In 1969 a meteorite fell near the town of Murchison in Australia, and scientists found all kinds of organic molecules inside it. In 1985 the American biochemist David Deamer extracted some soap-like molecules from it and put them in water, and they formed membrane-like bubbles all by themselves. Later, Jack Szostak's lab found that bubbles made of fatty acids can "eat" fatty acid molecules from around them and grow, and once they have stretched into long thin shapes, a gentle stir splits them into several smaller bubbles. The skin grows faster than the volume it encloses, leaving enough spare skin to stretch into a long tube. Where the tube pinches in, the two sides can each seal up.</p>
<p>These experiments show that the materials for a membrane aren't hard to come by, and that membranes can grow and divide without any biological machinery. Whether the first cells really came about this way is still a hypothesis.</p>`,
)}`,
    },
    {
      title: "Giving the soup some rooms",
      html: `
<p>Now back to the end of the last episode. In an open soup the free riders always win: everyone can use the catalyst the helpers make, and since free riders pay nothing, they copy a bit faster than the helpers at every step. But now we have membranes.</p>
${bet(
  "bags",
  `Pack the replicators into little bubbles, so the catalyst is only shared within each bubble. Do the helpers still disappear?`,
  [
    { label: "Yes, someone in each bubble still cheats", reply: "You're right that someone in each bubble still cheats. But…" },
    { label: "The helpers survive", reply: "You called it." },
    { label: "It's all down to luck", reply: "Luck does play a part. But…" },
  ],
  `${sim("freerider", "Each circle is a little bubble. When a bubble holds enough, it splits in two, with its molecules shared out at random; the new bubble flies off and pushes out another bubble chosen at random. In the bubbles, free riders have already crept in from the start, more in some bubbles than others.")}
<p>Press Play on "Open water" first to recap how the last episode ended, then switch to "In little bubbles".</p>
<p>In slow motion, keep your eye on a pale bubble, one with lots of red squares inside. The orange arc around it fills up slowly, and often, before it ever gets to split, a new bubble from somewhere else flies in and replaces it. Bright green bubbles are the opposite: their arcs fill up and split again and again. Once you've seen it, switch to "Fast" to watch the long run, and keep an eye on the split counts below.</p>
<p>The helpers survive, and most of the time they are in the majority. Look closely at what happens inside one bubble: within each bubble the free riders still have the edge and copy faster than the helpers next to them. But a bubble where free riders have multiplied has less catalyst, so the whole bubble slows down, splits less often and soon gets pushed out by other bubbles. Bubbles with plenty of helpers grow fast and split often, and the new bubbles they split into are mostly helpers too.</p>`,
)}
<p>The key point: <strong>selection now happens at two levels.</strong> Inside a bubble, molecules compete with molecules; between bubbles, whole bubbles compete too. The membrane keeps helpers together with their relatives, so the benefits of the catalyst go only to their own kind. When competition between bubbles outweighs competition within them, cooperation can win.</p>
<p>This is the first time we've seen a new "individual" being born: a bubble that starts being selected as a whole.</p>
${story(
  "An experiment that really did this",
  `<p>In 2016, a team of Japanese and Hungarian researchers ran exactly this experiment with tiny water-in-oil droplets. In open solution, useful RNA was quickly wiped out by short, parasitic RNA. But when they repeatedly packed the RNA into droplets, picked out the droplets that were still active and mixed them back together, the useful RNA survived for good.</p>
<p>Earlier, in 2004, Szostak's lab also found that bubbles containing RNA "steal" membrane material from empty bubbles nearby and grow. The RNA and the tiny charged particles around it draw water into the bubble, stretching the skin tight. Fatty acids move between bubbles, and joining a taut skin eases its tension, so more come than go. That means the more replicators a bubble holds, the faster it grows: for the first time, the interests of genes and their skin were tied together.</p>
<p>Whether the earliest life crossed this step in this way is still a hypothesis.</p>`,
)}
<p>This pattern runs through the whole course. Every time a new level appears, whether cells, many-celled bodies or ant colonies, it has to solve the same problem: get the members of the level below to cooperate instead of free riding. And once it has solved it, new traitors spring up inside. Later on you'll see that cancer cells are the free riders of the body.</p>`,
    },
  ],

  ending: {
    title: "A wall that is also a battery",
    html: `
<p>Once there is a skin, there is an inside and an outside. That brings a new problem, and a new opportunity.</p>
<p>The problem: whatever is inside the bubble needs to eat and drink. Raw materials have to come in and waste has to go out, but the membrane won't let most things through. A water molecule is slightly positive at one end and slightly negative at the other. A charged particle attracts a whole crowd of these neighbours and would have to give up their company to enter the oily middle of the membrane. So real cell membranes are studded with all kinds of gates and pumps, all of them ${PROTEIN()}s, that let things in and out selectively.</p>
<p>The opportunity: the two sides of a wall can be different. If there is more of something on one side than the other, that difference itself stores energy, like water held behind a dam. In episode 3 we’ll see where the push comes from.</p>
<p>Nearly all life on Earth does the same strange thing. It pumps tiny, positively charged particles called protons to one side of a membrane, then lets them come back through a little turbine. Every full turn releases three molecules of ATP.</p>
<p>The turbine’s moving ring, the rotor, has slots around its rim, each big enough for one proton. Remember the random battering we started with? It rocks the rotor both ways. What gives one direction the edge?</p>
${sim("turbine", "Looking down on the rotor, with the two channels drawn out to the side. Follow the slot circled in black as it carries an orange proton.")}
<p>Try “Equal sides”. The rotor still jiggles, but now it’s just as likely to step back as forward. The difference across the wall is what keeps it turning one way.</p>
<p>But how does a turn squeeze out ATP? Next episode opens up the turbine’s head to see.</p>
<p>The ATP you make in a day adds up to about your own body weight. Yet at any moment your body holds only a few tens to a few hundred grams of ATP: it is spent within minutes of being made.</p>
<p>Every breath you take is to keep these dams full. Next episode: <strong>The Membrane Battery</strong>.</p>`,
  },

  keep: "A cell is a soup boiling with random collisions: they deliver things within a millimetre and no further, and they make a skin build itself; and once there is a skin, cooperation can beat free riding.",
  caveats: [
    { kind: "estimate", text: "In liquid water there’s no sharp boundary between hits. We count one arrival at the protein surface, however many times the visitor nudges it before leaving. Two simulation studies give a sense of scale for hen egg-white lysozyme. About 600 water molecules cover it in a single layer. A surface visit lasts about 20 to 24 picoseconds on average (a picosecond is a trillionth of a second). Dividing 600 by that time gives roughly 3×10¹³ arrivals per second. The protein’s size, its surroundings and where we draw the boundary all matter." },
    { kind: "estimate", text: "A quarter to a third of a cell’s volume taken up by big molecules and a bacterium coasting about a tenth of an atom’s width after it stops paddling are both rough estimates." },
    { kind: "estimate", text: "Diffusion times use t ≈ L²/6D, with D = 2×10⁻⁹ m²/s for oxygen in water and 10⁻¹¹ m²/s for a protein in a cell. Real tissue also has consumption and flow, so only the order of magnitude counts." },
    { kind: "estimate", text: "Oxygen reaching about 0.1 to 0.2 mm into tissue, cells lying within about 0.2 mm of a capillary, and tumour spheroids developing a dead core at about half a millimetre across: these vary a lot with the tissue and how fast it uses oxygen." },
    { kind: "simplified", text: "\"Holding hands\" is a simplification of the hydrophobic effect: for small molecules it is mostly about the water's freedom (entropy); for large blobs of oil, energy matters too." },
    { kind: "hypothesis", text: "The first cells were bubbles enclosed by fatty-acid-like membranes, and got past the free-rider problem by packing replicators into bubbles. Experiments show this route works, but there is no direct evidence that the first life arose this way." },
    { kind: "hypothesis", text: "That bubbles containing RNA steal membrane material from empty bubbles is shown by experiment; that replicators therefore drove the growth of early cells is an inference drawn by the authors." },
    { kind: "estimate", text: "The ATP turned over each day is about your body weight; the total ATP in the body at any one time is given as anywhere from 50 to 250 g, depending on the source." },
    { kind: "simplified", text: "The membrane on this page is a two-dimensional bead model: the water isn't drawn, and its effect is simplified to \"water-fearing beads attract each other\" plus random collisions. The helper model in the bubbles is also an illustration, with settings chosen to make the effect easy to see." },
    { kind: "simplified", text: "The drawing uses the eight slots of an animal mitochondrial rotor. Other rotors can have different numbers. It isolates the effect of proton concentration, leaving out the voltage across the membrane and the possibility of running the turbine backwards by spending ATP." },
  ],
  sources: [
    "Brown R (1828). A brief account of microscopical observations made in the months of June, July and August 1827, on the particles contained in the pollen of plants. <i>Philosophical Magazine</i> 4:161–173. (The pollen particles, and the stone from the Sphinx)",
    "Einstein A (1905). Über die von der molekularkinetischen Theorie der Wärme geforderte Bewegung von in ruhenden Flüssigkeiten suspendierten Teilchen. <i>Annalen der Physik</i> 17:549–560.",
    "Perrin J (1909). Mouvement brownien et réalité moléculaire. <i>Annales de Chimie et de Physique</i> 18:5–114.",
    "Oleinikova A, Smolin N, Brovchenko I (2007). Influence of water clustering on the dynamics of hydration water at the surface of a lysozyme. <i>Biophysical Journal</i> 93:2986–3000. <a href=\"https://doi.org/10.1529/biophysj.107.108753\">doi:10.1529/biophysj.107.108753</a> (Number of water molecules in a single layer on lysozyme)",
    "Sterpone F, Ceccarelli M, Marchi M (2001). Dynamics of hydration in hen egg white lysozyme. <i>Journal of Molecular Biology</i> 311:409–419. <a href=\"https://doi.org/10.1006/jmbi.2001.4860\">doi:10.1006/jmbi.2001.4860</a> (How long water molecules stay at the surface of lysozyme)",
    "Purcell EM (1977). Life at low Reynolds number. <i>American Journal of Physics</i> 45:3–11. (Why a bacterium can't coast)",
    "Milo R, Phillips R (2015). <i>Cell Biology by the Numbers</i>. Garland Science. Online edition and the BioNumbers database: <a href=\"https://book.bionumbers.org\">book.bionumbers.org</a> (Diffusion times, molecular crowding, ATP turnover)",
    "Sleigh JN, Rossor AM, Fellows AD, Tosolini AP, Schiavo G (2019). Axonal transport and neurological disease. <i>Nature Reviews Neurology</i> 15:691–703. (The tracks inside nerve cells)",
    "Krogh A (1919). The number and distribution of capillaries in muscles with calculations of the oxygen pressure head necessary for supplying the tissue. <i>Journal of Physiology</i> 52:409–415. (The classic calculation of how far oxygen reaches)",
    "Chandler D (2005). Interfaces and the driving force of hydrophobic assembly. <i>Nature</i> 437:640–647. (The hydrophobic effect)",
    "Cooke IR, Kremer K, Deserno M (2005). Tunable generic model for fluid bilayer membranes. <i>Physical Review E</i> 72:011506. (The model behind this page's membrane)",
    "Deamer DW (1985). Boundary structures are formed by organic components of the Murchison carbonaceous chondrite. <i>Nature</i> 317:792–794. (Membranes from a meteorite)",
    "Zhu TF, Szostak JW (2009). Coupled growth and division of model protocell membranes. <i>Journal of the American Chemical Society</i> 131:5705–5713.",
    "Chen IA, Roberts RW, Szostak JW (2004). The emergence of competition between model protocells. <i>Science</i> 305:1474–1476.",
    "Matsumura S et al. (2016). Transient compartmentalization of RNA replicators prevents extinction due to parasites. <i>Science</i> 354:1293–1296. (Helpers in droplets)",
    "Watt IN et al. (2010). Bioenergetic cost of making an adenosine triphosphate molecule in animal mitochondria. <i>PNAS</i> 107:16823–16827. (Eight protons and three ATP per turn)",
    "Kühlbrandt W (2019). Structure and mechanisms of F-type ATP synthases. <i>Annual Review of Biochemistry</i> 88:515–549. (The rotor and its two channels)",
    "Noji H, Yasuda R, Yoshida M, Kinosita K (1997). Direct observation of the rotation of F1-ATPase. <i>Nature</i> 386:299–302. (The membrane's little turbine really turns)",
  ],
};
